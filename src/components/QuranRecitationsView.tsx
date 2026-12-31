import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Download,
  FolderUp,
  Pause,
  Play,
  RefreshCw,
  Search,
  SkipBack,
  SkipForward,
  Trash2,
  Volume2,
} from 'lucide-react';
import {
  buildSurahAudioUrl,
  deleteOfflineAudio,
  getOfflineAudio,
  listOfflineAudioKeys,
  RECITERS,
  RECITERS_CACHE_KEY,
  saveOfflineAudio,
  SURAHS,
  type ReciterId,
  type ReciterServerInfo,
} from '../data/quran';

interface Mp3QuranMoshaf {
  name?: string;
  server?: string;
  surah_list?: string;
  surah_total?: number;
}

interface Mp3QuranReciter {
  name?: string;
  moshaf?: Mp3QuranMoshaf[];
}

function formatClock(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const total = Math.floor(sec);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function QuranRecitationsView() {
  const [reciterId, setReciterId] = useState<ReciterId>('minshawi');
  const [servers, setServers] = useState<Partial<Record<ReciterId, ReciterServerInfo>>>(() => {
    try {
      const raw = localStorage.getItem(RECITERS_CACHE_KEY);
      return raw ? (JSON.parse(raw) as Partial<Record<ReciterId, ReciterServerInfo>>) : {};
    } catch {
      return {};
    }
  });
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const [offlineKeys, setOfflineKeys] = useState<Set<string>>(new Set());
  const [downloadingKey, setDownloadingKey] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [filterMode, setFilterMode] = useState<'all' | 'offline'>('all');
  const [search, setSearch] = useState('');

  // Player state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const [activeSurah, setActiveSurah] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackSource, setPlaybackSource] = useState<'offline' | 'online' | null>(null);

  const activeReciter = RECITERS.find((r) => r.id === reciterId) ?? RECITERS[0];
  const activeServer = servers[reciterId];

  const showTempNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => {
      setNotice((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  // Load IndexedDB keys on mount
  useEffect(() => {
    void listOfflineAudioKeys().then((keys) => setOfflineKeys(new Set(keys)));
  }, []);

  // Cleanup active blob URL on unmount
  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  const syncReciterServers = useCallback(async () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setSyncError('أنت حاليًا بدون إنترنت — يتم تشغيل السور المحفوظة أوفلاين.');
      return;
    }
    setSyncing(true);
    setSyncError(null);
    try {
      const resp = await fetch('https://www.mp3quran.net/api/v3/reciters?language=ar');
      if (!resp.ok) throw new Error('تعذر الاتصال بخادم التلاوات.');
      const data = (await resp.json()) as { reciters?: Mp3QuranReciter[] };
      const list = data.reciters ?? [];
      const found: Partial<Record<ReciterId, ReciterServerInfo>> = {};

      for (const meta of RECITERS) {
        const matched = list.find((item) => {
          const nm = (item.name ?? '').trim();
          return meta.matchKeywords.some((kw) => nm.includes(kw));
        });
        if (!matched || !matched.moshaf || matched.moshaf.length === 0) continue;

        // Prefer Murattal / highest surah count moshaf
        const sortedMoshaf = [...matched.moshaf].sort((a, b) => {
          const aMurattal = (a.name ?? '').includes('مرتل') ? 1 : 0;
          const bMurattal = (b.name ?? '').includes('مرتل') ? 1 : 0;
          if (aMurattal !== bMurattal) return bMurattal - aMurattal;
          return (b.surah_total ?? 0) - (a.surah_total ?? 0);
        });
        const best = sortedMoshaf[0];
        if (!best.server) continue;

        const surahNums = (best.surah_list ?? '')
          .split(',')
          .map((s) => Number(s.trim()))
          .filter((n) => Number.isFinite(n) && n >= 1 && n <= 114);

        found[meta.id] = {
          serverUrl: best.server,
          moshafName: best.name ?? meta.styleNote,
          availableSurahs: surahNums.length > 0 ? surahNums : SURAHS.map((s) => s.number),
        };
      }

      setServers(found);
      try {
        localStorage.setItem(RECITERS_CACHE_KEY, JSON.stringify(found));
      } catch {
        // Ignore storage error
      }
      showTempNotice('تم تحديث فهرس التلاوات بنجاح.');
    } catch {
      setSyncError('تعذر تحديث الفهرس الآن — يمكنك استيراد ملفات MP3 من جهازك أو إعادة المحاولة.');
    } finally {
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    if (Object.keys(servers).length === 0 && navigator.onLine) {
      void syncReciterServers();
    }
  }, [servers, syncReciterServers]);

  const playSurah = useCallback(
    async (surahNum: number, targetReciter: ReciterId = reciterId) => {
      const audio = audioRef.current;
      if (!audio) return;

      const key = `${targetReciter}:${surahNum}`;
      setActiveSurah(surahNum);
      setCurrentTime(0);
      setDuration(0);

      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }

      // 1. Always prefer offline IndexedDB blob first
      const cachedBlob = await getOfflineAudio(key);
      if (cachedBlob) {
        const blobUrl = URL.createObjectURL(cachedBlob);
        objectUrlRef.current = blobUrl;
        audio.src = blobUrl;
        setPlaybackSource('offline');
        try {
          await audio.play();
          setIsPlaying(true);
        } catch {
          setIsPlaying(false);
        }
        return;
      }

      // 2. Fallback to streaming from MP3Quran server when online
      const serverInfo = servers[targetReciter];
      if (!serverInfo || !navigator.onLine) {
        setPlaybackSource(null);
        setIsPlaying(false);
        showTempNotice('هذه السورة غير محفوظة أوفلاين. اتصل بالإنترنت لحفظها أو استورد ملف MP3.');
        return;
      }

      const url = buildSurahAudioUrl(serverInfo.serverUrl, surahNum);
      audio.src = url;
      setPlaybackSource('online');
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
        showTempNotice('تعذر تشغيل السورة مباشرة الآن.');
      }
    },
    [reciterId, servers]
  );

  const togglePlayPause = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.src) {
      await playSurah(activeSurah);
      return;
    }
    if (audio.paused) {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  const handleSaveOffline = async (surahNum: number) => {
    const serverInfo = servers[reciterId];
    if (!serverInfo) {
      showTempNotice('اضغط «تحديث الفهرس» أولًا أثناء توفر الإنترنت.');
      return;
    }
    const key = `${reciterId}:${surahNum}`;
    setDownloadingKey(key);
    try {
      const url = buildSurahAudioUrl(serverInfo.serverUrl, surahNum);
      const resp = await fetch(url);
      if (!resp.ok) throw new Error('failed');
      const blob = await resp.blob();
      await saveOfflineAudio(key, blob);
      setOfflineKeys((prev) => new Set(prev).add(key));
      showTempNotice(`تم حفظ سورة ${SURAHS[surahNum - 1]?.name} للتشغيل أوفلاين.`);
    } catch {
      showTempNotice(
        'المتصفح منع الحفظ المباشر من الخادم. يمكنك تحميل الملف واستيراده بزر «استيراد MP3 من جهازك».'
      );
    } finally {
      setDownloadingKey(null);
    }
  };

  const handleDeleteOffline = async (surahNum: number) => {
    const key = `${reciterId}:${surahNum}`;
    await deleteOfflineAudio(key);
    setOfflineKeys((prev) => {
      const next = new Set(prev);
      next.delete(key);
      return next;
    });
    showTempNotice('تم حذف الملف من الذاكرة المحلية.');
  };

  // Import local MP3/M4A/WAV files directly into IndexedDB for 100% permanent offline use
  const handleImportFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    let savedCount = 0;
    for (const file of files) {
      // Detect surah number from filename like "002.mp3" or "18_kahf.mp3", fallback to activeSurah
      const match = file.name.match(/(\d{1,3})/);
      const parsed = match ? Number(match[1]) : activeSurah;
      const surahNum = parsed >= 1 && parsed <= 114 ? parsed : activeSurah;
      const key = `${reciterId}:${surahNum}`;
      await saveOfflineAudio(key, file);
      setOfflineKeys((prev) => new Set(prev).add(key));
      savedCount += 1;
    }

    e.target.value = '';
    showTempNotice(
      savedCount === 1
        ? `تم حفظ الملف أوفلاين لقارئ ${activeReciter.shortName}.`
        : `تم حفظ ${savedCount} ملفات أوفلاين داخل التطبيق.`
    );
  };

  const filteredSurahs = useMemo(() => {
    const q = search.trim();
    const availableSet = activeServer ? new Set(activeServer.availableSurahs) : null;

    return SURAHS.filter((s) => {
      const key = `${reciterId}:${s.number}`;
      const isSaved = offlineKeys.has(key);
      if (filterMode === 'offline' && !isSaved) return false;
      if (filterMode === 'all' && availableSet && !availableSet.has(s.number) && !isSaved) {
        return false;
      }
      if (!q) return true;
      return s.name.includes(q) || String(s.number) === q;
    });
  }, [search, filterMode, offlineKeys, reciterId, activeServer]);

  const savedCountForReciter = useMemo(() => {
    let count = 0;
    offlineKeys.forEach((k) => {
      if (k.startsWith(`${reciterId}:`)) count += 1;
    });
    return count;
  }, [offlineKeys, reciterId]);

  const activeSurahMeta = SURAHS[activeSurah - 1] ?? SURAHS[0];

  return (
    <div className="space-y-8">
      <audio
        ref={audioRef}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onEnded={() => {
          setIsPlaying(false);
          if (activeSurah < 114) {
            void playSurah(activeSurah + 1);
          }
        }}
        className="hidden"
      />

      {/* Section Header */}
      <section className="rounded-2xl border border-[#232B26] bg-[#151A17] p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-medium text-[#D4F542]">مكتبة التلاوات القرآنية · أوفلاين</p>
            <h1 className="mt-1 text-3xl font-extrabold text-[#F5F6F2]">
              استمع أثناء التمرين أو الراحة
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#A3ADA6]">
              فهرس 114 سورة كاملة لأربعة من كبار القراء. أي سورة تحفظها أو تستورد ملفها (MP3) من
              جهازك تُخزَّن داخل متصفحك لتعمل <span className="font-semibold text-[#F5F6F2]">بدون إنترنت بالكامل</span>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#D4F542] px-4 py-2.5 text-xs font-bold text-[#0D100F] transition-colors hover:bg-[#C3E530] whitespace-nowrap">
              <FolderUp className="h-4 w-4" />
              <span>استيراد MP3 من جهازك</span>
              <input
                type="file"
                accept="audio/*"
                multiple
                onChange={handleImportFiles}
                className="hidden"
              />
            </label>

            <button
              type="button"
              onClick={() => void syncReciterServers()}
              disabled={syncing}
              className="inline-flex items-center gap-2 rounded-lg border border-[#2B352F] bg-[#0D100F] px-4 py-2.5 text-xs font-semibold text-[#F5F6F2] transition-colors hover:border-[#D4F542] disabled:opacity-50 whitespace-nowrap"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
              تحديث الفهرس
            </button>
          </div>
        </div>

        {/* 4 Reciters Selector */}
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {RECITERS.map((rec) => {
            const active = rec.id === reciterId;
            return (
              <button
                key={rec.id}
                type="button"
                onClick={() => setReciterId(rec.id)}
                className={`rounded-xl border p-4 text-right transition-colors ${
                  active
                    ? 'border-[#D4F542] bg-[#1C2416]'
                    : 'border-[#232B26] bg-[#0D100F] hover:border-[#3A473E]'
                }`}
              >
                <p
                  className={`text-sm font-bold ${active ? 'text-[#D4F542]' : 'text-[#F5F6F2]'}`}
                >
                  {rec.name}
                </p>
                <p className="mt-1 text-xs text-[#9EA8A1]">
                  {servers[rec.id]?.moshafName ?? rec.styleNote}
                </p>
              </button>
            );
          })}
        </div>

        {syncError && (
          <p className="mt-4 rounded-lg border border-[#5A4721] bg-[#211B10] px-3.5 py-2 text-xs text-[#E7C97B]">
            {syncError}
          </p>
        )}
        {notice && (
          <p className="mt-4 rounded-lg border border-[#344A24] bg-[#182213] px-3.5 py-2 text-xs font-medium text-[#D4F542]">
            {notice}
          </p>
        )}
      </section>

      {/* Active Audio Player Strip */}
      <section className="rounded-xl border border-[#232B26] bg-[#151A17] p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0D100F] border border-[#232B26] text-[#D4F542]">
              <Volume2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#F5F6F2]">
                سورة {activeSurahMeta.name} — {activeReciter.shortName}
              </p>
              <p className="text-xs text-[#9EA8A1]">
                {playbackSource === 'offline'
                  ? 'يعمل أوفلاين من ذاكرة الجهاز'
                  : playbackSource === 'online'
                    ? 'بث مباشر عبر الإنترنت'
                    : 'اختر سورة للتشغيل أو استورد ملف MP3'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void playSurah(Math.max(1, activeSurah - 1))}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#2B352F] bg-[#0D100F] text-[#F5F6F2] hover:border-[#D4F542]"
              aria-label="السورة السابقة"
            >
              <SkipForward className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => void togglePlayPause()}
              className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#D4F542] text-[#0D100F] hover:bg-[#C3E530]"
              aria-label={isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
            >
              {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 fill-current" />}
            </button>
            <button
              type="button"
              onClick={() => void playSurah(Math.min(114, activeSurah + 1))}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#2B352F] bg-[#0D100F] text-[#F5F6F2] hover:border-[#D4F542]"
              aria-label="السورة التالية"
            >
              <SkipBack className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <span className="font-mono-num text-[11px] text-[#9EA8A1] w-11 text-center">
            {formatClock(currentTime)}
          </span>
          <input
            type="range"
            min={0}
            max={Math.max(1, duration)}
            value={Math.min(currentTime, Math.max(1, duration))}
            onChange={(e) => {
              const t = Number(e.target.value);
              if (audioRef.current) audioRef.current.currentTime = t;
              setCurrentTime(t);
            }}
            className="flex-1 accent-[#D4F542]"
            aria-label="تقديم أو تأخير التلاوة"
          />
          <span className="font-mono-num text-[11px] text-[#9EA8A1] w-11 text-center">
            {formatClock(duration)}
          </span>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-[#232B26] bg-[#151A17] p-1">
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              filterMode === 'all' ? 'bg-[#D4F542] text-[#0D100F]' : 'text-[#9EA8A1] hover:text-white'
            }`}
          >
            كل السور ({activeServer?.availableSurahs.length ?? 114})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('offline')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              filterMode === 'offline'
                ? 'bg-[#D4F542] text-[#0D100F]'
                : 'text-[#9EA8A1] hover:text-white'
            }`}
          >
            المحفوظ أوفلاين ({savedCountForReciter})
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6F7972]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث باسم السورة أو رقمها..."
            className="w-full rounded-lg border border-[#232B26] bg-[#151A17] py-2 pr-9 pl-3 text-sm text-[#F5F6F2] outline-none focus:border-[#D4F542]"
          />
        </div>
      </div>

      {/* Surahs Grid */}
      {filteredSurahs.length === 0 ? (
        <div className="rounded-xl border border-[#232B26] bg-[#151A17] p-10 text-center text-sm text-[#9EA8A1]">
          {filterMode === 'offline'
            ? 'لسه مفيش سور محفوظة أوفلاين للقارئ ده. استخدم زر «استيراد MP3 من جهازك» أو اضغط «حفظ» بجانب أي سورة.'
            : 'مفيش سور مطابقة للبحث.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredSurahs.map((surah) => {
            const key = `${reciterId}:${surah.number}`;
            const isSaved = offlineKeys.has(key);
            const isCurrent = activeSurah === surah.number && isPlaying;
            const isDownloading = downloadingKey === key;

            return (
              <div
                key={surah.number}
                className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 transition-colors ${
                  isCurrent
                    ? 'border-[#D4F542] bg-[#1C2416]'
                    : 'border-[#232B26] bg-[#151A17] hover:border-[#3A473E]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => void playSurah(surah.number)}
                  className="flex min-w-0 flex-1 items-center gap-3 text-right"
                >
                  <span className="font-mono-num flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0D100F] text-xs font-semibold text-[#D4F542]">
                    {surah.number}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#F5F6F2]">
                      سورة {surah.name}
                    </p>
                    <p className="text-[11px] text-[#9EA8A1]">
                      {isSaved ? 'محفوظة أوفلاين' : 'جاهزة للاستماع'}
                    </p>
                  </div>
                </button>

                <div className="flex items-center gap-1.5 shrink-0">
                  {isSaved ? (
                    <button
                      type="button"
                      onClick={() => void handleDeleteOffline(surah.number)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#2B352F] text-[#9EA8A1] hover:border-[#EF4444] hover:text-[#EF4444]"
                      title="حذف من الأوفلاين"
                      aria-label={`حذف سورة ${surah.name} من الأوفلاين`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={isDownloading}
                      onClick={() => void handleSaveOffline(surah.number)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#2B352F] bg-[#0D100F] text-[#C6CFC8] hover:border-[#D4F542] hover:text-[#D4F542] disabled:opacity-45"
                      title="حفظ للاستماع أوفلاين"
                      aria-label={`حفظ سورة ${surah.name} أوفلاين`}
                    >
                      {isDownloading ? (
                        <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Download className="h-3.5 w-3.5" />
                      )}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void playSurah(surah.number)}
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${
                      isCurrent
                        ? 'bg-[#D4F542] text-[#0D100F]'
                        : 'border border-[#2B352F] bg-[#0D100F] text-[#F5F6F2] hover:border-[#D4F542]'
                    }`}
                    aria-label={`تشغيل سورة ${surah.name}`}
                  >
                    {isSaved && !isCurrent ? (
                      <Check className="h-3.5 w-3.5 text-[#D4F542]" />
                    ) : (
                      <Play className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
