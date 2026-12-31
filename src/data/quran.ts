export type ReciterId = 'minshawi' | 'mustafa_ismail' | 'ahmad_talib' | 'yasser_dosari';

export interface ReciterMeta {
  id: ReciterId;
  name: string;
  shortName: string;
  styleNote: string;
  matchKeywords: string[];
}

export interface ReciterServerInfo {
  serverUrl: string;
  moshafName: string;
  availableSurahs: number[];
}

export const RECITERS: ReciterMeta[] = [
  {
    id: 'minshawi',
    name: 'الشيخ محمد صديق المنشاوي',
    shortName: 'المنشاوي',
    styleNote: 'المصحف المرتل الكامل (114 سورة)',
    matchKeywords: ['المنشاوي', 'منشاوي'],
  },
  {
    id: 'mustafa_ismail',
    name: 'الشيخ مصطفى إسماعيل',
    shortName: 'مصطفى إسماعيل',
    styleNote: 'تلاوات خاشعة ومرتل',
    matchKeywords: ['مصطفى إسماعيل', 'مصطفي اسماعيل'],
  },
  {
    id: 'ahmad_talib',
    name: 'الشيخ أحمد طالب بن حميد',
    shortName: 'أحمد بن طالب',
    styleNote: 'إمام المسجد النبوي الشريف',
    matchKeywords: ['أحمد بن طالب', 'احمد بن طالب', 'أحمد طالب بن حميد', 'احمد طالب بن حميد'],
  },
  {
    id: 'yasser_dosari',
    name: 'الشيخ ياسر الدوسري',
    shortName: 'ياسر الدوسري',
    styleNote: 'إمام المسجد الحرام بمكة',
    matchKeywords: ['ياسر الدوسري'],
  },
];

