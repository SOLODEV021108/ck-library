import React, { useState } from 'react';
import { BookMarked, Flame, Target, Plus, Bookmark, FileText } from 'lucide-react';
import { useLibrary } from '../context/LibraryContext';
import { BookCard } from '../components/BookCard';
import type { LibraryShelf } from '../types';

export const LibraryPage: React.FC = () => {
  const { entries, bookmarks, notes, readingLists, createReadingList } = useLibrary();
  const [activeTab, setActiveTab] = useState<'all' | LibraryShelf | 'bookmarks' | 'notes'>('all');
  const [newListName, setNewListName] = useState('');

  const filtered =
    activeTab === 'all'
      ? entries
      : activeTab === 'bookmarks' || activeTab === 'notes'
        ? []
        : entries.filter((e) => e.shelf === activeTab);

  const completedCount = entries.filter((e) => e.shelf === 'completed').length;

  const handleCreateList = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListName.trim()) return;
    createReadingList(newListName.trim(), 'Personal curated reading list.');
    setNewListName('');
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="editorial-title text-3xl sm:text-4xl font-semibold text-white">
            My Library
          </h1>
          <p className="text-sm text-[#A1A1AA] mt-1">
            Your shelves, reading progress, bookmarks, notes, and custom collections.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-[#292930] bg-[#141418] px-4 py-2.5 flex items-center gap-2.5">
            <Flame className="w-4 h-4 text-[#D6B36A]" />
            <div>
              <p className="text-[10px] uppercase text-[#71717A]">Streak</p>
              <p className="text-sm font-semibold text-white">7 days</p>
            </div>
          </div>
          <div className="rounded-xl border border-[#292930] bg-[#141418] px-4 py-2.5 flex items-center gap-2.5">
            <Target className="w-4 h-4 text-[#D6B36A]" />
            <div>
              <p className="text-[10px] uppercase text-[#71717A]">2026 Goal</p>
              <p className="text-sm font-semibold text-white">{completedCount} / 24 books</p>
            </div>
          </div>
        </div>
      </div>

      {/* Shelf Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#292930] pb-4">
        {(
          [
            { id: 'all', label: `All (${entries.length})` },
            { id: 'currently_reading', label: 'Currently Reading' },
            { id: 'want_to_read', label: 'Want to Read' },
            { id: 'completed', label: 'Completed' },
            { id: 'favorite', label: 'Favorites' },
            { id: 'bookmarks', label: `Bookmarks (${bookmarks.length})` },
            { id: 'notes', label: `Notes (${notes.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
              activeTab === tab.id
                ? 'bg-[#D6B36A] text-[#09090B]'
                : 'border border-[#292930] bg-[#141418] text-[#A1A1AA] hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'bookmarks' ? (
        <div className="space-y-3">
          {bookmarks.length === 0 ? (
            <p className="text-sm text-[#A1A1AA]">No bookmarks yet. Open any book in the reader to save bookmarks.</p>
          ) : (
            bookmarks.map((bm) => (
              <div key={bm.id} className="rounded-xl border border-[#292930] bg-[#141418] p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Bookmark className="w-4 h-4 text-[#D6B36A]" />
                  <div>
                    <p className="text-sm font-medium text-white">{bm.bookTitle}</p>
                    <p className="text-xs text-[#A1A1AA]">{bm.label}</p>
                  </div>
                </div>
                <span className="text-[11px] text-[#71717A]">{new Date(bm.createdAt).toLocaleDateString()}</span>
              </div>
            ))
          )}
        </div>
      ) : activeTab === 'notes' ? (
        <div className="space-y-3">
          {notes.length === 0 ? (
            <p className="text-sm text-[#A1A1AA]">No notes yet. Add reflections from any book detail page.</p>
          ) : (
            notes.map((n) => (
              <div key={n.id} className="rounded-xl border border-[#292930] bg-[#141418] p-4 space-y-1.5">
                <p className="text-xs font-medium text-[#D6B36A] inline-flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" /> {n.bookTitle}
                </p>
                <p className="text-sm text-[#E4E4E7]">{n.content}</p>
              </div>
            ))
          )}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#292930] bg-[#141418] p-12 text-center space-y-2">
          <BookMarked className="w-8 h-8 text-[#D6B36A] mx-auto" />
          <p className="text-sm font-medium text-white">No books on this shelf yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
          {filtered.map((entry) => (
            <BookCard key={entry.book.id} book={entry.book} />
          ))}
        </div>
      )}

      {/* Custom Reading Lists */}
      <section className="pt-8 border-t border-[#292930] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-white">Custom Reading Lists</h2>
          <form onSubmit={handleCreateList} className="flex gap-2">
            <input
              type="text"
              value={newListName}
              onChange={(e) => setNewListName(e.target.value)}
              placeholder="New list name..."
              className="rounded-lg bg-[#141418] border border-[#292930] px-3 py-1.5 text-xs text-white"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-lg bg-[#D6B36A] px-3 py-1.5 text-xs font-semibold text-[#09090B]"
            >
              <Plus className="w-3.5 h-3.5" /> Create
            </button>
          </form>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {readingLists.map((list) => (
            <div key={list.id} className="rounded-2xl border border-[#292930] bg-[#141418] p-5">
              <h3 className="text-sm font-semibold text-white">{list.name}</h3>
              <p className="text-xs text-[#A1A1AA] mt-1">{list.description}</p>
              <p className="text-[11px] text-[#D6B36A] mt-3">{list.bookIds.length} books</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
