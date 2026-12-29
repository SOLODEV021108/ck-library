import React from 'react';
import { Link } from 'react-router-dom';
import { Play, BookOpen, Headphones, Plus, Check, Star, ArrowRight } from 'lucide-react';
import { CURATED_BOOKS, FEATURED_AUTHORS, SUBJECT_CATEGORIES } from '../data/catalogSeed';
import { BookCarousel } from '../components/BookCarousel';
import { useLibrary } from '../context/LibraryContext';

export const HomePage: React.FC = () => {
  const { entries, recentlyViewed, getEntry, saveToShelf, playAudiobook } = useLibrary();

  const heroBook = CURATED_BOOKS[0];
  const heroEntry = getEntry(heroBook.id);

  const continueReading = entries
    .filter((e) => e.shelf === 'currently_reading' || e.progress > 0)
    .map((e) => e.book);

  const trending = CURATED_BOOKS.filter((b) => b.isTrending);
  const newReleases = CURATED_BOOKS.filter((b) => b.isNewRelease);
  const editorsPicks = CURATED_BOOKS.filter((b) => b.isEditorsPick);
  const audiobooks = CURATED_BOOKS.filter((b) => b.audiobookAvailable);
  const techBooks = CURATED_BOOKS.filter((b) =>
    b.subjects.some((s) =>
      ['Computer Science', 'Artificial Intelligence', 'Programming', 'Cybersecurity'].includes(s)
    )
  );
  const fictionClassics = CURATED_BOOKS.filter((b) =>
    b.subjects.some((s) => ['Fiction', 'Romance', 'Fantasy', 'Literature'].includes(s))
  );
  const mangaComics = CURATED_BOOKS.filter((b) =>
    b.subjects.some((s) => ['Manga', 'Comics'].includes(s))
  );

  return (
    <div className="pb-12">
      {/* Apple TV-inspired Cinematic Hero */}
      <section className="relative min-h-[540px] sm:min-h-[600px] w-full overflow-hidden border-b border-[#292930]/60">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(214,179,106,0.14),_transparent_55%),_linear-gradient(135deg,_#141418_0%,_#09090B_60%)]" />
        {heroBook.coverUrl && (
          <img
            src={heroBook.coverUrl}
            alt=""
            className="absolute right-0 top-0 h-full w-full lg:w-[55%] object-cover object-center opacity-30 blur-[2px] scale-105"
          />
        )}
        <div className="hero-gradient-left absolute inset-0" />
        <div className="hero-gradient-bottom absolute inset-0" />

        <div className="relative mx-auto flex max-w-[1440px] flex-col lg:flex-row items-center justify-between gap-12 px-4 sm:px-6 lg:px-10 py-14 sm:py-20">
          <div className="max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D6B36A]/35 bg-[#D6B36A]/10 px-3 py-1 text-[11px] font-medium uppercase tracking-widest text-[#D6B36A]">
              <span>Featured Editorial Edition</span>
            </div>

            <h1 className="editorial-title text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-white leading-[1.08]">
              {heroBook.title}
            </h1>

            <p className="text-sm sm:text-base text-[#D6B36A] font-medium">
              {heroBook.authors.join(', ')} · {heroBook.publicationYear} · {heroBook.editionCount} Editions
            </p>

            <p className="text-[15px] leading-relaxed text-[#A1A1AA] max-w-xl">
              {heroBook.description}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to={`/reader/${encodeURIComponent(heroBook.id)}`}
                className="inline-flex items-center gap-2 rounded-full bg-white text-[#09090B] px-6 py-3 text-[13px] font-semibold hover:bg-[#E4E4E7] transition-colors"
              >
                <BookOpen className="w-4 h-4" />
                Read Now
              </Link>

              <button
                onClick={() => playAudiobook(heroBook, 0)}
                className="inline-flex items-center gap-2 rounded-full bg-[#D6B36A] text-[#09090B] px-6 py-3 text-[13px] font-semibold hover:bg-[#e5c889] transition-colors"
              >
                <Play className="w-4 h-4" />
                Listen ({heroBook.audioDuration})
              </button>

              <button
                onClick={() => saveToShelf(heroBook, heroEntry ? heroEntry.shelf : 'want_to_read')}
                className="inline-flex items-center gap-2 rounded-full border border-[#292930] bg-[#141418]/80 backdrop-blur-md px-5 py-3 text-[13px] font-medium text-white hover:border-[#D6B36A]/60 transition-colors"
              >
                {heroEntry ? <Check className="w-4 h-4 text-[#D6B36A]" /> : <Plus className="w-4 h-4" />}
                {heroEntry ? 'In Library' : 'Add to Library'}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-3 text-[12px] text-[#A1A1AA]">
              <span className="inline-flex items-center gap-1.5 text-white font-medium">
                <Star className="w-3.5 h-3.5 fill-[#D6B36A] text-[#D6B36A]" />
                {heroBook.rating} ({heroBook.ratingsCount?.toLocaleString()})
              </span>
              <span>ISBN {heroBook.isbn13}</span>
              <span className="inline-flex items-center gap-1.5">
                <Headphones className="w-3.5 h-3.5 text-[#D6B36A]" />
                Audiobook Included
              </span>
            </div>
          </div>

          <div className="hidden lg:block shrink-0">
            <Link to={`/book/${heroBook.id}`} className="block group">
              <div className="relative h-[360px] w-[240px] overflow-hidden rounded-2xl border border-[#D6B36A]/30 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] transition-transform duration-500 group-hover:scale-[1.03]">
                {heroBook.coverUrl && (
                  <img
                    src={heroBook.coverUrl}
                    alt={heroBook.title}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Continue Reading */}
      {continueReading.length > 0 && (
        <BookCarousel
          title="Continue Reading"
          subtitle="Pick up right where you left off across devices"
          books={continueReading}
          viewAllTo="/library"
        />
      )}

      {/* Trending */}
      <BookCarousel
        title="Trending Now"
        subtitle="Most discovered works across global readers this week"
        books={trending}
        viewAllTo="/trending"
      />

      {/* Latest 2026 Releases */}
      <BookCarousel
        title="New Releases · 2026"
        subtitle="Recently published editions and freshly curated digital works"
        books={newReleases}
        viewAllTo="/latest"
      />

      {/* Featured Authors */}
      <section className="py-8">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="mb-5 flex items-end justify-between">
            <div>
              <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-white">
                Featured Authors
              </h2>
              <p className="text-[13px] text-[#A1A1AA] mt-0.5">
                Explore bibliographies, biographies, and related thinkers
              </p>
            </div>
            <Link
              to="/authors"
              className="inline-flex items-center gap-1 text-[12px] font-medium text-[#D6B36A] hover:text-[#e5c889]"
            >
              All Authors <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {FEATURED_AUTHORS.map((author) => (
              <Link
                key={author.id}
                to={`/author/${encodeURIComponent(author.id)}`}
                className="card-hover flex flex-col items-center rounded-2xl border border-[#292930] bg-[#141418] p-4 text-center"
              >
                <div className="h-20 w-20 overflow-hidden rounded-full border border-[#D6B36A]/30 bg-[#1C1C22] mb-3">
                  {author.portraitUrl ? (
                    <img
                      src={author.portraitUrl}
                      alt={author.name}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-lg font-semibold text-[#D6B36A]">
                      {author.name.charAt(0)}
                    </div>
                  )}
                </div>
                <p className="text-[13px] font-semibold text-white line-clamp-1">{author.name}</p>
                <p className="text-[11px] text-[#A1A1AA] mt-0.5">{author.workCount} works</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Editor's Picks */}
      <BookCarousel
        title="Editor's Picks"
        subtitle="Timeless editions selected by the CK Library editorial team"
        books={editorsPicks}
        viewAllTo="/discover"
      />

      {/* Science & Technology */}
      <BookCarousel
        title="Science, AI & Technology"
        subtitle="Academic foundations, systems design, and engineering craft"
        books={techBooks}
        viewAllTo="/search?q=computer%20science"
      />

      {/* Audiobooks */}
      <BookCarousel
        title="Audiobooks"
        subtitle="Full-length narrations and public-domain recordings"
        books={audiobooks}
        viewAllTo="/audiobooks"
      />

      {/* Fiction & Classics */}
      <BookCarousel
        title="Fiction & World Literature"
        subtitle="Enduring novels, romance, fantasy, and literary masterpieces"
        books={fictionClassics}
        viewAllTo="/search?q=fiction"
      />

      {/* Manga & Comics */}
      {mangaComics.length > 0 && (
        <BookCarousel
          title="Manga & Comics"
          subtitle="Sequential art and graphic novel collections"
          books={mangaComics}
          viewAllTo="/search?q=manga"
        />
      )}

      {/* Browse by Subject */}
      <section className="py-8">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="mb-5 flex items-end justify-between">
            <div>
              <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-white">
                Explore by Subject
              </h2>
              <p className="text-[13px] text-[#A1A1AA] mt-0.5">
                Structured Open Library-inspired subject taxonomy
              </p>
            </div>
            <Link to="/subjects" className="text-[12px] font-medium text-[#D6B36A] hover:text-[#e5c889]">
              All Subjects
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {SUBJECT_CATEGORIES.slice(0, 8).map((sub) => (
              <Link
                key={sub.id}
                to={`/search?subject=${encodeURIComponent(sub.name)}`}
                className="rounded-xl border border-[#292930] bg-[#141418] p-3.5 hover:border-[#D6B36A]/50 hover:bg-[#1C1C22] transition-all"
              >
                <p className="text-[13px] font-medium text-white truncate">{sub.name}</p>
                <p className="text-[11px] text-[#71717A] mt-1">
                  {sub.bookCount.toLocaleString()} titles
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Recently Viewed */}
      <BookCarousel
        title="Recently Viewed"
        subtitle="Your recent discoveries in CK Library"
        books={recentlyViewed}
      />
    </div>
  );
};
