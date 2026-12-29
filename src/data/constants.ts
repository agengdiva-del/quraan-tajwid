import type {
  JuzEntry,
  ReaderSettings,
  Reciter,
  TajweedCategory,
  TajweedRuleInfo,
} from '../types/quran';

export const TOTAL_PAGES = 604;

export const DEFAULT_SETTINGS: ReaderSettings = {
  theme: 'light',
  viewMode: 'mushaf',
  showTajweed: true,
  showSideTranslation: true,
  arabicFontSize: 26,
  translationFontSize: 14,
  reciterId: 'alafasy',
  playbackRate: 1,
  autoNextPage: true,
};

export const RECITERS: Reciter[] = [
  {
    id: 'alafasy',
    name: 'Syaikh Mishary Rashid Alafasy',
    shortName: 'Alafasy',
    folder: 'Alafasy_64kbps',
    qualityLabel: '64 kbps · Ringan',
  },
  {
    id: 'husary',
    name: 'Syaikh Mahmoud Khalil Al-Husary',
    shortName: 'Al-Husary',
    folder: 'Husary_64kbps',
    qualityLabel: '64 kbps · Ringan',
  },
  {
    id: 'abdulbasit',
    name: 'Syaikh Abdul Basit Abdus Samad',
    shortName: 'Abdul Basit',
    folder: 'Abdul_Basit_Murattal_64kbps',
    qualityLabel: '64 kbps · Ringan',
  },
  {
    id: 'sudais',
    name: 'Syaikh Abdurrahman As-Sudais',
    shortName: 'As-Sudais',
    folder: 'Abdurrahmaan_As-Sudais_64kbps',
    qualityLabel: '64 kbps · Ringan',
  },
  {
    id: 'minshawi',
    name: 'Syaikh M. Siddiq Al-Minshawi',
    shortName: 'Al-Minshawi',
    folder: 'Minshawy_Murattal_128kbps',
    qualityLabel: '128 kbps · Jernih',
  },
];

export const TAJWEED_CLASS_MAP: Record<string, TajweedCategory> = {
  madda_normal: 'mad',
  madda_permissible: 'mad',
  madda_obligatory: 'mad',
  madda_necessary: 'mad',
  idgham_ghunnah: 'idgham',
  idgham_wo_ghunnah: 'idgham',
  idgham_shafawi: 'idgham',
  idgham_mutajanisayn: 'idgham',
  idgham_mutaqaribayn: 'idgham',
  iqlab: 'iqlab',
  ikhafa: 'ikhfa',
  ikhafa_shafawi: 'ikhfa',
  ghunnah: 'ghunnah',
  qalaqah: 'qalqalah',
  ham_wasl: 'silent',
  laam_shamsiyah: 'silent',
  slnt: 'silent',
};

export const TAJWEED_CLASS_LABEL: Record<string, string> = {
  madda_normal: 'Mad Thabi’i (2 harakat)',
  madda_permissible: 'Mad Jaiz / Aridh (2–6 harakat)',
  madda_obligatory: 'Mad Wajib Muttashil (4–5 harakat)',
  madda_necessary: 'Mad Lazim (6 harakat)',
  idgham_ghunnah: 'Idgham Bighunnah (melebur dengung)',
  idgham_wo_ghunnah: 'Idgham Bilaghunnah (melebur tanpa dengung)',
  idgham_shafawi: 'Idgham Mimi / Syafawi',
  idgham_mutajanisayn: 'Idgham Mutajanisain',
  idgham_mutaqaribayn: 'Idgham Mutaqaribain',
  iqlab: 'Iqlab (nun mati/tanwin bertemu ba)',
  ikhafa: 'Ikhfa Haqiqi (samar & dengung)',
  ikhafa_shafawi: 'Ikhfa Syafawi (mim mati bertemu ba)',
  ghunnah: 'Ghunnah (dengung nun/mim bertasydid)',
  qalaqah: 'Qalqalah (pantulan huruf ب ج د ط ق)',
  ham_wasl: 'Hamzah Washal',
  laam_shamsiyah: 'Lam Syamsiyah (lebur ke huruf berikut)',
  slnt: 'Huruf tidak dibaca saat washal',
};

