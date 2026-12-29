import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Headphones, BookOpen, Bookmark, Check } from 'lucide-react';
import type { BookRecord } from '../types';
import { useLibrary } from '../context/LibraryContext';

interface BookCardProps {
  book: BookRecord;
  compact?: boolean;
}

export const BookCard: React.FC<BookCardProps> = ({ book, compact }) => {
  const [imgError, setImgError] = useState(false);
  const { getEntry, saveToShelf } = useLibrary();
  const entry = getEntry(book.id);

  const badgeLabel =
    book.availability === 'full_text'
      ? 'Full Text'
      : book.availability === 'audiobook_free'
        ? 'Audiobook'
        : book.availability === 'borrow'
          ? 'Borrow'
          : book.availability === 'preview'
            ? 'Preview'
            : null;

  return (
    <div className={`group relative flex flex-col ${compact ? 'w-[156px] sm:w-[172px]' : 'w-full'} shrink-0`}>
      <Link
        to={`/book/${encodeURIComponent(book.id)}`}
        state={{ book }}
        className="card-hover relative aspect-[2/3] w-full overflow-hidden rounded-xl border border-[#292930] bg-[#1C1C22]"
      >
        {book.coverUrl && !imgError ? (
          <img
            src={book.coverUrl}
            alt={book.title}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col justify-between p-4 bg-gradient-to-br from-[#1C1C22] via-[#141418] to-[#09090B]">
            <span className="text-[10px] uppercase tracking-widest text-[#D6B36A]/80">
              {book.subjects[0] || 'CK Edition'}
            </span>
            <div>
              <h4 className="editorial-title text-base font-semibold leading-snug text-white line-clamp-3">
                {book.title}
              </h4>
              <p className="mt-1.5 text-[11px] text-[#A1A1AA] line-clamp-1">
                {book.authors[0]}
              </p>
            </div>
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
          {badgeLabel && (
            <span className="rounded-full bg-black/70 backdrop-blur-md border border-white/15 px-2 py-0.5 text-[10px] font-medium text-white">
              {badgeLabel}
            </span>
          )}
        </div>

        <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          {book.audiobookAvailable && (
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black/75 backdrop-blur-md text-[#D6B36A]">
              <Headphones className="w-3.5 h-3.5" />
            </span>
          )}
          {book.ebookAvailable && (
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black/75 backdrop-blur-md text-white">
              <BookOpen className="w-3.5 h-3.5" />
            </span>
          )}
        </div>

        {entry && entry.progress > 0 && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/60">
            <div
              className="h-full bg-[#D6B36A]"
              style={{ width: `${Math.min(100, entry.progress)}%` }}
            />
          </div>
        )}
      </Link>

      <div className="mt-3 flex items-start justify-between gap-2 px-0.5">
        <div className="min-w-0">
          <Link
            to={`/book/${encodeURIComponent(book.id)}`}
            state={{ book }}
            className="block truncate text-[13px] font-medium text-white hover:text-[#D6B36A] transition-colors"
          >
            {book.title}
          </Link>
          <p className="truncate text-[12px] text-[#A1A1AA] mt-0.5">
            {book.authors.join(', ')}
          </p>
        </div>

        <button
          onClick={() => saveToShelf(book, entry ? entry.shelf : 'want_to_read')}
          title={entry ? 'In your library' : 'Add to Want to Read'}
          className={`shrink-0 rounded-full p-1 transition-colors ${
            entry ? 'text-[#D6B36A]' : 'text-[#71717A] hover:text-white'
          }`}
        >
          {entry ? <Check className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
        </button>
      </div>
    </div>
  );
};
