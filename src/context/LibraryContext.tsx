import React, { createContext, useContext, useEffect, useState } from 'react';
import type {
  BookRecord,
  BookmarkItem,
  LibraryEntry,
  LibraryShelf,
  NoteItem,
  ReadingList,
} from '../types';
import { CURATED_BOOKS } from '../data/catalogSeed';

interface AudioState {
  book: BookRecord | null;
  isPlaying: boolean;
  playbackRate: number;
  currentChapterIndex: number;
  progressSeconds: number;
  sleepTimerMin: number | null;
}

interface LibraryContextValue {
  entries: LibraryEntry[];
  bookmarks: BookmarkItem[];
  notes: NoteItem[];
  readingLists: ReadingList[];
  recentlyViewed: BookRecord[];
  audio: AudioState;
  saveToShelf: (book: BookRecord, shelf: LibraryShelf) => void;
  removeFromLibrary: (bookId: string) => void;
  updateProgress: (book: BookRecord, progress: number, currentPage?: number) => void;
  getEntry: (bookId: string) => LibraryEntry | undefined;
  addBookmark: (item: Omit<BookmarkItem, 'id' | 'createdAt'>) => void;
  addNote: (item: Omit<NoteItem, 'id' | 'createdAt'>) => void;
  createReadingList: (name: string, description: string) => void;
  trackView: (book: BookRecord) => void;
  playAudiobook: (book: BookRecord, chapterIndex?: number) => void;
  togglePlayPause: () => void;
  setPlaybackRate: (rate: number) => void;
  setChapter: (index: number) => void;
  setSleepTimer: (minutes: number | null) => void;
  closePlayer: () => void;
}

const STORAGE_KEY = 'ck_library_state_v1';

const LibraryContext = createContext<LibraryContextValue | undefined>(undefined);

const DEFAULT_ENTRIES: LibraryEntry[] = [
  {
    book: CURATED_BOOKS[0],
    shelf: 'currently_reading',
    progress: 38,
    currentPage: 96,
    lastReadAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    addedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 6).toISOString(),
  },
  {
    book: CURATED_BOOKS[6],
    shelf: 'want_to_read',
    progress: 0,
    lastReadAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    addedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
  },
];

