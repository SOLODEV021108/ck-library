import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Volume2,
  VolumeX,
  Upload,
  ChevronLeft,
  ChevronRight,
  Type,
} from 'lucide-react';
import { findBookById } from '../services/providers/catalogEngine';
import { useLibrary } from '../context/LibraryContext';
import type { BookRecord } from '../types';

type ReaderTheme = 'dark' | 'sepia' | 'light';

const SAMPLE_CHAPTERS = [
  {
    title: 'Chapter I — On Clarity and Discipline',
    text: `When you wake up in the morning, tell yourself: the people I deal with today will be meddling, ungrateful, arrogant, dishonest, jealous, and surly. They are like this because they cannot tell good from evil. But I have seen the beauty of good, and the ugliness of evil, and have recognized that the wrongdoer has a nature related to my own.\n\nKeep this thought close: serenity is not found in escaping the noise of the world, nor in demanding that every circumstance bend to your preference. It is forged in the quiet discipline of attention—separating what lies within your control from what does not.\n\nRead deeply, pause often, and examine every impression before granting it assent. A steady mind transforms obstacles into raw material for wisdom.`,
  },
  {
    title: 'Chapter II — The Inner Citadel',
    text: `You have power over your mind — not outside events. Realize this, and you will find strength.\n\nPeople look for retreats for themselves, in the country, by the coast, or in the hills. There is nowhere that a person can find a more peaceful and trouble-free retreat than in their own mind, especially if they have within them the thoughts that give complete tranquility.\n\nSo constantly give yourself this retreat, and renew yourself. Let your principles be brief and fundamental, sufficient at once to wash away all distress and send you back free of resentment to the duties waiting for you.`,
  },
  {
    title: 'Chapter III — On Time and Craft',
    text: `Waste no more time arguing about what a good person should be. Be one.\n\nThe pages before us are a conversation across centuries. Every edition preserved in a global library is an act of stewardship—an insistence that ideas worth understanding deserve to outlive their moment.\n\nSet aside distraction. Let each paragraph carry its full weight. Progress in reading is never measured merely by pages turned, but by clarity gained.`,
  },
];