export const TAJWEED_LEGEND: TajweedRuleInfo[] = [
  {
    category: 'mad',
    label: 'Mad',
    swatchLight: '#198234',
    swatchDark: '#4ADE80',
    description:
      'Bacaan dipanjangkan 2, 4, 5, hingga 6 harakat pada huruf mad (ا، و، ي) sesuai jenis madnya.',
    example: 'سَوَآءٌ · يُؤْمِنُونَ',
  },
  {
    category: 'idgham',
    label: 'Idgham',
    swatchLight: '#0277BD',
    swatchDark: '#38BDF8',
    description:
      'Meleburkan huruf sukun/tanwin ke huruf berikutnya, baik dengan dengung (bighunnah/mimi) maupun tanpa dengung.',
    example: 'مَرَضًا وَ · وَلَـٰكِن لَّا',
  },
  {
    category: 'iqlab',
    label: 'Iqlab',
    swatchLight: '#8E24AA',
    swatchDark: '#C084FC',
    description:
      'Mengubah bunyi nun mati atau tanwin menjadi bunyi mim samar disertai dengung 2 harakat saat bertemu huruf ba (ب).',
    example: 'أَلِيمُۢ بِمَا',
  },
  {
    category: 'ikhfa',
    label: 'Ikhfa',
    swatchLight: '#D45500',
    swatchDark: '#FB923C',
    description:
      'Menyamarkan bunyi nun mati, tanwin, atau mim mati disertai dengung sekitar 2 harakat.',
    example: 'تُنذِرْهُمْ · أَنفُسَهُمْ',
  },
  {
    category: 'ghunnah',
    label: 'Ghunnah',
    swatchLight: '#B91C6C',
    swatchDark: '#F472B6',
    description:
      'Dengung yang ditahan sekitar 2 harakat pada huruf nun bertasydid (نّ) dan mim bertasydid (مّ).',
    example: 'إِنَّ · ثُمَّ',
  },
  {
    category: 'qalqalah',
    label: 'Qalqalah',
    swatchLight: '#C92020',
    swatchDark: '#F87171',
    description:
      'Memantulkan bunyi huruf ق، ط، ب، ج، د ketika berharakat sukun atau berhenti (waqaf).',
    example: 'أَبْصَـٰرِهِمْ · قَدْ',
  },
  {
    category: 'normal',
    label: 'Bacaan normal',
    swatchLight: '#18141E',
    swatchDark: '#F3EEE3',
    description:
      'Huruf dibaca jelas sesuai makhraj dan harakatnya. Huruf abu-abu tipis menandakan hamzah washal atau tidak dibaca saat sambung.',
    example: 'كَفَرُوا · عَلَيْهِمْ',
  },
];

export const JUZ_LIST: JuzEntry[] = [
  { juz: 1, startPage: 1, startKey: '1:1', surahName: 'Al-Fatihah' },
  { juz: 2, startPage: 22, startKey: '2:142', surahName: 'Al-Baqarah' },
  { juz: 3, startPage: 42, startKey: '2:253', surahName: 'Al-Baqarah' },
  { juz: 4, startPage: 62, startKey: '3:93', surahName: 'Ali ‘Imran' },
  { juz: 5, startPage: 82, startKey: '4:24', surahName: 'An-Nisa' },
  { juz: 6, startPage: 102, startKey: '4:148', surahName: 'An-Nisa' },
  { juz: 7, startPage: 121, startKey: '5:82', surahName: 'Al-Ma’idah' },
  { juz: 8, startPage: 142, startKey: '6:111', surahName: 'Al-An’am' },
  { juz: 9, startPage: 162, startKey: '7:88', surahName: 'Al-A’raf' },
  { juz: 10, startPage: 182, startKey: '8:41', surahName: 'Al-Anfal' },
  { juz: 11, startPage: 201, startKey: '9:93', surahName: 'At-Taubah' },
  { juz: 12, startPage: 222, startKey: '11:6', surahName: 'Hud' },
  { juz: 13, startPage: 242, startKey: '12:53', surahName: 'Yusuf' },
  { juz: 14, startPage: 262, startKey: '15:1', surahName: 'Al-Hijr' },
  { juz: 15, startPage: 282, startKey: '17:1', surahName: 'Al-Isra’' },
  { juz: 16, startPage: 302, startKey: '18:75', surahName: 'Al-Kahf' },
  { juz: 17, startPage: 322, startKey: '21:1', surahName: 'Al-Anbiya’' },
  { juz: 18, startPage: 342, startKey: '23:1', surahName: 'Al-Mu’minun' },
  { juz: 19, startPage: 362, startKey: '25:21', surahName: 'Al-Furqan' },
  { juz: 20, startPage: 382, startKey: '27:56', surahName: 'An-Naml' },
  { juz: 21, startPage: 402, startKey: '29:46', surahName: 'Al-‘Ankabut' },
  { juz: 22, startPage: 422, startKey: '33:31', surahName: 'Al-Ahzab' },
  { juz: 23, startPage: 442, startKey: '36:28', surahName: 'Ya-Sin' },
  { juz: 24, startPage: 462, startKey: '39:32', surahName: 'Az-Zumar' },
  { juz: 25, startPage: 482, startKey: '41:47', surahName: 'Fussilat' },
  { juz: 26, startPage: 502, startKey: '46:1', surahName: 'Al-Ahqaf' },
  { juz: 27, startPage: 522, startKey: '51:31', surahName: 'Az-Zariyat' },
  { juz: 28, startPage: 542, startKey: '58:1', surahName: 'Al-Mujadilah' },
  { juz: 29, startPage: 562, startKey: '67:1', surahName: 'Al-Mulk' },
  { juz: 30, startPage: 582, startKey: '78:1', surahName: 'An-Naba’' },
];

