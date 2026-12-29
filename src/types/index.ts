export type ProviderId =
  | 'openlibrary'
  | 'googlebooks'
  | 'internetarchive'
  | 'gutenberg'
  | 'standardebooks'
  | 'librivox'
  | 'ck_curated';

export type AvailabilityType =
  | 'full_text'
  | 'preview'
  | 'borrow'
  | 'audiobook_free'
  | 'external'
  | 'metadata_only';

export type LibraryShelf = 'want_to_read' | 'currently_reading' | 'completed' | 'favorite';

export type UserRole = 'guest' | 'user' | 'moderator' | 'admin' | 'super_admin';

export interface BookEdition {
  id: string;
  workId: string;
  title: string;
  isbn10?: string;
  isbn13?: string;
  publisher?: string;
  publicationDate?: string;
  publicationYear?: number;
  language: string;
  format: 'EPUB' | 'PDF' | 'TXT' | 'Hardcover' | 'Paperback' | 'Audiobook' | 'Digital';
  pageCount?: number;
  editionNumber?: string;
  availability: AvailabilityType;
  readUrl?: string;
  sourceProvider: ProviderId;
}

export interface BookRecord {
  id: string;
  workId: string;
  title: string;
  subtitle?: string;
  authors: string[];
  authorIds?: string[];
  authorBio?: string;
  isbn10?: string;
  isbn13?: string;
  publisher?: string;
  publicationDate?: string;
  publicationYear?: number;
  edition?: string;
  editionCount?: number;
  language: string;
  subjects: string[];
  genres: string[];
  description: string;
  coverUrl?: string;
  backdropUrl?: string;
  pageCount?: number;
  series?: string;
  rating?: number;
  ratingsCount?: number;
  identifiers?: Record<string, string>;
  sourceProvider: ProviderId;
  externalUrl?: string;
  readUrl?: string;
  downloadUrl?: string;
  audioUrl?: string;
  ebookAvailable: boolean;
  audiobookAvailable: boolean;
  availability: AvailabilityType;
  editions?: BookEdition[];
  audioDuration?: string;
  narrator?: string;
  audioChapters?: AudioChapter[];
  isFeatured?: boolean;
  isTrending?: boolean;
  isEditorsPick?: boolean;
  isNewRelease?: boolean;
  indexedAt?: string;
}

export interface AudioChapter {
  id: string;
  title: string;
  duration: string;
  durationSeconds: number;
  audioUrl?: string;
}

export interface AuthorProfile {
  id: string;
  name: string;
  bio: string;
  portraitUrl?: string;
  birthDate?: string;
  deathDate?: string;
  topSubjects: string[];
  workCount: number;
  relatedAuthors: string[];
  sourceProvider: ProviderId;
}

export interface SubjectCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  parentSlug?: string;
  bookCount: number;
  accentColor?: string;
}

export interface BookmarkItem {
  id: string;
  bookId: string;
  bookTitle: string;
  location: string;
  label: string;
  createdAt: string;
}

export interface NoteItem {
  id: string;
  bookId: string;
  bookTitle: string;
  highlight?: string;
  content: string;
  location?: string;
  createdAt: string;
}

export interface LibraryEntry {
  book: BookRecord;
  shelf: LibraryShelf;
  progress: number; // 0-100
  currentPage?: number;
  lastReadAt: string;
  addedAt: string;
}

export interface ReadingList {
  id: string;
  name: string;
  description: string;
  bookIds: string[];
  createdAt: string;
}

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  role: UserRole;
  createdAt: string;
  isSuspended?: boolean;
  readingGoal: number;
  readingStreak: number;
}

export interface ApiProviderConfig {
  id: ProviderId;
  name: string;
  baseUrl: string;
  enabled: boolean;
  priority: number;
  rateLimitPerMin: number;
  cacheDurationMin: number;
  authMethod: 'none' | 'api_key' | 'oauth2';
  maskedKey?: string;
  status: 'healthy' | 'degraded' | 'offline';
  lastCheckedAt: string;
  totalRequests: number;
  errorCount: number;
  avgLatencyMs: number;
  refreshSchedule: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  actorRole: UserRole;
  action: string;
  target: string;
  details: string;
  severity: 'info' | 'warning' | 'critical';
}

export interface SearchFilters {
  query: string;
  subject?: string;
  language?: string;
  format?: string;
  availability?: string;
  author?: string;
  publisher?: string;
  sortBy: 'relevance' | 'newest' | 'oldest' | 'popularity';
  provider?: ProviderId | 'all';
}
