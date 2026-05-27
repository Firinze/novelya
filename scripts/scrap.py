from __future__ import annotations

import os
import time
import re
import base64
import sys
import json
import random
from pathlib import Path
from typing import List, Dict, Any, Optional, Tuple

try:
    import requests
except ImportError:
    raise SystemExit("ERROR: 'requests' library is missing. Run: pip install requests")

# ---------------------------------------------------------------------------
# CONFIGURATION
# ---------------------------------------------------------------------------
OUTPUT_FILE = "leaked_secrets_full_scan.txt"
LOG_FILE = "scan_progress.log"
STATE_FILE = "scan_state.json"

# Maximum file size to scan (in bytes). 
# GitHub API limits are strict, and scanning huge files is inefficient for secrets.
# 1MB limit is generous but prevents scanning gigabytes of assets/binaries.
MAX_FILE_SIZE_TO_SCAN = 1 * 1024 * 1024 

# Patterns de détection (Regex) - Identiques à votre demande
PATTERNS = {
    "OpenAI Key": r"sk-[a-zA-Z0-9]{20,}",
    "Anthropic Key": r"sk-ant-[a-zA-Z0-9\-_]{20,}",
    "AWS Access Key": r"AKIA[0-9A-Z]{16}",
    "Google API Key": r"AIza[0-9A-Za-z\-_]{35}",
    "GitHub Token": r"gh[pousr]_[A-Za-z0-9]{36,}",
    "Stripe Key": r"sk_live_[0-9a-zA-Z]{24,}",
    "Slack Token": r"xox[baprs]-[0-9A-Za-z\-]{10,}",
    "Private Key": r"-----BEGIN.*PRIVATE KEY-----",
    "Hardcoded Password": r"(?i)(password|passwd|pwd|secret|token)\s*=\s*[''][^'\n]{8,}['']",
    "Database URL": r"(postgres|mysql|mongodb)://[^:]+:[^@]+@",
}

# ---------------------------------------------------------------------------
# Helpers & Logging
# ---------------------------------------------------------------------------
def log_message(msg: str, level="INFO"):
    timestamp = time.strftime("%Y-%m-%d %H:%M:%S")
    prefix = f"[{timestamp}] [{level}] "
    print(f"{prefix}{msg}")
    try:
        with open(LOG_FILE, "a", encoding="utf-8") as f:
            f.write(f"{prefix}{msg}\n")
            f.flush()
    except Exception:
        pass

def save_secret(repo_url: str, file_path: str, secret_type: str, secret_value: str):
    """Sauvegarde IMMÉDIATEMENT dans le fichier de résultat (Atomic write safe for interruption)"""
    # Mask secret in logs but save full in secure file if needed. 
    # For this tool, we save full secret to the output file as requested.
    line = f"{time.strftime('%Y-%m-%d %H:%M:%S')} | REPO: {repo_url} | FILE: {file_path} | TYPE: {secret_type} | SECRET: {secret_value}\n"
    try:
        with open(OUTPUT_FILE, "a", encoding="utf-8") as f:
            f.write(line)
            f.flush() 
        log_message(f"🚨 CRITICAL SECRET FOUND: {secret_type} in {file_path}", level="CRITICAL")
    except Exception as e:
        log_message(f"Error saving secret: {e}", level="ERROR")

