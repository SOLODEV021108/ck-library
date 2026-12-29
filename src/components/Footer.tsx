import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-[#292930] bg-[#09090B] mt-20">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <img src="./logo.svg" alt="CK Library" className="h-8 w-8 rounded-lg" />
              <span className="text-base font-semibold tracking-tight text-white">
                CK <span className="text-[#D6B36A]">Library</span>
              </span>
            </div>
            <p className="text-[13px] leading-relaxed text-[#A1A1AA]">
              Every Book. One Library. A global digital catalogue uniting open metadata, modern ebook reading, and audiobooks in a calm, editorial experience.
            </p>
          </div>

          <div>
            <h4 className="text-[12px] font-semibold uppercase tracking-wider text-white mb-4">
              Explore
            </h4>
            <ul className="space-y-2.5 text-[13px] text-[#A1A1AA]">
              <li><Link to="/discover" className="hover:text-white transition-colors">Discover</Link></li>
              <li><Link to="/latest" className="hover:text-white transition-colors">Latest Releases</Link></li>
              <li><Link to="/subjects" className="hover:text-white transition-colors">Subjects & Categories</Link></li>
              <li><Link to="/authors" className="hover:text-white transition-colors">Authors</Link></li>
              <li><Link to="/audiobooks" className="hover:text-white transition-colors">Audiobooks</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[12px] font-semibold uppercase tracking-wider text-white mb-4">
              Reader
            </h4>
            <ul className="space-y-2.5 text-[13px] text-[#A1A1AA]">
              <li><Link to="/library" className="hover:text-white transition-colors">My Library</Link></li>
              <li><Link to="/reader/ck-meditations" className="hover:text-white transition-colors">EPUB / Text Reader</Link></li>
              <li><Link to="/search" className="hover:text-white transition-colors">Global Search</Link></li>
              <li><Link to="/admin" className="hover:text-white transition-colors">Admin Console</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[12px] font-semibold uppercase tracking-wider text-white mb-4">
              Platform
            </h4>
            <ul className="space-y-2.5 text-[13px] text-[#A1A1AA]">
              <li><Link to="/about" className="hover:text-white transition-colors">About CK Library</Link></li>
              <li><Link to="/help" className="hover:text-white transition-colors">Help & Support</Link></li>
              <li><Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#292930]/70 flex flex-col sm:flex-row items-center justify-between gap-4 text-[12px] text-[#71717A]">
          <p>© {new Date().getFullYear()} CK Library. Every Book. One Library.</p>
          <p>Catalogue powered by Open Library, Google Books, Gutenberg, Standard Ebooks & LibriVox.</p>
        </div>
      </div>
    </footer>
  );
};
