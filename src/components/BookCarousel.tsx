import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { BookRecord } from '../types';
import { BookCard } from './BookCard';

interface BookCarouselProps {
  title: string;
  subtitle?: string;
  books: BookRecord[];
  viewAllTo?: string;
}

export const BookCarousel: React.FC<BookCarouselProps> = ({
  title,
  subtitle,
  books,
  viewAllTo,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  if (books.length === 0) return null;

  const scroll = (dir: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const offset = dir === 'left' ? -520 : 520;
    scrollRef.current.scrollBy({ left: offset, behavior: 'smooth' });
  };

  return (
    <section className="relative py-6">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-white">
              {title}
            </h2>
            {subtitle && <p className="text-[13px] text-[#A1A1AA] mt-0.5">{subtitle}</p>}
          </div>

          <div className="flex items-center gap-2">
            {viewAllTo && (
              <Link
                to={viewAllTo}
                className="text-[12px] font-medium text-[#D6B36A] hover:text-[#e5c889] mr-2 transition-colors"
              >
                See All
              </Link>
            )}
            <button
              onClick={() => scroll('left')}
              aria-label="Scroll left"
              className="hidden sm:flex h-8 w-8 items-center justify-center rounded-full border border-[#292930] bg-[#141418] text-[#A1A1AA] hover:text-white hover:border-[#D6B36A]/50 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => scroll('right')}
              aria-label="Scroll right"
              className="hidden sm:flex h-8 w-8 items-center justify-center rounded-full border border-[#292930] bg-[#141418] text-[#A1A1AA] hover:text-white hover:border-[#D6B36A]/50 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div
          ref={scrollRef}
          className="no-scrollbar flex gap-4 sm:gap-5 overflow-x-auto pb-2 snap-x"
        >
          {books.map((book) => (
            <div key={book.id} className="snap-start">
              <BookCard book={book} compact />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
