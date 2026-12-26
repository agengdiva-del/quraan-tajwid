import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, List, Moon, Sun } from 'lucide-react';
import { AudioPlayer } from './components/AudioPlayer';
import { BookmarkDrawer } from './components/BookmarkDrawer';
import { MushafView } from './components/MushafView';
import { NavigationDrawer } from './components/NavigationDrawer';
import { SearchModal } from './components/SearchModal';
import { SettingsDrawer } from './components/SettingsDrawer';
import { TajweedLegend } from './components/TajweedLegend';
import { TopBar } from './components/TopBar';
import { TranslationPanel } from './components/TranslationPanel';
import { OfflineNotice } from './components/PWAWidgets';
import { DEFAULT_SETTINGS, TOTAL_PAGES } from './data/constants';
import {
  buildAudioUrl,
  clearPageCache,
  fetchChapters,
  fetchPage,
  getCachedPageCount,
  getPageFromCacheSync,
  prefetchAdjacentPages,
} from './services/quranApi';
import type {
  Bookmark,
  Chapter,
  LastRead,
  NavTab,
  ReaderSettings,
  RepeatMode,
  TajweedCategory,
  Verse,
} from './types/quran';

const SETTINGS_KEY = 'elarjawy_settings_v1';
const BOOKMARKS_KEY = 'elarjawy_bookmarks_v1';
const LAST_READ_KEY = 'elarjawy_last_read_v1';

function loadSettings(): ReaderSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<ReaderSettings>) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function loadBookmarks(): Bookmark[] {
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Bookmark[]) : [];
  } catch {
    return [];
  }
}

