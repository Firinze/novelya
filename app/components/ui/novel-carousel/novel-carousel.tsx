import { useRef } from 'react';
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import { NovelCard } from '../novel-card/novel-card';
import type { NovelView as Novel } from '~/models/novelya.server';
import styles from './novel-carousel.module.css';

interface NovelCarouselProps {
  novels: Novel[];
  showProgress?: boolean;
  showRank?: boolean;
}

export function NovelCarousel({ novels, showProgress, showRank }: NovelCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: 'left' | 'right') => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: dir === 'left' ? -320 : 320, behavior: 'smooth' });
    }
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.track} ref={scrollRef}>
        {novels.map((novel, idx) => (
          <NovelCard
            key={novel.id}
            novel={novel}
            rank={showRank ? idx + 1 : undefined}
            showProgress={showProgress}
          />
        ))}
      </div>
      {novels.length > 5 && (
        <>
          <button className={`${styles.scrollBtn} ${styles.scrollLeft}`} onClick={() => scroll('left')} aria-label="Scroll left">
            <IconChevronLeft size={18} />
          </button>
          <button className={`${styles.scrollBtn} ${styles.scrollRight}`} onClick={() => scroll('right')} aria-label="Scroll right">
            <IconChevronRight size={18} />
          </button>
        </>
      )}
    </div>
  );
}
