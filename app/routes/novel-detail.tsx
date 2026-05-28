import { useState } from 'react';
import { Form, Link, redirect, useLoaderData } from 'react-router';
import {
  IconBook,
  IconBookmark,
  IconCheck,
  IconChevronDown,
  IconEye,
  IconShare,
  IconStar,
  IconUsers,
} from '@tabler/icons-react';
import { getNovelDetailData, setLibraryState } from '~/models/novelya.server';
import styles from './novel-detail.module.css';

export function meta() {
  return [{ title: 'Novel — Novelya' }];
}

export async function loader({ params, request }: { params: { slug: string }; request: Request }) {
  const data = await getNovelDetailData(params.slug, request);
  if (data.novel.slug !== params.slug) {
    throw redirect(`/novel/${data.novel.slug}`);
  }
  return data;
}

export async function action({ request }: { request: Request }) {
  const formData = await request.formData();
  const novelId = String(formData.get('novelId') ?? '');
  const novelSlug = String(formData.get('novelSlug') ?? '');
  const intent = String(formData.get('intent') ?? 'reading');

  if (novelId) {
    await setLibraryState({
      novelId,
      status: intent === 'planned' ? 'planned' : 'reading',
      favorite: intent === 'favorite' ? true : undefined,
    }, request);
  }

  return redirect(`/novel/${novelSlug || novelId}`);
}