export const LibraryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [entries, setEntries] = useState<LibraryEntry[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.entries)) return parsed.entries;
      }
    } catch {
      // ignore
    }
    return DEFAULT_ENTRIES;
  });

  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [readingLists, setReadingLists] = useState<ReadingList[]>([
    {
      id: 'list-foundations',
      name: 'Foundations of Wisdom',
      description: 'Stoicism, classic philosophy, and strategic thinking.',
      bookIds: ['ck-meditations', 'ck-art-of-war'],
      createdAt: new Date().toISOString(),
    },
  ]);
  const [recentlyViewed, setRecentlyViewed] = useState<BookRecord[]>(CURATED_BOOKS.slice(0, 5));

  const [audio, setAudio] = useState<AudioState>({
    book: null,
    isPlaying: false,
    playbackRate: 1,
    currentChapterIndex: 0,
    progressSeconds: 0,
    sleepTimerMin: null,
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ entries, bookmarks, notes, readingLists })
      );
    } catch {
      // ignore
    }
  }, [entries, bookmarks, notes, readingLists]);

  useEffect(() => {
    if (!audio.isPlaying || !audio.book) return;
    const timer = window.setInterval(() => {
      setAudio((prev) => ({ ...prev, progressSeconds: prev.progressSeconds + 1 }));
    }, 1000 / Math.max(0.5, audio.playbackRate));
    return () => window.clearInterval(timer);
  }, [audio.isPlaying, audio.book, audio.playbackRate]);

  const saveToShelf = (book: BookRecord, shelf: LibraryShelf) => {
    setEntries((prev) => {
      const existing = prev.find((e) => e.book.id === book.id);
      if (existing) {
        return prev.map((e) =>
          e.book.id === book.id ? { ...e, shelf, lastReadAt: new Date().toISOString() } : e
        );
      }
      return [
        {
          book,
          shelf,
          progress: shelf === 'completed' ? 100 : 0,
          addedAt: new Date().toISOString(),
          lastReadAt: new Date().toISOString(),
        },
        ...prev,
      ];
    });
  };

  const removeFromLibrary = (bookId: string) => {
    setEntries((prev) => prev.filter((e) => e.book.id !== bookId));
  };

  const updateProgress = (book: BookRecord, progress: number, currentPage?: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(progress)));
    setEntries((prev) => {
      const existing = prev.find((e) => e.book.id === book.id);
      const nextShelf: LibraryShelf =
        clamped >= 100 ? 'completed' : existing?.shelf || 'currently_reading';
      if (existing) {
        return prev.map((e) =>
          e.book.id === book.id
            ? {
                ...e,
                progress: clamped,
                currentPage,
                shelf: nextShelf,
                lastReadAt: new Date().toISOString(),
              }
            : e
        );
      }
      return [
        {
          book,
          shelf: nextShelf,
          progress: clamped,
          currentPage,
          addedAt: new Date().toISOString(),
          lastReadAt: new Date().toISOString(),
        },
        ...prev,
      ];
    });
  };

  const getEntry = (bookId: string) => entries.find((e) => e.book.id === bookId);

  const addBookmark = (item: Omit<BookmarkItem, 'id' | 'createdAt'>) => {
    setBookmarks((prev) => [
      { ...item, id: `bm-${Date.now()}`, createdAt: new Date().toISOString() },
      ...prev,
    ]);
  };

  const addNote = (item: Omit<NoteItem, 'id' | 'createdAt'>) => {
    setNotes((prev) => [
      { ...item, id: `nt-${Date.now()}`, createdAt: new Date().toISOString() },
      ...prev,
    ]);
  };

  const createReadingList = (name: string, description: string) => {
    setReadingLists((prev) => [
      {
        id: `list-${Date.now()}`,
        name,
        description,
        bookIds: [],
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
  };

  const trackView = (book: BookRecord) => {
    setRecentlyViewed((prev) => [book, ...prev.filter((b) => b.id !== book.id)].slice(0, 10));
  };

  const playAudiobook = (book: BookRecord, chapterIndex = 0) => {
    setAudio((prev) => ({
      ...prev,
      book,
      isPlaying: true,
      currentChapterIndex: chapterIndex,
      progressSeconds: prev.book?.id === book.id && prev.currentChapterIndex === chapterIndex ? prev.progressSeconds : 0,
    }));
  };

  const togglePlayPause = () => setAudio((prev) => ({ ...prev, isPlaying: !prev.isPlaying }));
  const setPlaybackRate = (rate: number) => setAudio((prev) => ({ ...prev, playbackRate: rate }));
  const setChapter = (index: number) =>
    setAudio((prev) => ({ ...prev, currentChapterIndex: index, progressSeconds: 0, isPlaying: true }));
  const setSleepTimer = (minutes: number | null) =>
    setAudio((prev) => ({ ...prev, sleepTimerMin: minutes }));
  const closePlayer = () =>
    setAudio({
      book: null,
      isPlaying: false,
      playbackRate: 1,
      currentChapterIndex: 0,
      progressSeconds: 0,
      sleepTimerMin: null,
    });

  return (
    <LibraryContext.Provider
      value={{
        entries,
        bookmarks,
        notes,
        readingLists,
        recentlyViewed,
        audio,
        saveToShelf,
        removeFromLibrary,
        updateProgress,
        getEntry,
        addBookmark,
        addNote,
        createReadingList,
        trackView,
        playAudiobook,
        togglePlayPause,
        setPlaybackRate,
        setChapter,
        setSleepTimer,
        closePlayer,
      }}
    >
      {children}
    </LibraryContext.Provider>
  );
};

export function useLibrary() {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error('useLibrary must be used inside LibraryProvider');
  return ctx;
}
