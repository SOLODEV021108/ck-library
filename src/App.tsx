import React from 'react';
import { HashRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LibraryProvider } from './context/LibraryContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { MiniAudioPlayer } from './components/MiniAudioPlayer';
import { HomePage } from './pages/HomePage';
import { SearchPage } from './pages/SearchPage';
import { BookDetailPage } from './pages/BookDetailPage';
import { CatalogListPage } from './pages/CatalogListPage';
import { SubjectsPage } from './pages/SubjectsPage';
import { AuthorsPage, AuthorDetailPage } from './pages/AuthorsPage';
import { ReaderPage } from './pages/ReaderPage';
import { LibraryPage } from './pages/LibraryPage';
import { LoginPage } from './pages/LoginPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { StaticInfoPage } from './pages/StaticInfoPage';

const AppShell: React.FC = () => {
  const location = useLocation();
  const isReader = location.pathname.startsWith('/reader');

  return (
    <div className="min-h-screen flex flex-col bg-[#09090B] text-white">
      {!isReader && <Navbar />}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/discover" element={<CatalogListPage mode="discover" />} />
          <Route path="/latest" element={<CatalogListPage mode="latest" />} />
          <Route path="/trending" element={<CatalogListPage mode="trending" />} />
          <Route path="/audiobooks" element={<CatalogListPage mode="audiobooks" />} />
          <Route path="/all-books" element={<CatalogListPage mode="discover" />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/subjects" element={<SubjectsPage />} />
          <Route path="/categories" element={<SubjectsPage />} />
          <Route path="/authors" element={<AuthorsPage />} />
          <Route path="/author/:id" element={<AuthorDetailPage />} />
          <Route path="/book/:id" element={<BookDetailPage />} />
          <Route path="/reader/:id" element={<ReaderPage />} />
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/profile" element={<LibraryPage />} />
          <Route path="/settings" element={<LibraryPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route
            path="/about"
            element={
              <StaticInfoPage
                title="About CK Library"
                subtitle="Every Book. One Library."
                sections={[
                  {
                    heading: 'Our Mission',
                    body: 'CK Library brings the bibliographic depth of Open Library together with a calm, editorial, Apple TV-inspired discovery experience for readers and listeners worldwide.',
                  },
                  {
                    heading: 'Open & Legitimate Discovery',
                    body: 'We aggregate metadata from Open Library, Google Books, Project Gutenberg, Standard Ebooks, Internet Archive, and LibriVox while respecting copyright, DRM, and provider access controls.',
                  },
                ]}
              />
            }
          />
          <Route
            path="/help"
            element={
              <StaticInfoPage
                title="Help & Support"
                subtitle="Getting started with CK Library."
                sections={[
                  {
                    heading: 'Searching the Catalogue',
                    body: 'Use the global search bar to query by title, author, ISBN-10/13, subject, or keyword across all enabled providers simultaneously.',
                  },
                  {
                    heading: 'Using the Reader',
                    body: 'Open any book in the reader to customize font size, switch between Dark, Sepia, and Light themes, listen with Text-to-Speech, or upload personal TXT/MD documents.',
                  },
                ]}
              />
            }
          />
          <Route
            path="/privacy"
            element={
              <StaticInfoPage
                title="Privacy Policy"
                subtitle="How CK Library handles your data."
                sections={[
                  {
                    heading: 'Data Ownership & Security',
                    body: 'User shelves, bookmarks, notes, and reading progress are protected by Supabase Row Level Security (RLS). Private API credentials are stored exclusively server-side and never exposed to browsers.',
                  },
                ]}
              />
            }
          />
          <Route
            path="/terms"
            element={
              <StaticInfoPage
                title="Terms of Service"
                subtitle="Responsible use of the global digital library."
                sections={[
                  {
                    heading: 'Intellectual Property',
                    body: 'Catalogue metadata is attributed to its respective providers. Full-text reading and downloads are only offered where confirmed as public domain, open access, or user-owned uploads.',
                  },
                ]}
              />
            }
          />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>
      {!isReader && <Footer />}
      <MiniAudioPlayer />
    </div>
  );
};

export function App() {
  return (
    <AuthProvider>
      <LibraryProvider>
        <HashRouter>
          <AppShell />
        </HashRouter>
      </LibraryProvider>
    </AuthProvider>
  );
}

export default App;
