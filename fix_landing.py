import re
import shutil

print("Debut des corrections de la landing page...")

# Backup
print("Creation des backups...")
shutil.copy("app/routes/landing.tsx", "app/routes/landing.tsx.backup2")
shutil.copy("app/routes/landing.module.css", "app/routes/landing.module.css.backup2")

# Lire le fichier TypeScript
with open("app/routes/landing.tsx", "r", encoding="utf-8") as f:
    ts_content = f.read()

# 1. Remplacer les couleurs
print("1. Simplification des couleurs (8 -> 2)...")
old_colors = r"const categoryColors = \[[^\]]+\];"
new_colors = """// Utiliser seulement 2 couleurs principales
const categoryColors = [
  'rgba(124, 77, 255, .85)',  // Violet principal
  'rgba(59, 130, 246, .85)',  // Bleu secondaire
];"""
ts_content = re.sub(old_colors, new_colors, ts_content, flags=re.DOTALL)

# 2. Ajouter allNovels
print("2. Ajout de la variable allNovels...")
ts_content = ts_content.replace(
    "const categories = [...data.genres].sort((a, b) => b.count - a.count).slice(0, 8);",
    "const categories = [...data.genres].sort((a, b) => b.count - a.count).slice(0, 8);\n  const allNovels = uniqueNovels([...data.trending, ...data.latest, ...data.newest]);"
)

# 3. Remplacer categoryGrid
print("3. Ajout des covers pour les genres...")
old_grid = """            <div className={styles.categoryGrid}>
              {categories.map((genre, index) => (
                <Link
                  key={genre.slug}
                  to={`/category/${genre.slug}`}
                  className={styles.categoryCard}
                  style={{ '--accent': categoryColors[index % categoryColors.length] } as CSSProperties}
                >
                  <strong>{genre.name}</strong>
                  <span>{genre.count} novels</span>
                </Link>
              ))}
            </div>"""

new_grid = """            <div className={styles.categoryGrid}>
              {categories.map((genre, index) => {
                // Trouver un roman de ce genre pour utiliser son cover
                const genreNovel = allNovels.find(
                  novel => novel.genres.some(g => g.toLowerCase() === genre.name.toLowerCase())
                );
                
                return (
                  <Link
                    key={genre.slug}
                    to={`/category/${genre.slug}`}
                    className={styles.categoryCard}
                    style={{ 
                      '--accent': categoryColors[index % categoryColors.length],
                      backgroundImage: genreNovel ? `url(${genreNovel.cover})` : 'none'
                    } as CSSProperties}
                  >
                    <strong>{genre.name}</strong>
                    <span>{genre.count} novels</span>
                  </Link>
                );
              })}
            </div>"""

ts_content = ts_content.replace(old_grid, new_grid)

# 4. Simplifier le footer
print("4. Simplification du footer...")
old_footer_pattern = r'<div className=\{styles\.footerGrid\}>.*?</div>\s*<div className=\{styles\.copyright\}>'
new_footer = """<div className={styles.footerSimple}>
            <img 
              src={isDark ? '/logo_sombre.png' : '/logo_jour.png'} 
              alt="Novelya" 
              className={styles.footerLogo} 
            />
            <p>Discover, read and track webnovels with real imported metadata.</p>
          </div>
          <div className={styles.copyright}>"""

ts_content = re.sub(old_footer_pattern, new_footer, ts_content, flags=re.DOTALL)

# Sauvegarder
with open("app/routes/landing.tsx", "w", encoding="utf-8") as f:
    f.write(ts_content)
print("Fichier landing.tsx mis a jour!")

# CSS
print("\nMise a jour du CSS...")
with open("app/routes/landing.module.css", "r", encoding="utf-8") as f:
    css_content = f.read()

# 5. Ajouter variables CSS
print("5. Ajout des variables CSS...")
css_vars = """:root {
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

"""
css_content = css_vars + css_content

# 6. Remplacer .page
print("6. Mise a jour de .page...")
css_content = re.sub(
    r'\.page \{[^}]+\}',
    """.page {
  min-height: 100vh;
  background: linear-gradient(180deg, var(--landing-bg-start) 0%, var(--landing-bg-mid) 44%, var(--landing-bg-end) 100%);
  color: var(--landing-text);
  overflow-x: hidden;
}""",
    css_content
)

# 7. Ameliorer categoryCard
print("7. Amelioration des cartes...")
css_content = re.sub(
    r'\.categoryCard \{[^}]+\}',
    """.categoryCard {
  min-height: 150px;
  padding: 16px;
  position: relative;
  overflow: hidden;
  background-size: cover;
  background-position: center;
}""",
    css_content
)

css_content = re.sub(
    r'\.categoryCard::before \{[^}]+\}',
    """.categoryCard::before {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, var(--accent), rgba(0, 0, 0, .85) 68%);
  opacity: .92;
}

.categoryCard::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, transparent 0%, rgba(0, 0, 0, .6) 100%);
}""",
    css_content
)

# 8. Remplacer footerGrid
print("8. Simplification footer CSS...")
css_content = re.sub(
    r'\.footerGrid \{[^}]+\}',
    """.footerSimple {
  text-align: center;
  max-width: 480px;
  margin: 0 auto;
}""",
    css_content
)

css_content = re.sub(
    r'\.footerLogo \{[^}]+\}',
    """.footerLogo {
  width: 132px;
  height: auto;
  object-fit: contain;
  margin: 0 auto 16px;
  display: block;
}

.footerSimple p {
  color: var(--landing-text-secondary);
  font-size: 14px;
  line-height: 1.7;
}""",
    css_content
)

# Supprimer footerGrid dans media queries
css_content = re.sub(r'\.footerGrid \{[^}]+\}', '', css_content)

# Sauvegarder
with open("app/routes/landing.module.css", "w", encoding="utf-8") as f:
    f.write(css_content)
print("Fichier landing.module.css mis a jour!")

print("\nCorrections terminees avec succes!")
print("Backups: landing.tsx.backup2 et landing.module.css.backup2")
