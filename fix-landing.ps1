# Script de correction de la landing page
Write-Host "Debut des corrections de la landing page..." -ForegroundColor Green

# Backup des fichiers
Write-Host "Creation des backups..." -ForegroundColor Yellow
Copy-Item "app\routes\landing.tsx" "app\routes\landing.tsx.backup" -Force
Copy-Item "app\routes\landing.module.css" "app\routes\landing.module.css.backup" -Force

# Lecture du fichier TypeScript
$tsContent = Get-Content "app\routes\landing.tsx" -Raw

# 1. Remplacer les couleurs des categories
Write-Host "1. Simplification des couleurs (8 -> 2)..." -ForegroundColor Cyan
$tsContent = $tsContent -replace "const categoryColors = \[[^\]]+\];", @"
// Utiliser seulement 2 couleurs principales
const categoryColors = [
  'rgba(124, 77, 255, .85)',  // Violet principal
  'rgba(59, 130, 246, .85)',  // Bleu secondaire
];
"@

# 2. Ajouter allNovels apres categories
Write-Host "2. Ajout de la variable allNovels..." -ForegroundColor Cyan
$tsContent = $tsContent -replace "(const categories = \[\.\.\.data\.genres\]\.sort\(\(a, b\) => b\.count - a\.count\)\.slice\(0, 8\);)", "`$1`n  const allNovels = uniqueNovels([...data.trending, ...data.latest, ...data.newest]);"

# 3. Remplacer la section categoryGrid
Write-Host "3. Ajout des covers pour les genres..." -ForegroundColor Cyan
$oldCategoryGrid = @"
            <div className=\{styles\.categoryGrid\}>
              \{categories\.map\(\(genre, index\) => \(
                <Link
                  key=\{genre\.slug\}
                  to=\{``/category/\$\{genre\.slug\}``\}
                  className=\{styles\.categoryCard\}
                  style=\{\{ '--accent': categoryColors\[index % categoryColors\.length\] \} as CSSProperties\}
                >
                  <strong>\{genre\.name\}</strong>
                  <span>\{genre\.count\} novels</span>
                </Link>
              \)\)\}
            </div>
"@

$newCategoryGrid = @"
            <div className={styles.categoryGrid}>
              {categories.map((genre, index) => {
                // Trouver un roman de ce genre pour utiliser son cover
                const genreNovel = allNovels.find(
                  novel => novel.genres.some(g => g.toLowerCase() === genre.name.toLowerCase())
                );
                
                return (
                  <Link
                    key={genre.slug}
                    to={``/category/`${genre.slug}``}
                    className={styles.categoryCard}
                    style={{ 
                      '--accent': categoryColors[index % categoryColors.length],
                      backgroundImage: genreNovel ? ``url(`${genreNovel.cover})`` : 'none'
                    } as CSSProperties}
                  >
                    <strong>{genre.name}</strong>
                    <span>{genre.count} novels</span>
                  </Link>
                );
              })}
            </div>
"@

$tsContent = $tsContent -replace $oldCategoryGrid, $newCategoryGrid

# 4. Simplifier le footer
Write-Host "4. Simplification du footer..." -ForegroundColor Cyan
$oldFooter = @"
          <div className=\{styles\.footerGrid\}>
            <div>
              <img src=\{isDark \? '/logo_sombre\.png' : '/logo_jour\.png'\} alt="Novelya" className=\{styles\.footerLogo\} />
              <p>Discover, read and track webnovels with real imported metadata\.</p>
            </div>
            <div><h4>Discover</h4><Link to="/trending">Trending</Link><Link to="/latest">Latest Updates</Link><Link to="/newly-added">Newly Added</Link></div>
            <div><h4>Library</h4><Link to="/login">Log in</Link><Link to="/register">Create Account</Link><Link to="/explore">Explore</Link></div>
            <div><h4>Genres</h4>\{categories\.slice\(0, 3\)\.map\(\(genre\) => <Link key=\{genre\.slug\} to=\{``/category/\$\{genre\.slug\}``\}>\{genre\.name\}</Link>\)\}</div>
            <div><h4>Novelya</h4><Link to="/login">Reader</Link><Link to="/register">Start Reading</Link><Link to="/explore">Catalog</Link></div>
          </div>
"@

$newFooter = @"
          <div className={styles.footerSimple}>
            <img 
              src={isDark ? '/logo_sombre.png' : '/logo_jour.png'} 
              alt="Novelya" 
              className={styles.footerLogo} 
            />
            <p>Discover, read and track webnovels with real imported metadata.</p>
          </div>
