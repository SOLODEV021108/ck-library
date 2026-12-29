import React from 'react';
import { Play, Pause, X, SkipForward, SkipBack, Volume2 } from 'lucide-react';
import { useLibrary } from '../context/LibraryContext';

function formatTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export const MiniAudioPlayer: React.FC = () => {
  const { audio, togglePlayPause, setPlaybackRate, setChapter, closePlayer } = useLibrary();

  if (!audio.book) return null;

  const chapters = audio.book.audioChapters || [];
  const currentChapter = chapters[audio.currentChapterIndex];
  const totalSec = currentChapter?.durationSeconds || 1200;
  const pct = Math.min(100, (audio.progressSeconds / totalSec) * 100);

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-4xl rounded-2xl border border-[#292930] bg-[#141418]/95 backdrop-blur-xl shadow-2xl px-4 py-3">
      <div className="absolute top-0 left-4 right-4 h-[2px] bg-[#292930] overflow-hidden rounded-full">
        <div className="h-full bg-[#D6B36A] transition-all" style={{ width: `${pct}%` }} />
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-11 w-9 shrink-0 overflow-hidden rounded-md bg-[#1C1C22] border border-[#292930]">
            {audio.book.coverUrl && (
              <img src={audio.book.coverUrl} alt={audio.book.title} className="h-full w-full object-cover" />
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold text-white">{audio.book.title}</p>
            <p className="truncate text-[11px] text-[#A1A1AA]">
              {currentChapter ? currentChapter.title : audio.book.narrator || audio.book.authors[0]}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => setChapter(Math.max(0, audio.currentChapterIndex - 1))}
            className="p-1.5 text-[#A1A1AA] hover:text-white transition-colors"
            title="Previous chapter"
          >
            <SkipBack className="w-4 h-4" />
          </button>

          <button
            onClick={togglePlayPause}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#D6B36A] text-[#09090B] hover:bg-[#e5c889] transition-colors"
            title={audio.isPlaying ? 'Pause' : 'Play'}
          >
            {audio.isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
          </button>

          <button
            onClick={() =>
              setChapter(
                chapters.length > 0
                  ? Math.min(chapters.length - 1, audio.currentChapterIndex + 1)
                  : 0
              )
            }
            className="p-1.5 text-[#A1A1AA] hover:text-white transition-colors"
            title="Next chapter"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>

        <div className="hidden sm:flex items-center gap-3">
          <span className="text-[11px] text-[#A1A1AA] tabular-nums">
            {formatTime(audio.progressSeconds)} / {formatTime(totalSec)}
          </span>
          <button
            onClick={() =>
              setPlaybackRate(audio.playbackRate >= 2 ? 1 : Number((audio.playbackRate + 0.25).toFixed(2)))
            }
            className="rounded-md border border-[#292930] bg-[#1C1C22] px-2 py-0.5 text-[11px] font-medium text-[#D6B36A]"
          >
            {audio.playbackRate}x
          </button>
          <Volume2 className="w-4 h-4 text-[#A1A1AA]" />
        </div>

        <button
          onClick={closePlayer}
          className="p-1.5 text-[#A1A1AA] hover:text-white transition-colors"
          title="Close player"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