export const POPULAR_SURAH_IDS = [1, 2, 18, 36, 55, 56, 67, 78, 112];

export const MAX_READING_HISTORY = 20;

export const DOA_KHATAM = {
  title: 'Doa Khatam Al-Qur’an (Ringkas)',
  arabic:
    'اَللّٰهُمَّ ارْحَمْنَا بِالْقُرْآنِ، وَاجْعَلْهُ لَنَا إِمَامًا وَنُورًا وَهُدًى وَرَحْمَةً. اَللّٰهُمَّ ذَكِّرْنَا مِنْهُ مَا نُسِّينَا، وَعَلِّمْنَا مِنْهُ مَا جَهِلْنَا، وَارْزُقْنَا تِلَاوَتَهُ آنَاءَ اللَّيْلِ وَأَطْرَافَ النَّهَارِ، وَاجْعَلْهُ لَنَا حُجَّةً يَا رَبَّ الْعَالَمِينَ.',
  translation:
    'Ya Allah, rahmatilah kami dengan Al-Qur’an. Jadikanlah ia bagi kami sebagai pemimpin, cahaya, petunjuk, dan rahmat. Ya Allah, ingatkanlah kami darinya apa yang terlupa, ajarkanlah kepada kami darinya apa yang belum kami ketahui, karuniakanlah kami kenikmatan membacanya di waktu malam dan di penghujung siang, serta jadikanlah ia hujjah (pembela) bagi kami, wahai Tuhan seluruh alam.',
  closingArabic:
    'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ. وَصَلَّى اللهُ عَلَى سَيِّدِنَا مُحَمَّدٍ وَعَلَى آلِهِ وَصَحْبِهِ وَسَلَّمَ، وَالْحَمْدُ لِلّٰهِ رَبِّ الْعَالَمِينَ.',
  closingTranslation:
    'Ya Tuhan kami, berilah kami kebaikan di dunia dan kebaikan di akhirat, serta lindungilah kami dari azab neraka. Semoga selawat dan salam tercurah kepada junjungan kami Nabi Muhammad beserta keluarga dan sahabatnya. Segala puji bagi Allah, Tuhan seluruh alam.',
} as const;

