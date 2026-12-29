import React from 'react';
import { CURATED_BOOKS } from '../data/catalogSeed';
import { BookCard } from '../components/BookCard';

interface CatalogListPageProps {
  mode: 'discover' | 'latest' | 'trending' | 'audiobooks';
}

const META = {
  discover: {
    title: 'Discover CK Library',
    subtitle: 'Curated collections spanning global literature, technology, philosophy, and visual storytelling.',
  },
  latest: {
    title: 'Latest Releases & 2026 Editions',
    subtitle: 'Sorted by actual publication date across newly released works and refreshed editions.',
  },
  trending: {
    title: 'Trending Across CK Library',
    subtitle: 'The most explored, saved, and read works in the catalogue right now.',
  },
  audiobooks: {
    title: 'Audiobooks',
    subtitle: 'Public-domain recordings, classic narrations, and chapter-by-chapter listening.',
  },
};

export const CatalogListPage: React.FC<CatalogListPageProps> = ({ mode }) => {
  const info = META[mode];
  let list = [...CURATED_BOOKS];

  if (mode === 'latest') {
    list = list.sort((a, b) => (b.publicationYear || 0) - (a.publicationYear || 0));
  } else if (mode === 'trending') {
    list = list.filter((b) => b.isTrending);
  } else if (mode === 'audiobooks') {
    list = list.filter((b) => b.audiobookAvailable);
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-10">
      <div className="mb-8">
        <h1 className="editorial-title text-3xl sm:text-4xl font-semibold text-white">
          {info.title}
        </h1>
        <p className="text-sm text-[#A1A1AA] mt-1.5 max-w-2xl">{info.subtitle}</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
        {list.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>
    </div>
  );
};