function loadLastRead(): LastRead | null {
  try {
    const raw = localStorage.getItem(LAST_READ_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as LastRead;
  } catch {
    return null;
  }
}

export default function App() {
  const [settings, setSettings] = useState<ReaderSettings>(loadSettings);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(loadBookmarks);
  const [lastRead, setLastRead] = useState<LastRead | null>(loadLastRead);
  const [chapters, setChapters] = useState<Chapter[]>([]);

  const initialPage = lastRead?.pageNumber ?? 1;
  const [pageNumber, setPageNumber] = useState<number>(initialPage);
  const [verses, setVerses] = useState<Verse[]>(() => getPageFromCacheSync(initialPage) ?? []);
  const [loadingPage, setLoadingPage] = useState<boolean>(
    () => !getPageFromCacheSync(initialPage)
  );
  const [pageError, setPageError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const [selectedVerseKey, setSelectedVerseKey] = useState<string | null>(null);
  const [pendingScrollKey, setPendingScrollKey] = useState<string | null>(null);
  const [activeRule, setActiveRule] = useState<Exclude<TajweedCategory, 'silent'> | null>(null);
  const [copiedVerseKey, setCopiedVerseKey] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Drawers & modals
  const [navOpen, setNavOpen] = useState(false);
  const [navTab, setNavTab] = useState<NavTab>('surah');
  const [searchOpen, setSearchOpen] = useState(false);
  const [bookmarksOpen, setBookmarksOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [cachedPageCount, setCachedPageCount] = useState<number>(() => getCachedPageCount());

  // Audio engine state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const prefetchAudioRef = useRef<HTMLAudioElement | null>(null);
  const autoPlayFirstOnLoadRef = useRef(false);
  const [playingVerseKey, setPlayingVerseKey] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('off');

  // Swipe gesture tracking
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Sync dark mode class on <html> and persist settings
  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.theme === 'dark');
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
    } catch {
      // Ignore
    }
  }, [bookmarks]);

  const updateSettings = useCallback((patch: Partial<ReaderSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  // Load 114 chapters once (cached in localStorage)
  useEffect(() => {
    let active = true;
    fetchChapters()
      .then((list) => {
        if (active) setChapters(list);
      })
      .catch(() => {
        // Chapters list retries lazily when opening nav if needed
      });
    return () => {
      active = false;
    };
  }, []);

  const chaptersMap = useMemo(() => {
    const map = new Map<number, Chapter>();
    for (const ch of chapters) map.set(ch.id, ch);
    return map;
  }, [chapters]);

  const bookmarkedKeys = useMemo(
    () => new Set(bookmarks.map((b) => b.verseKey)),
    [bookmarks]
  );

  // Play a specific verse key
  const startPlayingVerse = useCallback(
    (verseKey: string, reciterOverride?: string) => {
      const audio = audioRef.current;
      if (!audio) return;
      const url = buildAudioUrl(verseKey, reciterOverride ?? settings.reciterId);
      setPlayingVerseKey(verseKey);
      setSelectedVerseKey(verseKey);
      setIsBuffering(true);
      setCurrentTime(0);
      setDuration(0);
      audio.src = url;
      audio.playbackRate = settings.playbackRate;
      audio.muted = isMuted;
      audio.play().catch(() => {
        setIsBuffering(false);
        setIsPlaying(false);
      });
    },
    [settings.reciterId, settings.playbackRate, isMuted]
  );

  const stopAudio = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setIsPlaying(false);
    setIsBuffering(false);
    setCurrentTime(0);
  }, []);

  // Load current page verses
  useEffect(() => {
    let cancelled = false;
    const cached = getPageFromCacheSync(pageNumber);
    if (cached) {
      setVerses(cached);
      setLoadingPage(false);
      setPageError(null);
      prefetchAdjacentPages(pageNumber);
      if (autoPlayFirstOnLoadRef.current && cached.length > 0) {
        autoPlayFirstOnLoadRef.current = false;
        startPlayingVerse(cached[0].verse_key);
      }
      return;
    }

    setLoadingPage(true);
    setPageError(null);

    fetchPage(pageNumber)
      .then((data) => {
        if (cancelled) return;
        setVerses(data);
        setLoadingPage(false);
        setCachedPageCount(getCachedPageCount());
        prefetchAdjacentPages(pageNumber);
        if (autoPlayFirstOnLoadRef.current && data.length > 0) {
          autoPlayFirstOnLoadRef.current = false;
          startPlayingVerse(data[0].verse_key);
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadingPage(false);
        setPageError((err as Error).message || 'Periksa koneksi internet Anda.');
        autoPlayFirstOnLoadRef.current = false;
      });

    return () => {
      cancelled = true;
    };
  }, [pageNumber, reloadNonce, startPlayingVerse]);

  // Save last read when page verses load or active ayah changes
  useEffect(() => {
    if (verses.length === 0) return;
    const focus =
      verses.find((v) => v.verse_key === (playingVerseKey ?? selectedVerseKey)) ?? verses[0];
    const ch = chaptersMap.get(focus.chapter_id);
    const next: LastRead = {
      pageNumber,
      chapterId: focus.chapter_id,
      chapterName: ch?.name_simple ?? `Surah ${focus.chapter_id}`,
      verseKey: focus.verse_key,
      verseNumber: focus.verse_number,
      juzNumber: focus.juz_number,
      updatedAt: Date.now(),
    };
    setLastRead(next);
    try {
      localStorage.setItem(LAST_READ_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  }, [verses, pageNumber, chaptersMap, playingVerseKey, selectedVerseKey]);

  // Scroll to target verse when navigating from search/bookmarks/surah list
  useEffect(() => {
    if (!pendingScrollKey || loadingPage || verses.length === 0) return;
    const safeId = pendingScrollKey.replace(':', '-');
    const el = document.getElementById(`mushaf-${safeId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    const transEl = document.getElementById(`trans-${safeId}`);
    if (transEl) {
      transEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    setPendingScrollKey(null);
  }, [pendingScrollKey, loadingPage, verses]);

  // Sync audio playbackRate & mute
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = settings.playbackRate;
      audioRef.current.muted = isMuted;
    }
  }, [settings.playbackRate, isMuted]);

  // Prefetch next ayah MP3 while playing for gapless transition
  useEffect(() => {
    if (!playingVerseKey || verses.length === 0) return;
    const idx = verses.findIndex((v) => v.verse_key === playingVerseKey);
    const next = idx >= 0 ? verses[idx + 1] : undefined;
    if (next && prefetchAudioRef.current) {
      prefetchAudioRef.current.src = buildAudioUrl(next.verse_key, settings.reciterId);
      prefetchAudioRef.current.preload = 'auto';
    }
  }, [playingVerseKey, verses, settings.reciterId]);

  // Initialize hidden audio elements once
  const versesRef = useRef<Verse[]>(verses);
  versesRef.current = verses;
  const repeatRef = useRef<RepeatMode>(repeatMode);
  repeatRef.current = repeatMode;
  const autoNextRef = useRef<boolean>(settings.autoNextPage);
  autoNextRef.current = settings.autoNextPage;
  const pageRef = useRef<number>(pageNumber);
  pageRef.current = pageNumber;
  const playingKeyRef = useRef<string | null>(playingVerseKey);
  playingKeyRef.current = playingVerseKey;
  const startPlayingRef = useRef(startPlayingVerse);
  startPlayingRef.current = startPlayingVerse;

  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'auto';
    audioRef.current = audio;
    prefetchAudioRef.current = new Audio();

    const onPlay = () => {
      setIsPlaying(true);
      setIsBuffering(false);
    };
    const onPause = () => {
      setIsPlaying(false);
    };
    const onWaiting = () => setIsBuffering(true);
    const onCanPlay = () => setIsBuffering(false);
    const onTimeUpdate = () => setCurrentTime(audio.currentTime || 0);
    const onLoadedMetadata = () => setDuration(audio.duration || 0);
    const onError = () => {
      setIsBuffering(false);
      setIsPlaying(false);
      showToast('Gagal memutar audio ayat ini. Periksa koneksi internet.');
    };
    const onEnded = () => {
      const currentKey = playingKeyRef.current;
      const list = versesRef.current;
      const mode = repeatRef.current;
      if (mode === 'ayah' && currentKey) {
        audio.currentTime = 0;
        audio.play().catch(() => {});
        return;
      }
      const idx = list.findIndex((v) => v.verse_key === currentKey);
      if (idx >= 0 && idx + 1 < list.length) {
        const nextVerse = list[idx + 1];
        startPlayingRef.current(nextVerse.verse_key);
        const transEl = document.getElementById(
          `trans-${nextVerse.verse_key.replace(':', '-')}`
        );
        transEl?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } else if (mode === 'page' && list.length > 0) {
        startPlayingRef.current(list[0].verse_key);
      } else if (autoNextRef.current && pageRef.current < TOTAL_PAGES) {
        autoPlayFirstOnLoadRef.current = true;
        setPageNumber((p) => Math.min(TOTAL_PAGES, p + 1));
        setSelectedVerseKey(null);
      } else {
        setIsPlaying(false);
        setCurrentTime(0);
      }
    };

    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('canplay', onCanPlay);
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('error', onError);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.pause();
      audio.src = '';
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('canplay', onCanPlay);
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('error', onError);
      audio.removeEventListener('ended', onEnded);
    };
  }, [showToast]);

  const navigateToPage = useCallback(
    (targetPage: number, targetVerseKey?: string) => {
      const clamped = Math.max(1, Math.min(TOTAL_PAGES, targetPage));
      autoPlayFirstOnLoadRef.current = false;
      if (clamped !== pageNumber) {
        stopAudio();
        setPlayingVerseKey(null);
        setPageNumber(clamped);
        setSelectedVerseKey(targetVerseKey ?? null);
        if (!targetVerseKey) {
          const mushafEl = document.getElementById('mushaf-scroll');
          if (mushafEl) mushafEl.scrollTop = 0;
          const transEl = document.getElementById('translation-scroll');
          if (transEl) transEl.scrollTop = 0;
        }
      } else if (targetVerseKey) {
        setSelectedVerseKey(targetVerseKey);
      }
      if (targetVerseKey) {
        setPendingScrollKey(targetVerseKey);
      }
    },
    [pageNumber, stopAudio]
  );

  const handleTogglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || verses.length === 0) return;
    if (isPlaying) {
      audio.pause();
      return;
    }
    const targetKey =
      (playingVerseKey && verses.some((v) => v.verse_key === playingVerseKey)
        ? playingVerseKey
        : null) ??
      (selectedVerseKey && verses.some((v) => v.verse_key === selectedVerseKey)
        ? selectedVerseKey
        : null) ??
      verses[0].verse_key;

    if (playingVerseKey === targetKey && audio.src) {
      audio.play().catch(() => {});
    } else {
      startPlayingVerse(targetKey);
    }
  }, [isPlaying, playingVerseKey, selectedVerseKey, verses, startPlayingVerse]);

  const handlePlayVerse = useCallback(
    (verse: Verse) => {
      const audio = audioRef.current;
      if (playingVerseKey === verse.verse_key && isPlaying) {
        audio?.pause();
        return;
      }
      if (playingVerseKey === verse.verse_key && audio?.src) {
        audio.play().catch(() => {});
        return;
      }
      startPlayingVerse(verse.verse_key);
    },
    [playingVerseKey, isPlaying, startPlayingVerse]
  );

  const handlePrevAyah = useCallback(() => {
    if (verses.length === 0) return;
    const idx = verses.findIndex((v) => v.verse_key === (playingVerseKey ?? selectedVerseKey));
    if (idx > 0) {
      startPlayingVerse(verses[idx - 1].verse_key);
    } else if (pageNumber > 1) {
      navigateToPage(pageNumber - 1);
    }
  }, [verses, playingVerseKey, selectedVerseKey, startPlayingVerse, pageNumber, navigateToPage]);

  const handleNextAyah = useCallback(() => {
    if (verses.length === 0) return;
    const idx = verses.findIndex((v) => v.verse_key === (playingVerseKey ?? selectedVerseKey));
    if (idx >= 0 && idx + 1 < verses.length) {
      startPlayingVerse(verses[idx + 1].verse_key);
    } else if (pageNumber < TOTAL_PAGES) {
      autoPlayFirstOnLoadRef.current = isPlaying;
      setPageNumber(pageNumber + 1);
      setSelectedVerseKey(null);
    }
  }, [verses, playingVerseKey, selectedVerseKey, startPlayingVerse, pageNumber, isPlaying]);

  const handleSeek = useCallback((time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  }, []);

  const handleCycleRepeat = useCallback(() => {
    setRepeatMode((prev) => {
      const next: RepeatMode = prev === 'off' ? 'ayah' : prev === 'ayah' ? 'page' : 'off';
      showToast(
        next === 'ayah'
          ? 'Mode ulangi: 1 ayat'
          : next === 'page'
            ? 'Mode ulangi: 1 halaman'
            : 'Mode ulangi dimatikan'
      );
      return next;
    });
  }, [showToast]);

  const handleChangeReciter = useCallback(
    (reciterId: string) => {
      updateSettings({ reciterId });
      if (playingVerseKey && isPlaying) {
        startPlayingVerse(playingVerseKey, reciterId);
      }
    },
    [updateSettings, playingVerseKey, isPlaying, startPlayingVerse]
  );

  const handleToggleBookmark = useCallback(
    (verse: Verse) => {
      setBookmarks((prev) => {
        const exists = prev.some((b) => b.verseKey === verse.verse_key);
        if (exists) {
          showToast(`Penanda ${verse.verse_key} dihapus`);
          return prev.filter((b) => b.verseKey !== verse.verse_key);
        }
        const ch = chaptersMap.get(verse.chapter_id);
        const item: Bookmark = {
          verseKey: verse.verse_key,
          chapterId: verse.chapter_id,
          chapterName: ch?.name_simple ?? `Surah ${verse.chapter_id}`,
          verseNumber: verse.verse_number,
          pageNumber: verse.page_number,
          arabicSnippet: verse.text_uthmani.slice(0, 120),
          translationSnippet: verse.translation.slice(0, 160),
          savedAt: Date.now(),
        };
        showToast(`Ayat ${item.chapterName} ${verse.verse_number} ditandai`);
        return [item, ...prev];
      });
    },
    [chaptersMap, showToast]
  );

  const handleCopyVerse = useCallback(
    async (verse: Verse) => {
      const ch = chaptersMap.get(verse.chapter_id);
      const refLabel = `${ch?.name_simple ?? `Surah ${verse.chapter_id}`} ${verse.verse_key}`;
      const payload = `${verse.text_uthmani}\n\n"${verse.translation}"\n(QS. ${refLabel})`;
      try {
        await navigator.clipboard.writeText(payload);
        setCopiedVerseKey(verse.verse_key);
        showToast(`QS. ${refLabel} disalin`);
        window.setTimeout(() => {
          setCopiedVerseKey((cur) => (cur === verse.verse_key ? null : cur));
        }, 1600);
      } catch {
        showToast('Gagal menyalin teks ke clipboard');
      }
    },
    [chaptersMap, showToast]
  );

  const handleSelectVerse = useCallback((verse: Verse | null) => {
    setSelectedVerseKey(verse?.verse_key ?? null);
    if (verse) {
      const transEl = document.getElementById(`trans-${verse.verse_key.replace(':', '-')}`);
      transEl?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if (e.key === 'Escape') {
        setSearchOpen(false);
        setNavOpen(false);
        setBookmarksOpen(false);
        setSettingsOpen(false);
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
        return;
      }

      if (inInput || searchOpen || navOpen || bookmarksOpen || settingsOpen) return;

      if (e.key === '/') {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === 'ArrowLeft' && pageNumber < TOTAL_PAGES) {
        navigateToPage(pageNumber + 1);
      } else if (e.key === 'ArrowRight' && pageNumber > 1) {
        navigateToPage(pageNumber - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pageNumber, navigateToPage, searchOpen, navOpen, bookmarksOpen, settingsOpen]);

  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (dx > 0 && pageNumber < TOTAL_PAGES) {
        navigateToPage(pageNumber + 1);
      } else if (dx < 0 && pageNumber > 1) {
        navigateToPage(pageNumber - 1);
      }
    }
  };

  // Derive audio player labels
  const activeAudioVerse =
    verses.find((v) => v.verse_key === playingVerseKey) ??
    verses.find((v) => v.verse_key === selectedVerseKey) ??
    null;
  const firstVerse = verses[0];
  const lastVerse = verses[verses.length - 1];
  const currentChapterId = (activeAudioVerse ?? firstVerse)?.chapter_id ?? 1;
  const currentJuz = firstVerse?.juz_number ?? 1;
  const playerChapter = chaptersMap.get(currentChapterId);
  const playerSurahLabel = playerChapter?.name_simple ?? `Surah ${currentChapterId}`;
  const playerAyahLabel = activeAudioVerse
    ? `Ayat ${activeAudioVerse.verse_number}`
    : firstVerse && lastVerse
      ? firstVerse.chapter_id === lastVerse.chapter_id
        ? `Ayat ${firstVerse.verse_number} – ${lastVerse.verse_number}`
        : `${firstVerse.verse_key} – ${lastVerse.verse_key}`
      : `Halaman ${pageNumber}`;

  const openNavAt = (tab: NavTab) => {
    setNavTab(tab);
    setNavOpen(true);
    if (chapters.length === 0) {
      fetchChapters()
        .then(setChapters)
        .catch(() => {});
    }
  };

  const showTwoColumnDesktop =
    settings.viewMode === 'mushaf' && settings.showSideTranslation;

  return (
    <div className="h-dvh overflow-hidden flex flex-col bg-[#F6EED9] dark:bg-[#0F0C15] text-[#18141E] dark:text-[#F3EEE3]">
      <TopBar
        isDark={settings.theme === 'dark'}
        viewMode={settings.viewMode}
        showSideTranslation={settings.showSideTranslation}
        bookmarkCount={bookmarks.length}
        onChangeViewMode={(mode) => updateSettings({ viewMode: mode })}
        onToggleSideTranslation={() =>
          updateSettings({ showSideTranslation: !settings.showSideTranslation })
        }
        onOpenNav={() => openNavAt('surah')}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenBookmarks={() => setBookmarksOpen(true)}
        onOpenSettings={() => {
          setCachedPageCount(getCachedPageCount());
          setSettingsOpen(true);
        }}
        onToggleTheme={() =>
          updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
        }
      />
      <OfflineNotice />

      <main
        className="flex-1 min-h-0 flex flex-col w-full max-w-[1280px] mx-auto px-2.5 sm:px-5 py-1.5 sm:py-2 overflow-hidden"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Compact mobile-only switcher (desktop switcher lives in TopBar) */}
        <div className="flex md:hidden items-center justify-between gap-2 mb-1.5 shrink-0">
          <div className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-[#EAE0C5] dark:bg-[#1B1726] border border-[#DCCBA6] dark:border-[#2C253B]">
            <button
              type="button"
              onClick={() => updateSettings({ viewMode: 'mushaf' })}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                settings.viewMode === 'mushaf'
                  ? 'bg-[#431060] text-white dark:bg-[#D6AE4B] dark:text-[#17141E]'
                  : 'text-[#4A3E31] dark:text-[#C5BCAE]'
              }`}
            >
              <BookOpen className="w-3 h-3" />
              <span>Mushaf</span>
            </button>
            <button
              type="button"
              onClick={() => updateSettings({ viewMode: 'per-ayat' })}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                settings.viewMode === 'per-ayat'
                  ? 'bg-[#431060] text-white dark:bg-[#D6AE4B] dark:text-[#17141E]'
                  : 'text-[#4A3E31] dark:text-[#C5BCAE]'
              }`}
            >
              <List className="w-3 h-3" />
              <span>Per Ayat</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
            }
            aria-label={
              settings.theme === 'dark' ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'
            }
            className="sm:hidden inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#D9C49D] dark:border-[#2E273E] bg-[#FBF4E3] dark:bg-[#1B1726] text-[11px] font-semibold text-[#3C3124] dark:text-[#DFD7C8] cursor-pointer whitespace-nowrap"
          >
            {settings.theme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5 text-[#E6C15A]" />
                <span>Terang</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-[#431060]" />
                <span>Gelap</span>
              </>
            )}
          </button>
        </div>

        {/* Single-screen reading spread: Translation (left) & Mushaf Arabic (right) */}
        <div
          className={
            showTwoColumnDesktop
              ? 'flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 grid-rows-[minmax(0,1fr)] gap-3 lg:gap-5 xl:gap-6'
              : 'flex-1 min-h-0 flex flex-col max-w-[740px] mx-auto w-full'
          }
        >
          {showTwoColumnDesktop && (
            <div className="hidden lg:flex lg:col-span-5 min-h-0 flex-col">
              <TranslationPanel
                pageNumber={pageNumber}
                verses={verses}
                chaptersMap={chaptersMap}
                loading={loadingPage}
                translationFontSize={settings.translationFontSize}
                selectedVerseKey={selectedVerseKey}
                playingVerseKey={playingVerseKey}
                isPlaying={isPlaying}
                bookmarkedKeys={bookmarkedKeys}
                copiedVerseKey={copiedVerseKey}
                onSelectVerse={(verse) => {
                  setSelectedVerseKey(verse.verse_key);
                  const el = document.getElementById(
                    `mushaf-${verse.verse_key.replace(':', '-')}`
                  );
                  el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }}
                onPlayVerse={handlePlayVerse}
                onToggleBookmark={handleToggleBookmark}
                onCopyVerse={handleCopyVerse}
              />
            </div>
          )}

          <div
            className={`min-h-0 flex flex-col ${
              showTwoColumnDesktop ? 'lg:col-span-7' : 'flex-1'
            }`}
          >
            <MushafView
              pageNumber={pageNumber}
              verses={verses}
              chaptersMap={chaptersMap}
              loading={loadingPage}
              error={pageError}
              viewMode={settings.viewMode}
              showTajweed={settings.showTajweed}
              showSideTranslation={settings.showSideTranslation}
              activeRule={activeRule}
              arabicFontSize={settings.arabicFontSize}
              translationFontSize={settings.translationFontSize}
              selectedVerseKey={selectedVerseKey}
              playingVerseKey={playingVerseKey}
              isPlaying={isPlaying}
              bookmarkedKeys={bookmarkedKeys}
              copiedVerseKey={copiedVerseKey}
              onRetry={() => setReloadNonce((n) => n + 1)}
              onPrevPage={() => navigateToPage(pageNumber - 1)}
              onNextPage={() => navigateToPage(pageNumber + 1)}
              onOpenJuz={() => openNavAt('juz')}
              onOpenSurah={() => openNavAt('surah')}
              onOpenPage={() => openNavAt('halaman')}
              onSelectVerse={handleSelectVerse}
              onPlayVerse={handlePlayVerse}
              onToggleBookmark={handleToggleBookmark}
              onCopyVerse={handleCopyVerse}
            />

            <TajweedLegend
              showTajweed={settings.showTajweed}
              activeRule={activeRule}
              onSelectRule={setActiveRule}
              onEnableTajweed={() => updateSettings({ showTajweed: true })}
            />
          </div>
        </div>
      </main>

      <AudioPlayer
        surahLabel={playerSurahLabel}
        ayahLabel={playerAyahLabel}
        reciterId={settings.reciterId}
        isPlaying={isPlaying}
        isBuffering={isBuffering}
        isMuted={isMuted}
        currentTime={currentTime}
        duration={duration}
        repeatMode={repeatMode}
        playbackRate={settings.playbackRate}
        autoNextPage={settings.autoNextPage}
        disabled={loadingPage || verses.length === 0}
        onTogglePlay={handleTogglePlay}
        onPrevAyah={handlePrevAyah}
        onNextAyah={handleNextAyah}
        onSeek={handleSeek}
        onToggleMute={() => setIsMuted((m) => !m)}
        onCycleRepeat={handleCycleRepeat}
        onChangeReciter={handleChangeReciter}
        onChangeRate={(rate) => updateSettings({ playbackRate: rate })}
        onToggleAutoNextPage={() =>
          updateSettings({ autoNextPage: !settings.autoNextPage })
        }
      />

      <NavigationDrawer
        open={navOpen}
        activeTab={navTab}
        chapters={chapters}
        currentPage={pageNumber}
        currentChapterId={currentChapterId}
        currentJuz={currentJuz}
        onChangeTab={setNavTab}
        onSelectPage={navigateToPage}
        onClose={() => setNavOpen(false)}
      />

      <SearchModal
        open={searchOpen}
        chapters={chapters}
        chaptersMap={chaptersMap}
        onJumpToPage={navigateToPage}
        onClose={() => setSearchOpen(false)}
      />

      <BookmarkDrawer
        open={bookmarksOpen}
        lastRead={lastRead}
        bookmarks={bookmarks}
        onJumpToPage={navigateToPage}
        onRemoveBookmark={(key) => {
          setBookmarks((prev) => prev.filter((b) => b.verseKey !== key));
          showToast('Penanda dihapus');
        }}
        onClose={() => setBookmarksOpen(false)}
      />

      <SettingsDrawer
        open={settingsOpen}
        settings={settings}
        cachedPageCount={cachedPageCount}
        onUpdate={(patch) => {
          if (patch.reciterId && patch.reciterId !== settings.reciterId) {
            handleChangeReciter(patch.reciterId);
            const rest = { ...patch };
            delete rest.reciterId;
            if (Object.keys(rest).length > 0) updateSettings(rest);
          } else {
            updateSettings(patch);
          }
        }}
        onClearCache={() => {
          clearPageCache();
          setCachedPageCount(0);
          showToast('Cache halaman dibersihkan');
        }}
        onClose={() => setSettingsOpen(false)}
      />

      {/* Non-intrusive toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-[58px] sm:bottom-[62px] left-1/2 -translate-x-1/2 z-40 px-3.5 py-1.5 rounded-lg bg-[#1D1628] dark:bg-[#F5EEDB] text-white dark:text-[#17141E] text-xs font-semibold shadow-lg whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