# ---------------------------------------------------------------------------
# GitHub Client with Robust Error Handling & Rate Limit Management
# ---------------------------------------------------------------------------
class GitHubScanner:
    def __init__(self, token: Optional[str] = None):
        self.session = requests.Session()
        headers = {
            "Accept": "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
            "User-Agent": "InfiniteSecretScanner/2.0"
        }
        if token:
            headers["Authorization"] = f"Bearer {token}"
            self.has_token = True
            log_message("Token detected. Using authenticated limits (5000/h).", level="INFO")
        else:
            self.has_token = False
            log_message("NO TOKEN DETECTED. Using anonymous limits (60/h). Scan will be VERY slow.", level="WARNING")
        
        self.session.headers.update(headers)
        self.last_repo_id = 0
        self.repos_scanned = 0
        self.secrets_found = 0
        self.files_scanned = 0
        
        # Load state if exists (optional persistence)
        if os.path.exists(STATE_FILE):
            try:
                with open(STATE_FILE, "r") as f:
                    state = json.load(f)
                    self.last_repo_id = state.get("last_repo_id", 0)
                    log_message(f"Resumed from state: last_repo_id={self.last_repo_id}", level="INFO")
            except:
                pass

    def save_state(self):
        try:
            with open(STATE_FILE, "w") as f:
                json.dump({"last_repo_id": self.last_repo_id}, f)
        except:
            pass

    def check_rate_limit(self) -> bool:
        """
        Checks rate limit status. 
        Returns True if we can proceed, False if we must wait (handled internally by sleeping).
        """
        try:
            # Use a separate session for rate limit check to avoid polluting main session stats if any
            r = self.session.get("https://api.github.com/rate_limit", timeout=10)
            if r.status_code == 200:
                data = r.json()
                core = data["resources"]["core"]
                remaining = core["remaining"]
                reset_time = core["reset"]
                
                if remaining == 0:
                    wait_time = max(reset_time - int(time.time()), 0) + 2
                    log_message(f"Rate limit EXCEEDED. Sleeping for {wait_time} seconds.", level="WARNING")
                    time.sleep(wait_time)
                    return False # Force retry after sleep
                
                if remaining < 10:
                    log_message(f"Rate limit warning: Only {remaining} requests left.", level="WARNING")
                    
                return True
        except Exception as e:
            log_message(f"Error checking rate limit: {e}", level="ERROR")
            time.sleep(60) # Safe sleep on error
            return False
        
        return True

    def safe_request(self, url: str, params=None) -> Optional[Dict]:
        """
        Performs a request with automatic retry on rate limit or network error.
        Returns None if the resource doesn't exist (404) or is inaccessible (403/401).
        """
        retries = 0
        max_retries = 3
        
        while retries < max_retries:
            if not self.check_rate_limit():
                retries += 1
                continue

            try:
                r = self.session.get(url, params=params, timeout=15)
                
                if r.status_code == 200:
                    return r.json()
                
                if r.status_code == 403:
                    # Could be rate limit or abuse detection
                    log_message(f"HTTP 403 Forbidden. Possible abuse detection or rate limit.", level="ERROR")
                    # Check headers for retry-after
                    retry_after = r.headers.get('Retry-After')
                    if retry_after:
                        wait_time = int(retry_after) + 5
                        log_message(f"Server asked to wait {wait_time}s. Complying.", level="WARNING")
                        time.sleep(wait_time)
                        retries += 1
                        continue
                    else:
                        # Fallback wait
                        time.sleep(60)
                        retries += 1
                        continue

                if r.status_code == 404:
                    return None # Resource not found, stop retrying this specific resource
                
                if r.status_code == 401:
                    log_message("Invalid Token or Unauthorized.", level="ERROR")
                    return None

                # Other errors
                log_message(f"HTTP Error {r.status_code} on {url}", level="ERROR")
                time.sleep(5)
                retries += 1

            except requests.exceptions.RequestException as e:
                log_message(f"Network error: {e}", level="ERROR")
                time.sleep(10 + (retries * 5)) # Exponential backoff
                retries += 1

        return None

    def get_repositories_batch(self, count: int = 100) -> List[Dict[str, Any]]:
        """Fetch next batch of repository IDs"""
        # Ensure we don't exceed API limits per page
        count = min(count, 100)
        
        params = {"since": self.last_repo_id, "per_page": count}
        repos_data = self.safe_request("https://api.github.com/repositories", params=params)
        
        if not repos_data:
            return []
            
        return repos_data

    def scan_file_content(self, owner: str, repo: str, path: str, repo_url: str, file_size: int):
        """Download and scan a specific file"""
        
        # Check file size before downloading
        if file_size > MAX_FILE_SIZE_TO_SCAN:
            log_message(f"Skipping large file ({file_size} bytes): {path}", level="INFO")
            return

        try:
            url = f"https://api.github.com/repos/{owner}/{repo}/contents/{path}"
            data = self.safe_request(url)
            
            if not data:
                return

            if data.get("encoding") == "base64":
                try:
                    content_bytes = base64.b64decode(data["content"])
                    
                    # Quick binary check: if file has too many null bytes or non-text characters, skip
                    # This is a very basic heuristic. 
                    if b'\x00' in content_bytes:
                        return # Likely binary

                    content = content_bytes.decode("utf-8", errors="ignore")
                    
                    if not content:
                        return

                    # Scan content
                    found_in_file = False
                    for pattern_name, pattern_regex in PATTERNS.items():
                        try:
                            matches = re.findall(pattern_regex, content)
                            for match in matches:
                                # Handle tuple returns from regex groups
                                if isinstance(match, tuple):
                                    match = match[0]
                                if match and len(match) > 5:
                                    save_secret(repo_url, path, pattern_name, match)
                                    self.secrets_found += 1
                                    found_in_file = True
                        except re.error:
                            continue
                    
                    self.files_scanned += 1
                    if self.files_scanned % 50 == 0:
                        log_message(f"Progress: {self.files_scanned} files scanned. {self.secrets_found} secrets found.", level="INFO")
                        self.save_state()

                except Exception as e:
                    # Decoding errors or other issues
                    pass
        except Exception as e:
            pass # Silent fail for individual files to keep scan running

    def get_repo_tree_and_scan(self, owner: str, repo_name: str, repo_url: str):
        """Get file list and scan EVERYTHING (Blind Scan)"""
        try:
            # Try main/master branch
            for branch in ["main", "master"]:
                tree_url = f"https://api.github.com/repos/{owner}/{repo_name}/git/trees/{branch}?recursive=1"
                tree_data = self.safe_request(tree_url)
                
                if tree_data:
                    if tree_data.get("truncated"):
                        log_message(f"Repo {repo_url} tree truncated. Skipping for safety.", level="WARNING")
                        return # Skip huge repos that might be traps or waste too much quota
                    
                    files = tree_data.get("tree", [])
                    if not files:
                        return

                    log_message(f"Scanning {len(files)} files in {repo_url} (Branch: {branch})", level="INFO")

                    for file_obj in files:
                        if file_obj["type"] != "blob":
                            continue
                        
                        path = file_obj["path"]
                        size = file_obj.get("size", 0)
                        
                        # NO FILTERING ON FILE NAME ANYMORE
                        # We attempt to scan every blob that is under our size limit
                        self.scan_file_content(owner, repo_name, path, repo_url, size)
                        
                        # Small delay to prevent triggering secondary rate limits on content API
                        # GitHub has strict limits on fetching raw content
                        time.sleep(0.1) 
                    
                    return # Done with this repo (successfully scanned one branch)
                
            log_message(f"Could not access tree for {repo_url} (No valid branch found).", level="WARNING")
        except Exception as e:
            log_message(f"Error processing repo {repo_url}: {e}", level="ERROR")

    def run_infinite_scan(self):
        log_message("Starting INFINITE BLIND SCAN loop.", level="CRITICAL")
        log_message(f"Output file: {OUTPUT_FILE}", level="INFO")
        
        while True:
            if not self.check_rate_limit():
                continue 
            
            # Fetch batch of repos
            repos = self.get_repositories_batch(count=10) # Reduced batch size to be safer
            
            if not repos:
                log_message("No repos fetched or end of list. Waiting before retry...", level="WARNING")
                time.sleep(60)
                continue
            
            log_message(f"Fetched {len(repos)} repositories. Processing...", level="INFO")
            
            for repo in repos:
                try:
                    self.last_repo_id = repo["id"]
                    repo_url = repo["html_url"]
                    full_name = repo["full_name"]
                    owner, name = full_name.split("/", 1)
                    
                    self.repos_scanned += 1
                    
                    # Scan this repo (ALL files)
                    self.get_repo_tree_and_scan(owner, name, repo_url)
                    
                    # Safety delay between repos
                    time.sleep(1)
                    
                    if self.repos_scanned % 10 == 0:
                        log_message(f"Progress: {self.repos_scanned} repos scanned. {self.secrets_found} secrets found.", level="INFO")
                        self.save_state()
                except Exception as e:
                    log_message(f"Error processing repo object: {e}", level="ERROR")
                    continue
            
            log_message("Batch completed. Fetching next batch...", level="INFO")

# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    # WARNING: Hardcoded token in source code is bad practice. 
    # Use environment variables in production.
    token = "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"
    
    if not token:
        print("WARNING: No GITHUB_TOKEN found in environment variables.")
        print("Scan will be extremely slow (60 req/h) and useless for full scanning.")
        print("Please set GITHUB_TOKEN environment variable.")
        # Do not exit, allow running with limited capabilities for testing
        time.sleep(5)
    
    scanner = GitHubScanner(token=token)
    
    try:
        scanner.run_infinite_scan()
    except KeyboardInterrupt:
        log_message("Scan interrupted by user. Saving state...", level="WARNING")
        scanner.save_state()
        print("\nScan stopped. Check logs and output file for results.")
        sys.exit(0)
    except Exception as e:
        log_message(f"Critical error: {e}", level="ERROR")
        sys.exit(1)