import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { CURATED_BOOKS, FEATURED_AUTHORS } from '../data/catalogSeed';
import { BookCard } from '../components/BookCard';

export const AuthorsPage: React.FC = () => {
  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-10">
      <div className="mb-8">
        <h1 className="editorial-title text-3xl sm:text-4xl font-semibold text-white">Authors</h1>
        <p className="text-sm text-[#A1A1AA] mt-1.5">
          Explore author profiles, biographies, works, and intellectual connections.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {FEATURED_AUTHORS.map((author) => (
          <Link
            key={author.id}
            to={`/author/${encodeURIComponent(author.id)}`}
            className="card-hover flex gap-4 rounded-2xl border border-[#292930] bg-[#141418] p-5"
          >
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full border border-[#D6B36A]/30 bg-[#1C1C22]">
              {author.portraitUrl ? (
                <img src={author.portraitUrl} alt={author.name} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xl font-semibold text-[#D6B36A]">
                  {author.name.charAt(0)}
                </div>
              )}
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-white truncate">{author.name}</h2>
              <p className="text-xs text-[#D6B36A] mt-0.5">
                {author.birthDate} – {author.deathDate}
              </p>
              <p className="text-xs text-[#A1A1AA] mt-2 line-clamp-2">{author.bio}</p>
              <p className="text-[11px] text-[#71717A] mt-2 inline-flex items-center gap-1">
                <BookOpen className="w-3 h-3" /> {author.workCount} works indexed
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export const AuthorDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const author = FEATURED_AUTHORS.find((a) => a.id === id) || FEATURED_AUTHORS[0];
  const works = CURATED_BOOKS.filter(
    (b) => b.authorIds?.includes(author.id) || b.authors.includes(author.name)
  );

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-10 space-y-10">
      <Link to="/authors" className="inline-flex items-center gap-1.5 text-xs text-[#A1A1AA] hover:text-white">
        <ArrowLeft className="w-3.5 h-3.5" /> All Authors
      </Link>

      <div className="flex flex-col sm:flex-row gap-8 items-start rounded-3xl border border-[#292930] bg-[#141418] p-8">
        <div className="h-32 w-32 shrink-0 overflow-hidden rounded-full border-2 border-[#D6B36A]/40 bg-[#1C1C22]">
          {author.portraitUrl ? (
            <img src={author.portraitUrl} alt={author.name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-3xl font-semibold text-[#D6B36A]">
              {author.name.charAt(0)}
            </div>
          )}
        </div>
        <div className="space-y-3">
          <p className="text-xs uppercase tracking-widest text-[#D6B36A]">Author Profile · {author.sourceProvider}</p>
          <h1 className="editorial-title text-3xl sm:text-4xl font-semibold text-white">{author.name}</h1>
          <p className="text-sm text-[#A1A1AA]">
            {author.birthDate} – {author.deathDate} · {author.workCount} catalogued works
          </p>
          <p className="text-[15px] leading-relaxed text-[#D4D4D8] max-w-3xl">{author.bio}</p>
          <div className="flex flex-wrap gap-2 pt-2">
            {author.relatedAuthors.map((ra) => (
              <Link
                key={ra}
                to={`/search?q=${encodeURIComponent(ra)}`}
                className="rounded-full border border-[#292930] bg-[#1C1C22] px-3 py-1 text-xs text-[#A1A1AA] hover:text-white"
              >
                Related: {ra}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-xl font-semibold text-white mb-5">Works in CK Library</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
          {(works.length > 0 ? works : CURATED_BOOKS.slice(0, 4)).map((b) => (
            <BookCard key={b.id} book={b} />
          ))}
        </div>
      </div>
    </div>
  );
};