"@

$tsContent = $tsContent -replace $oldFooter, $newFooter

# Sauvegarder le fichier TypeScript
Set-Content "app\routes\landing.tsx" -Value $tsContent -Encoding UTF8
Write-Host "Fichier landing.tsx mis a jour!" -ForegroundColor Green

# Maintenant le CSS
Write-Host "`nMise a jour du CSS..." -ForegroundColor Yellow
$cssContent = Get-Content "app\routes\landing.module.css" -Raw

# 5. Ajouter les variables CSS au debut
Write-Host "5. Ajout des variables CSS pour mode jour/nuit..." -ForegroundColor Cyan
$cssVariables = @"
:root {
  --landing-bg-start: #070b14;
  --landing-bg-mid: #0b1220;
  --landing-bg-end: #070b14;
  --landing-text: #f8fafc;
  --landing-text-secondary: #cbd5e1;
  --landing-text-muted: #94a3b8;
  --landing-border: rgba(255, 255, 255, .08);
  --landing-surface: rgba(255, 255, 255, .06);
}

[data-color-scheme="light"] {
  --landing-bg-start: #f8fafc;
  --landing-bg-mid: #ffffff;
  --landing-bg-end: #f1f5f9;
  --landing-text: #0f172a;
  --landing-text-secondary: #475569;
  --landing-text-muted: #64748b;
  --landing-border: rgba(0, 0, 0, .08);
  --landing-surface: rgba(0, 0, 0, .02);
}

"@

$cssContent = $cssVariables + $cssContent

# 6. Remplacer .page
Write-Host "6. Mise a jour de .page avec variables..." -ForegroundColor Cyan
$cssContent = $cssContent -replace "\.page \{[^}]+\}", @"
.page {
  min-height: 100vh;
  background: linear-gradient(180deg, var(--landing-bg-start) 0%, var(--landing-bg-mid) 44%, var(--landing-bg-end) 100%);
  color: var(--landing-text);
  overflow-x: hidden;
}
"@

# 7. Ameliorer .categoryCard avec support des covers
Write-Host "7. Amelioration des cartes de categories..." -ForegroundColor Cyan
$cssContent = $cssContent -replace "\.categoryCard \{[^}]+\}", @"
.categoryCard {
  min-height: 150px;
  padding: 16px;
  position: relative;
  overflow: hidden;
  background-size: cover;
  background-position: center;
}
"@

$cssContent = $cssContent -replace "\.categoryCard::before \{[^}]+\}", @"
.categoryCard::before {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, var(--accent), rgba(0, 0, 0, .85) 68%);
  opacity: .92;
}
"@

# Ajouter ::after pour categoryCard
$categoryCardAfter = @"

.categoryCard::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, transparent 0%, rgba(0, 0, 0, .6) 100%);
}
"@

$cssContent = $cssContent -replace "(\.categoryCard::before \{[^}]+\})", "`$1$categoryCardAfter"

# 8. Remplacer footerGrid par footerSimple
Write-Host "8. Simplification du footer CSS..." -ForegroundColor Cyan
$cssContent = $cssContent -replace "\.footerGrid \{[^}]+\}", @"
.footerSimple {
  text-align: center;
  max-width: 480px;
  margin: 0 auto;
}
"@

$cssContent = $cssContent -replace "\.footerLogo \{[^}]+\}", @"
.footerLogo {
  width: 132px;
  height: auto;
  object-fit: contain;
  margin: 0 auto 16px;
  display: block;
}
"@

# Ajouter le style pour footerSimple p
$footerSimpleP = @"

.footerSimple p {
  color: var(--landing-text-secondary);
  font-size: 14px;
  line-height: 1.7;
}
"@

$cssContent = $cssContent -replace "(\.footerLogo \{[^}]+\})", "`$1$footerSimpleP"

# Supprimer les references a footerGrid dans les media queries
$cssContent = $cssContent -replace "\.footerGrid \{[^}]+\}", ""

# Sauvegarder le fichier CSS
Set-Content "app\routes\landing.module.css" -Value $cssContent -Encoding UTF8
Write-Host "Fichier landing.module.css mis a jour!" -ForegroundColor Green

Write-Host "`nCorrections terminees avec succes!" -ForegroundColor Green
Write-Host "Les backups sont disponibles:" -ForegroundColor Yellow
Write-Host "  - app\routes\landing.tsx.backup" -ForegroundColor Gray
Write-Host "  - app\routes\landing.module.css.backup" -ForegroundColor Gray
