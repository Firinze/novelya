export function slugify(value: string, fallback = 'unknown') {
  const slug = value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 110);

  return slug || fallback;
}

export function normalizeText(value: unknown) {
  return String(value ?? '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeUrl(url: string, baseUrl?: string) {
  try {
    return new URL(url, baseUrl).toString();
  } catch {
    return url;
  }
}

export function normalizeStatus(status: unknown): 'ongoing' | 'completed' | 'hiatus' | 'unknown' {
  const value = normalizeText(status).toLowerCase();

  if (value.includes('complete')) return 'completed';
  if (value.includes('ongoing') || value.includes('updating')) return 'ongoing';
  if (value.includes('hiatus') || value.includes('pause')) return 'hiatus';

  return 'unknown';
}

export function parseNumber(value: unknown) {
  if (typeof value === 'number' && Number.isFinite(value)) return value;

  const parsed = Number.parseFloat(
    String(value ?? '')
      .replace(/,/g, '')
      .replace(/[^\d.-]/g, ''),
  );

  return Number.isFinite(parsed) ? parsed : undefined;
}

export function parseInteger(value: unknown) {
  const parsed = parseNumber(value);
  return parsed === undefined ? undefined : Math.round(parsed);
}

export function countWords(value: string) {
  const words = value.trim().match(/\S+/g);
  return words?.length ?? 0;
}

export async function sha256(value: string | ArrayBuffer) {
  const bytes = typeof value === 'string' ? new TextEncoder().encode(value) : value;
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(hash)].map((item) => item.toString(16).padStart(2, '0')).join('');
}

export function extensionFromContentType(contentType: string | null, fallback = 'bin') {
  if (!contentType) return fallback;
  if (contentType.includes('jpeg') || contentType.includes('jpg')) return 'jpg';
  if (contentType.includes('png')) return 'png';
  if (contentType.includes('webp')) return 'webp';
  if (contentType.includes('gif')) return 'gif';
  if (contentType.includes('json')) return 'json';
  if (contentType.includes('text')) return 'txt';
  return fallback;
}

export function json(data: unknown, init: ResponseInit = {}) {
  return new Response(JSON.stringify(data, null, 2), {
    ...init,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      ...init.headers,
    },
  });
}

export function chunk<T>(items: T[], size: number) {
  const chunks: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }
  return chunks;
}
