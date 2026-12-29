import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Loader2, SlidersHorizontal, AlertCircle } from 'lucide-react';
import { unifiedSearch } from '../services/providers/catalogEngine';
import type { BookRecord, ProviderId, SearchFilters } from '../types';
import { BookCard } from '../components/BookCard';

export const SearchPage: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const initialQuery = params.get('q') || '';
  const initialSubject = params.get('subject') || '';

  const [inputValue, setInputValue] = useState(initialQuery);
  const [filters, setFilters] = useState<SearchFilters>({
    query: initialQuery,
    subject: initialSubject || undefined,
    sortBy: 'relevance',
    provider: 'all',
    availability: 'all',
  });
  const [books, setBooks] = useState<BookRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [sources, setSources] = useState<string[]>([]);

  useEffect(() => {
    const q = params.get('q') || '';
    const s = params.get('subject') || undefined;
    setInputValue(q);
    setFilters((prev) => ({ ...prev, query: q, subject: s }));
  }, [params]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setErrors([]);

    unifiedSearch(filters, controller.signal)
      .then((res) => {
        setBooks(res.books);
        setSources(res.sourcesQueried);
        setErrors(res.errors);
      })
      .finally(() => {
        setLoading(false);
      });

    return () => controller.abort();
  }, [filters]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next = new URLSearchParams(params);
    if (inputValue.trim()) next.set('q', inputValue.trim());
    else next.delete('q');
    setParams(next);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-10">
      <div className="mb-8 space-y-4">
        <div>
          <h1 className="editorial-title text-3xl sm:text-4xl font-semibold text-white">
            Global Catalogue Search
          </h1>
          <p className="text-sm text-[#A1A1AA] mt-1">
            Unified discovery across Open Library, Google Books, Gutenberg, Standard Ebooks, and LibriVox.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#A1A1AA] absolute left-4 top-3.5" />
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Search by title, author, ISBN-10/13, subject, or keyword..."
              className="w-full rounded-xl bg-[#141418] border border-[#292930] py-3 pl-11 pr-4 text-sm text-white placeholder-[#71717A] focus:outline-none focus:border-[#D6B36A]/60"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-[#D6B36A] text-[#09090B] px-6 py-3 text-sm font-semibold hover:bg-[#e5c889] transition-colors"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <span className="inline-flex items-center gap-1.5 text-xs text-[#A1A1AA]">
            <SlidersHorizontal className="w-3.5 h-3.5" /> Filters:
          </span>

          <select
            value={filters.sortBy}
            onChange={(e) =>
              setFilters((p) => ({ ...p, sortBy: e.target.value as SearchFilters['sortBy'] }))
            }
            className="rounded-lg bg-[#141418] border border-[#292930] px-3 py-1.5 text-xs text-white focus:outline-none"
          >
            <option value="relevance">Sort: Relevance</option>
            <option value="newest">Sort: Newest</option>
            <option value="oldest">Sort: Oldest</option>
            <option value="popularity">Sort: Popularity</option>
          </select>

          <select
            value={filters.availability || 'all'}
            onChange={(e) => setFilters((p) => ({ ...p, availability: e.target.value }))}
            className="rounded-lg bg-[#141418] border border-[#292930] px-3 py-1.5 text-xs text-white focus:outline-none"
          >
            <option value="all">Availability: All</option>
            <option value="free">Free Full Text / Audio</option>
            <option value="ebook">Ebook Available</option>
            <option value="audiobook">Audiobook Available</option>
          </select>

          <select
            value={filters.provider || 'all'}
            onChange={(e) =>
              setFilters((p) => ({ ...p, provider: e.target.value as ProviderId | 'all' }))
            }
            className="rounded-lg bg-[#141418] border border-[#292930] px-3 py-1.5 text-xs text-white focus:outline-none"
          >
            <option value="all">Provider: All Sources</option>
            <option value="openlibrary">Open Library</option>
            <option value="googlebooks">Google Books</option>
            <option value="gutenberg">Project Gutenberg</option>
            <option value="standardebooks">Standard Ebooks</option>
            <option value="librivox">LibriVox</option>
          </select>

          {filters.subject && (
            <button
              onClick={() => {
                const next = new URLSearchParams(params);
                next.delete('subject');
                setParams(next);
              }}
              className="rounded-full bg-[#D6B36A]/15 border border-[#D6B36A]/40 px-3 py-1 text-xs text-[#D6B36A]"
            >
              Subject: {filters.subject} ×
            </button>
          )}
        </div>
      </div>

      {errors.length > 0 && (
        <div className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            Some external providers did not respond in time: {errors.join(' · ')}. Showing available results.
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 text-[#A1A1AA] gap-3">
          <Loader2 className="w-7 h-7 animate-spin text-[#D6B36A]" />
          <p className="text-sm">Querying global book catalogues...</p>
        </div>
      ) : books.length === 0 ? (
        <div className="rounded-2xl border border-[#292930] bg-[#141418] p-12 text-center">
          <p className="text-base font-medium text-white">No books matched your search.</p>
          <p className="text-sm text-[#A1A1AA] mt-1">
            Try a broader title, author name, ISBN, or clear active filters.
          </p>
        </div>
      ) : (
        <>
          <div className="mb-5 flex items-center justify-between text-xs text-[#A1A1AA]">
            <span>Showing {books.length} deduplicated records</span>
            {sources.length > 0 && <span>Sources queried: {sources.join(', ')}</span>}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
            {books.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        </>
      )}
    </div>
  );
};
