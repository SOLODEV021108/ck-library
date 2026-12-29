import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ArrowUpRight } from 'lucide-react';
import { SUBJECT_CATEGORIES } from '../data/catalogSeed';

export const SubjectsPage: React.FC = () => {
  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-10">
      <div className="mb-8">
        <h1 className="editorial-title text-3xl sm:text-4xl font-semibold text-white">
          Subjects & Categories
        </h1>
        <p className="text-sm text-[#A1A1AA] mt-1.5 max-w-2xl">
          Navigate the structured CK Library taxonomy inspired by Open Library, covering academic disciplines, literature, business, technology, manga, and comics.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {SUBJECT_CATEGORIES.map((sub) => (
          <Link
            key={sub.id}
            to={`/search?subject=${encodeURIComponent(sub.name)}`}
            className="card-hover group rounded-2xl border border-[#292930] bg-[#141418] p-5 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1C1C22] border border-[#292930] text-[#D6B36A]">
                  <BookOpen className="w-4 h-4" />
                </span>
                <ArrowUpRight className="w-4 h-4 text-[#71717A] group-hover:text-[#D6B36A] transition-colors" />
              </div>
              <h2 className="mt-4 text-base font-semibold text-white">{sub.name}</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">{sub.description}</p>
            </div>
            <div className="mt-4 pt-3 border-t border-[#292930] flex items-center justify-between text-[11px] text-[#71717A]">
              <span>{sub.bookCount.toLocaleString()} titles</span>
              {sub.parentSlug && <span className="text-[#D6B36A]/80 capitalize">{sub.parentSlug.replace('-', ' ')}</span>}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};