export default function NovelDetailPage() {
  const { novel, chapters, related, stats, authorWorks } = useLoaderData<typeof loader>();
  const [activeTab, setActiveTab] = useState<'about' | 'chapters' | 'works'>('about');
  const [synopsisExpanded, setSynopsisExpanded] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const continueChapter = novel.currentChapter ?? 1;
  const progress = Math.max(0, Math.min(100, novel.progress ?? 0));

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.mainCol}>
          <div className={styles.headerBlock}>
            <div className={styles.coverWrapper}>
              {novel.cover && <img src={novel.cover} alt={novel.title} className={styles.coverImg} />}
            </div>
            <div className={styles.infoWrapper}>
              <div className={styles.titleRow}>
                <h1 className={styles.titleText}>{novel.title}</h1>
                {novel.isNew && <span className={styles.newBadge}>New</span>}
              </div>
              <p className={styles.subtitleText}>{novel.author}</p>

              <div className={styles.tagsRow}>
                {[...novel.genres, ...novel.tags].slice(0, 10).map((tag) => (
                  <Link key={tag} to={`/category/${tag.toLowerCase().replace(/\s+/g, '-')}`} className={styles.tagBadge}>
                    {tag}
                  </Link>
                ))}
              </div>

              <div className={styles.statsRow}>
                <div className={styles.statItem}>
                  <IconEye size={16} className={styles.statIcon} />
                  <span><strong>{novel.views}</strong> Views</span>
                </div>
                <div className={styles.statItem}>
                  <IconUsers size={16} className={styles.statIcon} />
                  <span><strong>{novel.followers}</strong> Readers</span>
                </div>
                <div className={styles.statItem}>
                  <IconBook size={16} className={styles.statIcon} />
                  <span><strong>{novel.chapters}</strong> Chapters</span>
                </div>
                <div className={styles.statItem}>
                  <IconStar size={16} className={styles.starIcon} fill="currentColor" />
                  <span><strong>{novel.rating || 'N/A'}</strong> ({stats.reviews} reviews)</span>
                </div>
              </div>

              <div className={styles.actionsRow}>
                <Link to={`/reader/${novel.slug}/${continueChapter}`} className={styles.continueBtn}>
                  <IconBook size={16} /> Continue Reading
                  <span className={styles.continueBtnSub}>Ch. {continueChapter}</span>
                </Link>
                <Form method="post">
                  <input type="hidden" name="novelId" value={novel.id} />
                  <input type="hidden" name="novelSlug" value={novel.slug} />
                  <input type="hidden" name="intent" value="reading" />
                  <button className={`${styles.libraryBtn} ${novel.inLibrary ? styles.inLibrary : ''}`}>
                    {novel.inLibrary ? <IconCheck size={16} /> : <IconBookmark size={16} />}
                    <span>{novel.inLibrary ? 'In Library' : 'Add to Library'}</span>
                  </button>
                </Form>
                <button
                  className={styles.optionsBtn}
                  onClick={() => {
                    void navigator.clipboard?.writeText(window.location.href);
                    setShareCopied(true);
                  }}
                  aria-label="Share novel"
                  title={shareCopied ? 'Link copied' : 'Share novel'}
                >
                  {shareCopied ? <IconCheck size={16} /> : <IconShare size={16} />}
                </button>
              </div>
            </div>
          </div>

          <div className={styles.tabsRow} role="tablist">
            {(['about', 'chapters', 'works'] as const).map((tab) => (
              <button
                key={tab}
                role="tab"
                aria-selected={activeTab === tab}
                className={`${styles.tabBtn} ${activeTab === tab ? styles.tabBtnActive : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab === 'about' && 'About'}
                {tab === 'chapters' && `Chapters ${novel.chapters}`}
                {tab === 'works' && `Author's Works`}
              </button>
            ))}
          </div>

          <div className={styles.tabContent}>
            {activeTab === 'about' && (
              <div className={styles.aboutTab}>
                <div className={styles.synopsisBlock}>
                  <h3 className={styles.sectionTitle}>Synopsis</h3>
                  <p className={`${styles.synopsisText} ${synopsisExpanded ? styles.expanded : ''}`}>
                    {novel.synopsis || 'No synopsis available yet.'}
                  </p>
                  <button className={styles.readMoreBtn} onClick={() => setSynopsisExpanded(!synopsisExpanded)}>
                    <span>{synopsisExpanded ? 'Read less' : 'Read more'}</span>
                    <IconChevronDown size={14} className={`${styles.chevron} ${synopsisExpanded ? styles.rotate : ''}`} />
                  </button>
                </div>

                <div className={styles.latestChaptersBlock}>
                  <div className={styles.chaptersHeader}>
                    <h3 className={styles.sectionTitle}>Latest 20 Chapters</h3>
                    <Link to={`/novel/${novel.slug}/chapters`} className={styles.viewAllLink}>View all</Link>
                  </div>
                  <div className={styles.chaptersList}>
                    {chapters.map((chapter) => (
                      <div key={chapter.id} className={styles.chapterRow}>
                        <div className={styles.chapterLeft}>
                          <span className={styles.chapterNumber}>Chapter {chapter.number}</span>
                          <span className={styles.chapterTitle}>{chapter.title}</span>
                        </div>
                        <div className={styles.chapterRight}>
                          <span className={styles.chapterDate}>{chapter.date}</span>
                          <Link to={`/reader/${novel.slug}/${chapter.number}`} className={styles.chapterReadBtn}>Read</Link>
                        </div>
                      </div>
                    ))}
                  </div>
                  <Link to={`/novel/${novel.slug}/chapters`} className={styles.viewAllChaptersBtn}>
                    <span>View all {novel.chapters} chapters</span>
                    <IconChevronDown size={14} />
                  </Link>
                </div>
              </div>
            )}

            {activeTab === 'chapters' && (
              <div className={styles.chaptersTab}>
                <div className={styles.chaptersHeader}>
                  <h3 className={styles.sectionTitle}>Latest 20 Chapters</h3>
                  <Link to={`/novel/${novel.slug}/chapters`} className={styles.viewAllLink}>View all</Link>
                </div>
                <div className={styles.chaptersList}>
                  {chapters.map((chapter) => (
                    <div key={chapter.id} className={styles.chapterRow}>
                      <div className={styles.chapterLeft}>
                        <span className={styles.chapterNumber}>Chapter {chapter.number}</span>
                        <span className={styles.chapterTitle}>{chapter.title}</span>
                      </div>
                      <div className={styles.chapterRight}>
                        <Link to={`/reader/${novel.slug}/${chapter.number}`} className={styles.chapterReadBtn}>Read</Link>
                      </div>
                    </div>
                  ))}
                </div>
                <Link to={`/novel/${novel.slug}/chapters`} className={styles.viewAllChaptersBtn}>
                  <span>View all {novel.chapters} chapters</span>
                  <IconChevronDown size={14} />
                </Link>
              </div>
            )}

            {activeTab === 'works' && (
              <div className={styles.worksTab}>
                <div className={styles.chaptersHeader}>
                  <h3 className={styles.sectionTitle}>Other Works by {novel.author}</h3>
                </div>
                {authorWorks && authorWorks.length > 0 ? (
                  <div className={styles.worksGrid}>
                    {authorWorks.map((item) => (
                      <Link key={item.id} to={`/novel/${item.slug}`} className={styles.workCard}>
                        {item.cover && <img src={item.cover} alt={item.title} className={styles.workCover} />}
                        <div className={styles.workInfo}>
                          <h4 className={styles.workTitle}>{item.title}</h4>
                          <span className={styles.workRating}>★ {item.rating || 'N/A'}</span>
                          <span className={styles.workChapters}>{item.chapters} chapters</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className={styles.emptyText}>No other works found for this author.</p>
                )}
              </div>
            )}
          </div>
        </div>

        <aside className={styles.sidebarCol}>
          <div className={styles.panel}>
            <h3 className={styles.panelTitle}>Reading Progress</h3>
            <div className={styles.progressWidget}>
              <div className={styles.circularProgressContainer}>
                <svg className={styles.circularSvg} viewBox="0 0 36 36" aria-hidden="true">
                  <path
                    className={styles.circularBg}
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className={styles.circularFill}
                    strokeDasharray={`${progress}, 100`}
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className={styles.circularText}>
                  <span className={styles.percentNumber}>{progress}%</span>
                  <span className={styles.percentLabel}>Completed</span>
                </div>
              </div>
              <div className={styles.progressInfo}>
                <span className={styles.progressLabelText}>You are reading</span>
                <span className={styles.progressChapterNum}>Ch. {continueChapter}</span>
              </div>
            </div>
            <div className={styles.linearBar}>
              <div className={styles.linearFill} style={{ width: `${progress}%` }} />
            </div>
            <Link to={`/reader/${novel.slug}/${continueChapter}`} className={styles.sidebarContinueBtn}>Continue Reading</Link>
          </div>

          <div className={styles.panel}>
            <h3 className={styles.panelTitle}>You May Also Like</h3>
            <div className={styles.recommendationsList}>
              {related.map((item) => (
                <Link key={item.id} to={`/novel/${item.slug}`} className={styles.recItem}>
                  {item.cover && (
                    <div className={styles.recCoverWrap}>
                      <img src={item.cover} alt={item.title} className={styles.recCoverImg} />
                    </div>
                  )}
                  <div className={styles.recInfo}>
                    <span className={styles.recTitle}>{item.title}</span>
                    <span className={styles.recChapter}>Ch. {item.chapters}</span>
                    <span className={styles.recRating}>{item.rating || 'N/A'} rating</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