export const SURAHS: Array<{ number: number; name: string }> = [
  { number: 1, name: 'الفاتحة' }, { number: 2, name: 'البقرة' }, { number: 3, name: 'آل عمران' },
  { number: 4, name: 'النساء' }, { number: 5, name: 'المائدة' }, { number: 6, name: 'الأنعام' },
  { number: 7, name: 'الأعراف' }, { number: 8, name: 'الأنفال' }, { number: 9, name: 'التوبة' },
  { number: 10, name: 'يونس' }, { number: 11, name: 'هود' }, { number: 12, name: 'يوسف' },
  { number: 13, name: 'الرعد' }, { number: 14, name: 'إبراهيم' }, { number: 15, name: 'الحجر' },
  { number: 16, name: 'النحل' }, { number: 17, name: 'الإسراء' }, { number: 18, name: 'الكهف' },
  { number: 19, name: 'مريم' }, { number: 20, name: 'طه' }, { number: 21, name: 'الأنبياء' },
  { number: 22, name: 'الحج' }, { number: 23, name: 'المؤمنون' }, { number: 24, name: 'النور' },
  { number: 25, name: 'الفرقان' }, { number: 26, name: 'الشعراء' }, { number: 27, name: 'النمل' },
  { number: 28, name: 'القصص' }, { number: 29, name: 'العنكبوت' }, { number: 30, name: 'الروم' },
  { number: 31, name: 'لقمان' }, { number: 32, name: 'السجدة' }, { number: 33, name: 'الأحزاب' },
  { number: 34, name: 'سبأ' }, { number: 35, name: 'فاطر' }, { number: 36, name: 'يس' },
  { number: 37, name: 'الصافات' }, { number: 38, name: 'ص' }, { number: 39, name: 'الزمر' },
  { number: 40, name: 'غافر' }, { number: 41, name: 'فصلت' }, { number: 42, name: 'الشورى' },
  { number: 43, name: 'الزخرف' }, { number: 44, name: 'الدخان' }, { number: 45, name: 'الجاثية' },
  { number: 46, name: 'الأحقاف' }, { number: 47, name: 'محمد' }, { number: 48, name: 'الفتح' },
  { number: 49, name: 'الحجرات' }, { number: 50, name: 'ق' }, { number: 51, name: 'الذاريات' },
  { number: 52, name: 'الطور' }, { number: 53, name: 'النجم' }, { number: 54, name: 'القمر' },
  { number: 55, name: 'الرحمن' }, { number: 56, name: 'الواقعة' }, { number: 57, name: 'الحديد' },
  { number: 58, name: 'المجادلة' }, { number: 59, name: 'الحشر' }, { number: 60, name: 'الممتحنة' },
  { number: 61, name: 'الصف' }, { number: 62, name: 'الجمعة' }, { number: 63, name: 'المنافقون' },
  { number: 64, name: 'التغابن' }, { number: 65, name: 'الطلاق' }, { number: 66, name: 'التحريم' },
  { number: 67, name: 'الملك' }, { number: 68, name: 'القلم' }, { number: 69, name: 'الحاقة' },
  { number: 70, name: 'المعارج' }, { number: 71, name: 'نوح' }, { number: 72, name: 'الجن' },
  { number: 73, name: 'المزمل' }, { number: 74, name: 'المدثر' }, { number: 75, name: 'القيامة' },
  { number: 76, name: 'الإنسان' }, { number: 77, name: 'المرسلات' }, { number: 78, name: 'النبأ' },
  { number: 79, name: 'النازعات' }, { number: 80, name: 'عبس' }, { number: 81, name: 'التكوير' },
  { number: 82, name: 'الانفطار' }, { number: 83, name: 'المطففين' }, { number: 84, name: 'الانشقاق' },
  { number: 85, name: 'البروج' }, { number: 86, name: 'الطارق' }, { number: 87, name: 'الأعلى' },
  { number: 88, name: 'الغاشية' }, { number: 89, name: 'الفجر' }, { number: 90, name: 'البلد' },
  { number: 91, name: 'الشمس' }, { number: 92, name: 'الليل' }, { number: 93, name: 'الضحى' },
  { number: 94, name: 'الشرح' }, { number: 95, name: 'التين' }, { number: 96, name: 'العلق' },
  { number: 97, name: 'القدر' }, { number: 98, name: 'البينة' }, { number: 99, name: 'الزلزلة' },
  { number: 100, name: 'العاديات' }, { number: 101, name: 'القارعة' }, { number: 102, name: 'التكاثر' },
  { number: 103, name: 'العصر' }, { number: 104, name: 'الهمزة' }, { number: 105, name: 'الفيل' },
  { number: 106, name: 'قريش' }, { number: 107, name: 'الماعون' }, { number: 108, name: 'الكوثر' },
  { number: 109, name: 'الكافرون' }, { number: 110, name: 'النصر' }, { number: 111, name: 'المسد' },
  { number: 112, name: 'الإخلاص' }, { number: 113, name: 'الفلق' }, { number: 114, name: 'الناس' },
];

export function formatSurahCode(num: number): string {
  return String(num).padStart(3, '0');
}

export function buildSurahAudioUrl(serverUrl: string, surahNum: number): string {
  const cleanBase = serverUrl.endsWith('/') ? serverUrl : `${serverUrl}/`;
  return `${cleanBase}${formatSurahCode(surahNum)}.mp3`;
}

// IndexedDB Offline Audio Store for 100% offline recitation playback
const DB_NAME = 'azm_quran_offline_v1';
const STORE_NAME = 'audio_blobs';

function openOfflineDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveOfflineAudio(key: string, blob: Blob): Promise<void> {
  const db = await openOfflineDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(blob, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getOfflineAudio(key: string): Promise<Blob | null> {
  const db = await openOfflineDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(key);
    req.onsuccess = () => resolve((req.result as Blob | undefined) ?? null);
    req.onerror = () => reject(req.error);
  });
}

export async function deleteOfflineAudio(key: string): Promise<void> {
  const db = await openOfflineDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function listOfflineAudioKeys(): Promise<string[]> {
  try {
    const db = await openOfflineDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAllKeys();
      req.onsuccess = () => resolve((req.result as IDBValidKey[]).map(String));
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export const RECITERS_CACHE_KEY = 'azm_mp3quran_servers_v1';