export const ReaderPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const stateBook = (location.state as { book?: BookRecord } | null)?.book;
  const book = stateBook || (id ? findBookById(decodeURIComponent(id)) : undefined);

  const { updateProgress, addBookmark } = useLibrary();

  const [theme, setTheme] = useState<ReaderTheme>('dark');
  const [fontSize, setFontSize] = useState(18);
  const [chapterIndex, setChapterIndex] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [customText, setCustomText] = useState<string | null>(null);
  const [customTitle, setCustomTitle] = useState<string | null>(null);
  const [bookmarkSaved, setBookmarkSaved] = useState(false);

  const chapters = customText
    ? [{ title: customTitle || 'Uploaded Document', text: customText }]
    : SAMPLE_CHAPTERS;
  const active = chapters[chapterIndex];
  const progress = Math.round(((chapterIndex + 1) / chapters.length) * 100);

  useEffect(() => {
    if (book) {
      updateProgress(book, progress, chapterIndex + 1);
    }
  }, [chapterIndex, book?.id]);

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, []);

  const toggleTTS = () => {
    if (!('speechSynthesis' in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    } else {
      const utter = new SpeechSynthesisUtterance(active.text);
      utter.rate = 1;
      utter.onend = () => setIsSpeaking(false);
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utter);
      setIsSpeaking(true);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert('File exceeds 5MB limit.');
      return;
    }
    const text = await file.text();
    setCustomTitle(file.name);
    setCustomText(text.slice(0, 60000));
    setChapterIndex(0);
  };

  const handleBookmark = () => {
    addBookmark({
      bookId: book?.id || 'custom',
      bookTitle: customTitle || book?.title || 'CK Reader',
      location: active.title,
      label: `${progress}% · ${active.title}`,
    });
    setBookmarkSaved(true);
    setTimeout(() => setBookmarkSaved(false), 1800);
  };

  const themeClasses =
    theme === 'dark'
      ? 'bg-[#09090B] text-[#E4E4E7]'
      : theme === 'sepia'
        ? 'bg-[#F4ECD8] text-[#3B2F2F]'
        : 'bg-[#FFFFFF] text-[#18181B]';

  const barClasses =
    theme === 'dark'
      ? 'bg-[#141418]/90 border-[#292930] text-white'
      : theme === 'sepia'
        ? 'bg-[#EAE0C8]/95 border-[#D6C8A9] text-[#3B2F2F]'
        : 'bg-[#F4F4F5]/95 border-[#E4E4E7] text-[#18181B]';

  return (
    <div className={`min-h-screen transition-colors duration-300 ${themeClasses}`}>
      {/* Top Reader Toolbar */}
      <div className={`sticky top-0 z-40 border-b backdrop-blur-md ${barClasses}`}>
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link to={book ? `/book/${book.id}` : '/'} className="p-1.5 rounded-lg hover:bg-black/10">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold">{customTitle || book?.title || 'CK Reader'}</p>
              <p className="truncate text-[10px] opacity-70">{active.title}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label className="hidden sm:inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-current/20 px-2.5 py-1 text-[11px] font-medium hover:bg-black/10">
              <Upload className="w-3 h-3" />
              <span>Open TXT</span>
              <input type="file" accept=".txt,.md" onChange={handleUpload} className="hidden" />
            </label>

            <div className="flex items-center rounded-lg border border-current/20 overflow-hidden">
              <button
                onClick={() => setFontSize((s) => Math.max(14, s - 2))}
                className="px-2 py-1 text-xs hover:bg-black/10"
                title="Decrease font size"
              >
                <Type className="w-3 h-3 inline" />-
              </button>
              <button
                onClick={() => setFontSize((s) => Math.min(28, s + 2))}
                className="px-2 py-1 text-xs hover:bg-black/10"
                title="Increase font size"
              >
                <Type className="w-3.5 h-3.5 inline" />+
              </button>
            </div>

            <div className="hidden sm:flex items-center gap-1">
              {(['dark', 'sepia', 'light'] as ReaderTheme[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setTheme(t)}
                  className={`h-6 w-6 rounded-full border ${
                    theme === t ? 'border-[#D6B36A] ring-2 ring-[#D6B36A]/40' : 'border-current/25'
                  } ${t === 'dark' ? 'bg-[#09090B]' : t === 'sepia' ? 'bg-[#F4ECD8]' : 'bg-white'}`}
                  title={`Theme: ${t}`}
                />
              ))}
            </div>

            <button
              onClick={toggleTTS}
              className="p-1.5 rounded-lg border border-current/20 hover:bg-black/10"
              title="Read aloud (Text-to-Speech)"
            >
              {isSpeaking ? <VolumeX className="w-4 h-4 text-[#D6B36A]" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <button
              onClick={handleBookmark}
              className="inline-flex items-center gap-1 rounded-lg border border-current/20 px-2.5 py-1 text-[11px] font-medium hover:bg-black/10"
            >
              <Bookmark className={`w-3.5 h-3.5 ${bookmarkSaved ? 'fill-[#D6B36A] text-[#D6B36A]' : ''}`} />
              <span className="hidden sm:inline">{bookmarkSaved ? 'Saved' : 'Bookmark'}</span>
            </button>
          </div>
        </div>
        <div className="h-[2px] w-full bg-current/10">
          <div className="h-full bg-[#D6B36A] transition-all" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {/* Reading Canvas */}
      <article className="mx-auto max-w-2xl px-6 py-14 sm:py-20">
        <p className="text-[11px] uppercase tracking-widest text-[#D6B36A] mb-3">
          {book?.authors.join(', ') || 'Personal Document'}
        </p>
        <h1 className="editorial-title text-2xl sm:text-3xl font-semibold mb-10">{active.title}</h1>
        <div
          className="space-y-6 font-serif leading-[1.85] whitespace-pre-line"
          style={{ fontSize: `${fontSize}px` }}
        >
          {active.text}
        </div>
      </article>

      {/* Bottom Chapter Navigation */}
      <div className={`sticky bottom-0 border-t backdrop-blur-md ${barClasses}`}>
        <div className="mx-auto flex h-14 max-w-2xl items-center justify-between px-4 text-xs">
          <button
            disabled={chapterIndex === 0}
            onClick={() => setChapterIndex((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1 disabled:opacity-30 hover:text-[#D6B36A]"
          >
            <ChevronLeft className="w-4 h-4" /> Previous
          </button>
          <span className="opacity-70">
            Section {chapterIndex + 1} of {chapters.length} · {progress}%
          </span>
          <button
            disabled={chapterIndex >= chapters.length - 1}
            onClick={() => setChapterIndex((i) => Math.min(chapters.length - 1, i + 1))}
            className="inline-flex items-center gap-1 disabled:opacity-30 hover:text-[#D6B36A]"
          >
            Next <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