export const DOA_KHATAM_LENGKAP = {
  title: 'Doa Khatam Al-Qur’an (Lengkap)',
  bismillah: 'بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ',
  sections: [
    {
      arabic:
        'اَللّٰهُمَّ رَبَّنَا يَا رَبَّنَا تَقَبَّلْ مِنَّا إِنَّكَ أَنْتَ السَّمِيْعُ الْعَلِيْمُ ۞ وَتُبْ عَلَيْنَا يَا مَوْلَانَا إِنَّكَ أَنْتَ التَّوَّابُ الرَّحِيْمُ ۞ وَاهْدِنِيْ وَاهْدِنَا وَوَفِّقْنَا إِلَى الْحَقِّ وَإِلَى طَرِيْقٍ مُسْتَقِيْمٍ بِبَرَكَةِ خَتْمِ الْقُرْآنِ الْعَظِيْمِ ۞ وَبِحُرْمَةِ حَبِيْبِكَ وَرَسُوْلِكَ الْكَرِيْمِ ۞ وَاعْفُ عَنَّا يَا كَرِيْمُ ۞ وَاعْفُ عَنَّا يَا رَحِيْمُ ۞ وَاغْفِرْ لَنَا ذُنُوْبَنَا بِفَضْلِكَ وَكَرَمِكَ يَا أَكْرَمَ الْأَكْرَمِيْنَ وَيَا أَرْحَمَ الرَّاحِمِيْنَ ۞',
      translation:
        'Ya Allah, Tuhan kami, wahai Tuhan kami, terimalah (amal dan bacaan) kami; sesungguhnya Engkau Maha Mendengar lagi Maha Mengetahui. Terimalah taubat kami, wahai Pelindung kami; sesungguhnya Engkau Maha Penerima taubat lagi Maha Penyayang. Tunjukilah aku, tunjukilah kami, dan berilah kami taufik menuju kebenaran dan jalan yang lurus dengan keberkahan khatam Al-Qur’an yang agung serta kemuliaan kekasih dan rasul-Mu yang mulia. Maafkanlah kami, wahai Dzat Yang Maha Mulia. Maafkanlah kami, wahai Dzat Yang Maha Penyayang. Ampunilah dosa-dosa kami dengan karunia dan kemurahan-Mu, wahai Dzat Yang paling mulia di antara yang mulia dan paling penyayang di antara para penyayang.',
    },
    {
      arabic:
        'اَللّٰهُمَّ زَيِّنَّا بِزِيْنَةِ خَتْمِ الْقُرْآنِ ۞ وَأَكْرِمْنَا بِكَرَامَةِ خَتْمِ الْقُرْآنِ ۞ وَشَرِّفْنَا بِشَرَافَةِ خَتْمِ الْقُرْآنِ ۞ وَأَلْبِسْنَا بِخِلْعَةِ خَتْمِ الْقُرْآنِ ۞ وَأَدْخِلْنَا الْجَنَّةَ مَعَ الْقُرْآنِ ۞ وَعَافِنَا مِنْ كُلِّ بَلَاءِ الدُّنْيَا وَعَذَابِ الْآخِرَةِ بِحُرْمَةِ خَتْمِ الْقُرْآنِ ۞ وَارْحَمْ جَمِيْعَ أُمَّةِ مُحَمَّدٍ بِحُرْمَةِ خَتْمِ الْقُرْآنِ ۞',
      translation:
        'Ya Allah, hiasilah kami dengan perhiasan khatam Al-Qur’an, muliakanlah kami dengan kemuliaan khatam Al-Qur’an, angkatlah derajat kami dengan keluhuran khatam Al-Qur’an, pakaikanlah kepada kami pakaian kebesaran khatam Al-Qur’an, dan masukkanlah kami ke dalam surga bersama Al-Qur’an. Lindungilah kami dari segala bencana dunia dan azab akhirat dengan kemuliaan khatam Al-Qur’an, serta rahmatilah seluruh umat Nabi Muhammad ﷺ dengan kemuliaan khatam Al-Qur’an.',
    },
    {
      arabic:
        'اَللّٰهُمَّ اجْعَلِ الْقُرْآنَ لَنَا فِي الدُّنْيَا قَرِيْنًا ۞ وَفِي الْقَبْرِ مُوْنِسًا ۞ وَفِي الْقِيَامَةِ شَفِيْعًا ۞ وَعَلَى الصِّرَاطِ نُوْرًا ۞ وَإِلَى الْجَنَّةِ رَفِيْقًا ۞ وَمِنَ النَّارِ سِتْرًا وَحِجَابًا ۞ وَإِلَى الْخَيْرَاتِ كُلِّهَا دَلِيْلًا وَإِمَامًا ۞ بِفَضْلِكَ وَجُوْدِكَ وَكَرَمِكَ يَا أَرْحَمَ الرَّاحِمِيْنَ ۞',
      translation:
        'Ya Allah, jadikanlah Al-Qur’an bagi kami sebagai pendamping di dunia, penghibur di alam kubur, pemberi syafaat di hari kiamat, cahaya di atas jembatan sirat, teman menuju surga, tirai dan penghalang dari api neraka, serta penunjuk dan pemimpin menuju segala kebaikan, dengan karunia, kedermawanan, dan kemurahan-Mu, wahai Tuhan Yang Maha Penyayang di antara para penyayang.',
    },
    {
      arabic:
        'اَللّٰهُمَّ ارْزُقْنَا بِكُلِّ حَرْفٍ مِنَ الْقُرْآنِ حَلَاوَةً، وَبِكُلِّ كَلِمَةٍ كَرَامَةً، وَبِكُلِّ آيَةٍ سَعَادَةً، وَبِكُلِّ سُوْرَةٍ سَلَامَةً، وَبِكُلِّ جُزْءٍ جَزَاءً.',
      translation:
        'Ya Allah, karuniakanlah kepada kami pada setiap huruf Al-Qur’an suatu kemanisan, pada setiap kata suatu kemuliaan, pada setiap ayat suatu kebahagiaan, pada setiap surah suatu keselamatan, dan pada setiap juz suatu balasan kebaikan.',
    },
  ],
  note: 'Baris terakhir dilengkapi sesuai lanjutan doa khatam Al-Qur’an yang masyhur.',
  closingArabic:
    'وَصَلَّى اللهُ عَلَى سَيِّدِنَا مُحَمَّدٍ وَعَلَى آلِهِ وَصَحْبِهِ وَسَلَّمَ، وَالْحَمْدُ لِلّٰهِ رَبِّ الْعَالَمِينَ.',
  closingTranslation:
    'Semoga selawat dan salam tercurah kepada junjungan kami Nabi Muhammad beserta keluarga dan sahabatnya. Segala puji bagi Allah, Tuhan seluruh alam.',
} as const;


