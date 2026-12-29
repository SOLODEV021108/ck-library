import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  BookOpen,
  Headphones,
  Bookmark,
  Check,
  ExternalLink,
  Star,
  Globe,
  Layers,
  Calendar,
  Hash,
  ArrowLeft,
} from 'lucide-react';
import { findBookById } from '../services/providers/catalogEngine';
import { useLibrary } from '../context/LibraryContext';
import type { BookRecord, LibraryShelf } from '../types';

export const BookDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const stateBook = (location.state as { book?: BookRecord } | null)?.book;
  const book = stateBook || (id ? findBookById(decodeURIComponent(id)) : undefined);

  const { getEntry, saveToShelf, trackView, playAudiobook, addNote, notes } = useLibrary();
  const [noteText, setNoteText] = useState('');

  useEffect(() => {
    if (book) trackView(book);
  }, [book?.id]);

  if (!book) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-24 text-center space-y-4">
        <h1 className="editorial-title text-3xl text-white">Book Not Found</h1>
        <p className="text-sm text-[#A1A1AA]">
          This record may have come from a live search session. Search the catalogue to reload it.
        </p>
        <Link
          to="/search"
          className="inline-flex items-center gap-2 rounded-full bg-[#D6B36A] px-5 py-2.5 text-sm font-semibold text-[#09090B]"
        >
          Go to Search
        </Link>
      </div>
    );
  }

  const entry = getEntry(book.id);
  const bookNotes = notes.filter((n) => n.bookId === book.id);

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    addNote({ bookId: book.id, bookTitle: book.title, content: noteText.trim() });
    setNoteText('');
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-10">
      <Link
        to={-1 as unknown as string}
        className="inline-flex items-center gap-1.5 text-xs text-[#A1A1AA] hover:text-white mb-6"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Cover column */}
        <div className="lg:col-span-3 space-y-5">
          <div className="overflow-hidden rounded-2xl border border-[#292930] bg-[#1C1C22] aspect-[2/3] shadow-2xl">
            {book.coverUrl ? (
              <img src={book.coverUrl} alt={book.title} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center p-6 text-center editorial-title text-xl text-white">
                {book.title}
              </div>
            )}
          </div>

          <div className="space-y-2.5">
            <Link
              to={`/reader/${encodeURIComponent(book.id)}`}
              state={{ book }}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-white py-3 text-sm font-semibold text-[#09090B] hover:bg-[#E4E4E7] transition-colors"
            >
              <BookOpen className="w-4 h-4" /> Open Reader
            </Link>

            {book.audiobookAvailable && (
              <button
                onClick={() => playAudiobook(book, 0)}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#D6B36A] py-3 text-sm font-semibold text-[#09090B] hover:bg-[#e5c889] transition-colors"
              >
                <Headphones className="w-4 h-4" /> Play Audiobook
              </button>
            )}

            <div className="grid grid-cols-2 gap-2 pt-1">
              {(
                [
                  { id: 'want_to_read', label: 'Want to Read' },
                  { id: 'currently_reading', label: 'Reading' },
                  { id: 'completed', label: 'Completed' },
                  { id: 'favorite', label: 'Favorite' },
                ] as Array<{ id: LibraryShelf; label: string }>
              ).map((shelf) => {
                const active = entry?.shelf === shelf.id;
                return (
                  <button
                    key={shelf.id}
                    onClick={() => saveToShelf(book, shelf.id)}
                    className={`inline-flex items-center justify-center gap-1 rounded-xl border py-2 text-xs font-medium transition-colors ${
                      active
                        ? 'border-[#D6B36A] bg-[#D6B36A]/15 text-[#D6B36A]'
                        : 'border-[#292930] bg-[#141418] text-[#A1A1AA] hover:text-white'
                    }`}
                  >
                    {active ? <Check className="w-3 h-3" /> : <Bookmark className="w-3 h-3" />}
                    {shelf.label}
                  </button>
                );
              })}
            </div>

            {book.externalUrl && (
              <a
                href={book.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#292930] bg-[#141418] py-2.5 text-xs text-[#A1A1AA] hover:text-white transition-colors"
              >
                View on {book.sourceProvider} <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>

        {/* Metadata column */}
        <div className="lg:col-span-9 space-y-8">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="rounded-full border border-[#D6B36A]/40 bg-[#D6B36A]/10 px-2.5 py-0.5 text-[#D6B36A] uppercase tracking-wider font-medium">
                Source: {book.sourceProvider}
              </span>
              <span className="rounded-full border border-[#292930] bg-[#141418] px-2.5 py-0.5 text-[#A1A1AA] uppercase tracking-wider">
                {book.availability.replace('_', ' ')}
              </span>
            </div>

            <h1 className="editorial-title text-3xl sm:text-5xl font-semibold text-white">
              {book.title}
            </h1>
            {book.subtitle && <p className="text-lg text-[#A1A1AA]">{book.subtitle}</p>}

            <div className="flex flex-wrap items-center gap-4 pt-1 text-sm">
              <span className="text-[#D6B36A] font-medium">{book.authors.join(', ')}</span>
              {book.rating && (
                <span className="inline-flex items-center gap-1 text-white">
                  <Star className="w-4 h-4 fill-[#D6B36A] text-[#D6B36A]" />
                  {book.rating}
                  {book.ratingsCount && (
                    <span className="text-[#71717A] text-xs">
                      ({book.ratingsCount.toLocaleString()})
                    </span>
                  )}
                </span>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-[#292930] bg-[#141418] p-6">
            <h2 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              Overview
            </h2>
            <p className="text-[15px] leading-relaxed text-[#D4D4D8]">{book.description}</p>
          </div>

          {/* Open Library-style Bibliographic Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="rounded-xl border border-[#292930] bg-[#141418] p-4">
              <p className="text-[11px] text-[#71717A] flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" /> Published
              </p>
              <p className="text-sm font-medium text-white mt-1">
                {book.publicationDate || book.publicationYear || '—'}
              </p>
            </div>
            <div className="rounded-xl border border-[#292930] bg-[#141418] p-4">
              <p className="text-[11px] text-[#71717A] flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" /> Pages / Editions
              </p>
              <p className="text-sm font-medium text-white mt-1">
                {book.pageCount || '—'} p · {book.editionCount || 1} ed.
              </p>
            </div>
            <div className="rounded-xl border border-[#292930] bg-[#141418] p-4">
              <p className="text-[11px] text-[#71717A] flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5" /> Language
              </p>
              <p className="text-sm font-medium text-white mt-1">{book.language}</p>
            </div>
            <div className="rounded-xl border border-[#292930] bg-[#141418] p-4">
              <p className="text-[11px] text-[#71717A] flex items-center gap-1.5">
                <Hash className="w-3.5 h-3.5" /> ISBN-13
              </p>
              <p className="text-sm font-medium text-white mt-1 truncate">
                {book.isbn13 || book.isbn10 || '—'}
              </p>
            </div>
          </div>

          {/* Subjects */}
          {book.subjects.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-sm font-semibold text-white uppercase tracking-wider">Subjects</h2>
              <div className="flex flex-wrap gap-2">
                {book.subjects.map((sub) => (
                  <Link
                    key={sub}
                    to={`/search?subject=${encodeURIComponent(sub)}`}
                    className="rounded-full border border-[#292930] bg-[#141418] px-3.5 py-1.5 text-xs text-[#E4E4E7] hover:border-[#D6B36A]/50 transition-colors"
                  >
                    {sub}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Editions Table */}
          {book.editions && book.editions.length > 0 && (
            <div className="rounded-2xl border border-[#292930] bg-[#141418] overflow-hidden">
              <div className="px-6 py-4 border-b border-[#292930]">
                <h2 className="text-sm font-semibold text-white uppercase tracking-wider">
                  Known Editions ({book.editions.length})
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#1C1C22] text-[#A1A1AA]">
                    <tr>
                      <th className="px-6 py-3 font-medium">Edition</th>
                      <th className="px-6 py-3 font-medium">Year</th>
                      <th className="px-6 py-3 font-medium">Publisher</th>
                      <th className="px-6 py-3 font-medium">Format</th>
                      <th className="px-6 py-3 font-medium">Source</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#292930] text-[#E4E4E7]">
                    {book.editions.map((ed) => (
                      <tr key={ed.id} className="hover:bg-[#1C1C22]/60">
                        <td className="px-6 py-3.5 font-medium text-white">{ed.title}</td>
                        <td className="px-6 py-3.5">{ed.publicationYear || '—'}</td>
                        <td className="px-6 py-3.5">{ed.publisher || '—'}</td>
                        <td className="px-6 py-3.5">{ed.format}</td>
                        <td className="px-6 py-3.5 text-[#D6B36A]">{ed.sourceProvider}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Personal Notes */}
          <div className="rounded-2xl border border-[#292930] bg-[#141418] p-6 space-y-4">
            <h2 className="text-sm font-semibold text-white uppercase tracking-wider">
              Personal Notes & Reflections
            </h2>
            <form onSubmit={handleAddNote} className="flex gap-2">
              <input
                type="text"
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Write a personal note or highlight about this book..."
                className="flex-1 rounded-xl bg-[#09090B] border border-[#292930] px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#D6B36A]/60"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#D6B36A] px-5 py-2.5 text-xs font-semibold text-[#09090B]"
              >
                Save
              </button>
            </form>
            {bookNotes.length > 0 && (
              <div className="space-y-2 pt-2">
                {bookNotes.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-xl border border-[#292930] bg-[#1C1C22] p-3.5 text-sm text-[#E4E4E7]"
                  >
                    <p>{n.content}</p>
                    <p className="text-[11px] text-[#71717A] mt-1">
                      {new Date(n.createdAt).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
