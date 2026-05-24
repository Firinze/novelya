import { useMemo, useState } from 'react';
import { Form, Link, redirect, useLoaderData } from 'react-router';
import {
  IconBook,
  IconCheck,
  IconChevronDown,
  IconChevronRight,
  IconDots,
  IconSearch,
} from '@tabler/icons-react';
import { getChapterListData, setLibraryState } from '~/models/novelya.server';
import styles from './chapter-list.module.css';

export function meta() {
  return [{ title: 'Chapters — Novelya' }];
}

export async function loader({ params, request }: { params: { slug: string }; request: Request }) {
  const data = await getChapterListData(params.slug, request);
  if (data.novel.slug !== params.slug) {
    throw redirect(`/novel/${data.novel.slug}/chapters`);
  }
  return data;
}

export async function action({ request }: { request: Request }) {
  const formData = await request.formData();
  const novelId = String(formData.get('novelId') ?? '');
  const novelSlug = String(formData.get('novelSlug') ?? '');
  if (novelId) await setLibraryState({ novelId, status: 'reading' }, request);
  return redirect(`/novel/${novelSlug || novelId}/chapters`);
}

export default function ChapterListPage() {
  const { novel, chapters } = useLoaderData<typeof loader>();
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState('Oldest First');
  const [activeTab, setActiveTab] = useState<'list' | 'volume'>('list');

  const filteredChapters = useMemo(() => {
    const text = query.trim().toLowerCase();
    const items = text
      ? chapters.filter((chapter) => `${chapter.number} ${chapter.title}`.toLowerCase().includes(text))
      : chapters;

    return sortBy === 'Newest First' ? [...items].reverse() : items;
  }, [chapters, query, sortBy]);

  const grouped = useMemo(() => {
    const size = 50;
    return filteredChapters.reduce<Array<{ num: number; name: string; chapters: typeof filteredChapters }>>((groups, chapter) => {
      const index = Math.floor((chapter.number - 1) / size);
      groups[index] ??= {
        num: index + 1,
        name: `Chapters ${index * size + 1} - ${(index + 1) * size}`,
        chapters: [],
      };
      groups[index].chapters.push(chapter);
      return groups;
    }, []);
  }, [filteredChapters]);

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.mainCol}>
          <div className={styles.breadcrumbs}>
            <Link to="/home">Home</Link>
            <IconChevronRight size={12} className={styles.breadChevron} />
            <Link to={`/category/${novel.genre.toLowerCase()}`}>{novel.genre}</Link>
            <IconChevronRight size={12} className={styles.breadChevron} />
            <Link to={`/novel/${novel.slug}`}>{novel.title}</Link>
            <IconChevronRight size={12} className={styles.breadChevron} />
            <span className={styles.breadActive}>Chapters</span>
          </div>

          <div className={styles.headerBlock}>
            <div>
              <h1 className={styles.titleText}>Chapters</h1>
              <p className={styles.subtitleText}>{chapters.length} chapters</p>
            </div>
            <div className={styles.headerActions}>
              <Form method="post">
                <input type="hidden" name="novelId" value={novel.id} />
                <input type="hidden" name="novelSlug" value={novel.slug} />
                <button className={`${styles.libraryBtn} ${styles.inLibrary}`}>
                  <IconCheck size={16} />
                  <span>Add to Library</span>
                </button>
              </Form>
              <Link to={`/novel/${novel.slug}`} className={styles.optionsBtn} aria-label="More Options">
                <IconDots size={16} />
              </Link>
            </div>
          </div>

          <div className={styles.tabsRow}>
            <button className={`${styles.tabBtn} ${activeTab === 'list' ? styles.tabBtnActive : ''}`} onClick={() => setActiveTab('list')}>
              Chapter List
            </button>
            <button className={`${styles.tabBtn} ${activeTab === 'volume' ? styles.tabBtnActive : ''}`} onClick={() => setActiveTab('volume')}>
              Grouped View
            </button>
          </div>

          <div className={styles.toolbar}>
            <div className={styles.searchBox}>
              <IconSearch size={16} className={styles.searchIcon} />
              <input
                type="text"
                placeholder="Search chapters..."
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className={styles.searchInput}
                aria-label="Search chapters"
              />
            </div>
            <div className={styles.selectWrapper}>
              <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} className={styles.toolbarSelect} aria-label="Sort chapters">
                <option>Oldest First</option>
                <option>Newest First</option>
              </select>
              <IconChevronDown size={14} className={styles.selectChevron} />
            </div>
          </div>

          <div className={styles.accordionContainer}>
            {(activeTab === 'volume' ? grouped.flatMap((group) => group.chapters) : filteredChapters).map((chapter) => (
              <div key={chapter.id} className={`${styles.chapterRow} ${chapter.read ? styles.activeChapterRow : ''}`}>
                <div className={styles.chapterNumCol}>
                  <span>Chapter {chapter.number}</span>
                </div>
                <div className={styles.chapterTitleCol}>
                  <Link to={`/reader/${novel.slug}/${chapter.number}`} className={styles.chapterTitleCol}>
                    {chapter.title}
                  </Link>
                </div>
                <div className={styles.chapterReadTimeCol}>{Math.max(1, Math.ceil(chapter.wordCount / 220))} min read</div>
                <div className={styles.chapterDateCol}>{chapter.date}</div>
                <div className={styles.chapterActionCol}>
                  {chapter.read && <IconCheck size={14} className={styles.checkIcon} />}
                  <Link to={`/reader/${novel.slug}/${chapter.number}`} className={styles.playBtn} aria-label={`Read chapter ${chapter.number}`}>
                    <IconChevronRight size={14} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        <aside className={styles.sidebarCol}>
          <div className={styles.panelCard}>
            <div className={styles.sideNovelInfo}>
              {novel.cover && (
                <div className={styles.sideCover}>
                  <img src={novel.cover} alt={novel.title} className={styles.sideCoverImg} />
                </div>
              )}
              <div className={styles.sideMeta}>
                <div className={styles.sideTitleRow}>
                  <h3 className={styles.sideNovelTitle}>{novel.title}</h3>
                </div>
                <div className={styles.sideTags}>
                  {novel.genres.slice(0, 4).map((genre) => <span key={genre} className={styles.sideTag}>{genre}</span>)}
                </div>
                <div className={styles.sideRating}>{novel.author}</div>
              </div>
            </div>
            <Link to={`/reader/${novel.slug}/${chapters[0]?.number ?? 1}`} className={styles.sidebarContinueBtn}>
              <IconBook size={15} /> Start reading
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
