export interface PlanetData {
  id: string;
  name: string;
  englishName: string;
  nickname: string;
  color: string;
  secColor: string;
  size: number; // For rendering
  realSizeKm: number;
  orbitRadius: number; // For rendering ring spacing
  orbitPeriod: number; // Orbit speed factor (lower is faster)
  rotationPeriodHours: number;
  moonsCount: number;
  temperatureRange: string;
  distanceFromSunMillionKm: number;
  description: string;
  funFacts: string[];
  comparisons: {
    size: string;
    temperature: string;
    dayLength: string;
  };
  emoji: string;
  svgPath?: string;
  elementGlowClass: string;
}

export const SUN_DATA = {
  id: "sun",
  name: "Matahari",
  englishName: "Sun",
  nickname: "Bintang Raksasa Pemberi Kehangatan ☀️",
  color: "#fca5a5", // Peach red
  secColor: "#f59e0b", // Yellow/Orange
  size: 50,
  realSizeKm: 1392700,
  temperatureRange: "5.500 °C (Permukaan)",
  description: "Matahari adalah pusat tata surya kita! Dia adalah bintang raksasa yang sangat panas dan terang. Tanpa Matahari, bumi kita akan gelap gulita dan membeku total loh, Kapten!",
  funFacts: [
    "Matahari sangat raksasa! Kamu butuh 1,3 juta planet Bumi untuk bisa mengisi penuh seluruh isi tubuh Matahari!",
    "Cahaya Matahari membutuhkan waktu sekitar 8 menit untuk melesat cepat sampai ke Bumi.",
    "Matahari sebenarnya berwarna putih! Terlihat kuning karena mata kita melihatnya menembus atmosfer Bumi."
  ],
  comparisons: {
    size: "Sebagai gambaran, jika Matahari sebesar Bola Basket, maka Bumi kita hanya sekecil biji apel yang mungil!",
    temperature: "Panasnya luar biasa! Oven pizza di rumahmu saja paling panas sekitar 300°C, sedangkan Matahari 5.500°C!",
    dayLength: "Matahari juga berputar loh, satu putarannya memakan waktu sekitar 25 hari Bumi!"
  },
  emoji: "☀️",
  elementGlowClass: "glow-sun"
};

export const PLANETS: PlanetData[] = [
  {
    id: "mercury",
    name: "Merkurius",
    englishName: "Mercury",
    nickname: "Si Pelari Cepat yang Pemalu 🏃‍♂️",
    color: "#9ca3af", // Gray
    secColor: "#4b5563",
    size: 15,
    realSizeKm: 4879,
    orbitRadius: 75,
    orbitPeriod: 8.8, // Orbit tercepat
    rotationPeriodHours: 1407, // Sangat lambat berotasi
    moonsCount: 0,
    temperatureRange: "-180°C sampai 430°C",
    distanceFromSunMillionKm: 58,
    description: "Merkurius adalah planet terdekat dari Matahari. Karena jaraknya yang dekat, Merkurius berlari super cepat mengitari Matahari (hanya 88 hari Bumi untuk satu tahun!). Tapi dia sangat lambat berputar pada dirinya sendiri.",
    funFacts: [
      "Di Merkurius, dalam satu hari kamu bisa merayakan ulang tahun dua kali karena setahunnya lebih cepat dari putaran harinya!",
      "Planet ini tidak punya atmosfer (selimut udara), jadi siang hari sangat membakar kulit, sementara malam harinya membeku seperti freezer kulkas!",
      "Permukaannya penuh dengan lubang kawah besar akibat dihantam asteroid, mirip sekali dengan Bulan kita."
    ],
    comparisons: {
      size: "Merkurius adalah planet terkecil di tata surya kita, hanya sedikit lebih besar dari Bulan kita!",
      temperature: "Suhu siangnya cukup panas untuk melelehkan timah mainanmu, sedangkan malam hari dinginnya bisa membekukan apa saja seketika!",
      dayLength: "Satu hari di Merkurius lamanya sama dengan 59 hari di Bumi! Wah, puas sekali ya tidurnya!"
    },
    emoji: "☄️",
    elementGlowClass: "glow-mercury"
  },
  {
    id: "venus",
    name: "Venus",
    englishName: "Venus",
    nickname: "Si Bintang Kejora yang Cantik tapi Pemarah ⚡",
    color: "#fed7aa", // Light orange
    secColor: "#ca8a04",
    size: 20,
    realSizeKm: 12104,
    orbitRadius: 110,
    orbitPeriod: 22.5,
    rotationPeriodHours: 5832,
    moonsCount: 0,
    temperatureRange: "460°C (Sangat Panas!)",
    distanceFromSunMillionKm: 108,
    description: "Venus adalah planet terpanas di tata surya kita! Walaupun Merkurius lebih dekat dengan Matahari, Venus jauh lebih panas karena dibungkus selimut awan gas tebal yang menjebak panas layaknya rumah kaca raksasa.",
    funFacts: [
      "Venus berputar berlawanan arah dengan sebagian besar planet lain! Di sini, Matahari terbit dari barat dan tenggelam di timur.",
      "Awan tebalnya memantulkan cahaya matahari dengan sangat indah, membuatnya terlihat seperti bintang paling terang di langit sore/pagi (disebut Bintang Kejora).",
      "Satu hari di Venus lebih lama dari satu tahun di Venus! Menakjubkan sekali, kan?"
    ],
    comparisons: {
      size: "Ukurannya hampir persis sama dengan Bumi kita! Makanya mereka sering dijuluki 'Kembaran Bumi' yang berbeda nasib.",
      temperature: "Suhu di Venus mencapai 460°C sepanjang waktu! Ini jauh lebih panas dari oven pembuat pizza di restoran mana pun!",
      dayLength: "Berputar sangat tenang. Satu hari di Venus sama dengan 243 hari di Bumi."
    },
    emoji: "🪐",
    elementGlowClass: "glow-venus"
  },
  {
    id: "earth",
    name: "Bumi",
    englishName: "Earth",
    nickname: "Rumah Kita yang Biru dan Nyaman 🌍",
    color: "#60a5fa", // Ocean blue
    secColor: "#10b981", // Green continents
    size: 22,
    realSizeKm: 12742,
    orbitRadius: 150,
    orbitPeriod: 36.5, // 365 days
    rotationPeriodHours: 24,
    moonsCount: 1,
    temperatureRange: "-88°C sampai 58°C",
    distanceFromSunMillionKm: 150,
    description: "Bumi adalah planet kita tercinta! Bumi memiliki air yang melimpah, tanah subur, udara hangat untuk bernapas, dan perisai magnet untuk melindungi kita dari radiasi luar angkasa. Satu-satunya planet yang diketahui dihuni makhluk hidup!",
    funFacts: [
      "Hampir 71% permukaan Bumi ditutupi oleh air lautan biru yang sangat luas.",
      "Bumi tidak benar-benar bulat sempurna! Dia sedikit menggelembung di bagian tengahnya (karena efek rotasinya).",
      "Kalian saat ini sedang 'beterbangan' di luar angkasa dengan kecepatan sekitar 107.000 km per jam tanpa bergoyang sedikit pun!"
    ],
    comparisons: {
      size: "Bumi adalah planet kelima terbesar di tata surya kita, pas untuk menampung kehidupan kita semua.",
      temperature: "Suhu rata-rata bumi adalah 15°C. Sangat nyaman untuk bermain, belajar, dan tumbuh bersama tanaman serta hewan!",
      dayLength: "Satu rotasi Bumi memakan waktu tepat 24 jam, dibagi menjadi waktu siang untuk bermain dan malam untuk beristirahat."
    },
    emoji: "🌍",
    elementGlowClass: "glow-earth"
  },
  {
    id: "mars",
    name: "Mars",
    englishName: "Mars",
    nickname: "Si Merah yang Penuh Gurun Misterius 🔴",
    color: "#f87171", // Rusty red
    secColor: "#991b1b",
    size: 17,
    realSizeKm: 6779,
    orbitRadius: 190,
    orbitPeriod: 68.7,
    rotationPeriodHours: 24.6,
    moonsCount: 2,
    temperatureRange: "-153°C sampai 20°C",
    distanceFromSunMillionKm: 228,
    description: "Mars adalah planet merah tetangga terdekat Bumi. Warna merahnya berasal dari karat besi tua yang hancur menjadi debu gurun tebal. Mars adalah target utama para ilmuwan untuk mengirim astronot manusia pertama di masa depan!",
    funFacts: [
      "Mars memiliki gunung berapi terbesar di seluruh tata surya bernama Olympus Mons. Gunung ini 3 kali lebih tinggi dari Gunung Everest!",
      "Di Mars, langit siang hari berwarna oranye-kemerahan, sedangkan matahari tenggelamnya berwarna biru ajaib!",
      "Mars memiliki dua bulan berbentuk mirip kentang terbang yang bernama Phobos dan Deimos."
    ],
    comparisons: {
      size: "Mars ukurannya sekitar setengah dari ukuran Bumi. Gravitasinya lebih ringan, sehingga kamu bisa melompat 3 kali lebih tinggi di Mars!",
      temperature: "Meskipun terlihat merah membara, Mars sebenarnya sangat dingin karena atmosfernya tipis, rata-rata suhunya mencapai sekitar -62°C.",
      dayLength: "Satu hari di Mars sangat mirip dengan Bumi, yaitu sekitar 24 jam dan 37 menit."
    },
    emoji: "🚀",
    elementGlowClass: "glow-mars"
  },
  {
    id: "jupiter",
    name: "Jupiter",
    englishName: "Jupiter",
    nickname: "Si Raksasa Pelindung yang Baik Hati 👑",
    color: "#fbbf24", // Yellow-brown stripes
    secColor: "#ea580c",
    size: 36,
    realSizeKm: 139820,
    orbitRadius: 245,
    orbitPeriod: 120, // 12 years of Earth
    rotationPeriodHours: 9.9, // Sangat cepat berputar
    moonsCount: 95, // Banyak satelit
    temperatureRange: "-108°C",
    distanceFromSunMillionKm: 778,
    description: "Jupiter adalah raja planet! Dia begitu besar sehingga seluruh planet lain di tata surya bisa masuk ke dalam perutnya. Jupiter tidak memiliki permukaan padat karena terbuat dari gas tebal berwarna-warni yang berputar-putar dahsyat.",
    funFacts: [
      "Ada badai merah raksasa legendaris di Jupiter yang bernama 'Bintik Merah Besar'. Badai ini sudah mengamuk selama ratusan tahun dan ukurannya lebih besar dari Bumi kita!",
      "Jupiter adalah pelindung Bumi! Gravitasi raksasanya menarik komet dan asteroid bahaya sehingga tidak menabrak Bumi.",
      "Memiliki setidaknya 95 bulan! Salah satunya bernama Europa, yang memiliki samudra air asli di bawah lapisan es tebalnya."
    ],
    comparisons: {
      size: "Raksasa yang perkasa! Jika Bumi digambarkan sebagai satu butir kelereng kecil, Jupiter adalah buah semangka besar yang montok!",
      temperature: "Di dalam awan gas atasnya terasa sangat dingin (-108°C), namun semakin kamu masuk ke dalamnya, suhunya jadi lebih panas dari permukaan Matahari!",
      dayLength: "Planet tercepat dalam berputar! Satu hari di Jupiter hanya berlangsung 10 jam saja! Cepat sekali siang berganti malam."
    },
    emoji: "🪐",
    elementGlowClass: "glow-jupiter"
  },
  {
    id: "saturn",
    name: "Saturnus",
    englishName: "Saturn",
    nickname: "Sang Penguasa Cincin yang Memukau 💍",
    color: "#fef08a", // Golden cream yellow
    secColor: "#d97706",
    size: 32,
    realSizeKm: 116460,
    orbitRadius: 305,
    orbitPeriod: 290, // 29 years of Earth
    rotationPeriodHours: 10.7,
    moonsCount: 146, // Paling banyak bulan
    temperatureRange: "-139°C",
    distanceFromSunMillionKm: 1434,
    description: "Saturnus adalah planet kedua terbesar, terkenal karena sistem cincinnya yang luar biasa megah dan berkilau. Cincin ini tidak padat, melainkan terbentuk dari triliunan es berkilau, debu angkasa, dan bongkahan batu besar.",
    funFacts: [
      "Saturnus adalah planet yang paling ringan di tata surya kita karena sebagian besar tubuhnya terbuat dari gas helium yang ringan.",
      "Jika ada kolam renang yang cukup besar untuk menampung Saturnus, planet cantik ini akan mengapung di permukaan air seperti mainan bebek karet!",
      "Hembusan angin badai di Saturnus sangat kencang, bisa melaju hingga 1.800 km per jam!"
    ],
    comparisons: {
      size: "Saturnus sekitar 9 kali lebih lebar dibanding Bumi. Cincin raksasanya sangat tipis, tebalnya hanya sekitar 10 meter tapi lebarnya ratusan ribu kilometer!",
      temperature: "Suhu di atas awan gasnya mencapai -139°C. Dingin sekali ya!",
      dayLength: "Meskipun bertubuh besar, Saturnus berputar cepat dalam waktu 10,7 jam saja per hari!"
    },
    emoji: "🪐",
    elementGlowClass: "glow-saturn"
  },
  {
    id: "uranus",
    name: "Uranus",
    englishName: "Uranus",
    nickname: "Bola Es Biru yang Malas dan Tidur Miring 💤",
    color: "#a5f3fc", // Cyan code
    secColor: "#0891b2",
    size: 26,
    realSizeKm: 50724,
    orbitRadius: 360,
    orbitPeriod: 840, // 84 years of Earth
    rotationPeriodHours: 17.2,
    moonsCount: 28,
    temperatureRange: "-224°C (Sangat Menggigil!)",
    distanceFromSunMillionKm: 2871,
    description: "Uranus adalah raksasa gas es berwarna biru-muda yang sangat dingin. Uranus sangat unik karena menggelinding miring di lintasannya! Poros putarnya tidur miring hampir 98 derajat, kemungkinan karena pernah ditabrak planet lain dulu kala.",
    funFacts: [
      "Uranus adalah planet paling dingin di tata surya dengan suhu terendah mencapai -224°C, mengalahkan neptunus yang lebih jauh!",
      "Awan Uranus sebagian terbentuk dari belerang gas hidrogen sulfida, yang membuat baunya persis seperti telur busuk yang sangat menyengat!",
      "Uranus juga memiliki cincin abu-abu gelap, tetapi posisinya vertikal (ke atas bawah) karena tubuh Uranus yang miring."
    ],
    comparisons: {
      size: "Uranus berukuran sekitar 4 kali ukuran Bumi kita. Jika digatungkan, kamu bisa memasukkan 63 planet Bumi ke dalamnya.",
      temperature: "Saking dinginnya suhu di Uranus, semua air di sana membeku menjadi es padat raksasa.",
      dayLength: "Uranus berputar dalam waktu 17 jam, tetapi karena kemiringannya, satu kutub di Uranus mengalami siang selama 42 tahun berturut-turut!"
    },
    emoji: "🎐",
    elementGlowClass: "glow-uranus"
  },
  {
    id: "neptune",
    name: "Neptunus",
    englishName: "Neptune",
    nickname: "Si Biru Berangin Kencang Pencipta Badai 🌀",
    color: "#93c5fd", // Deep sea blue
    secColor: "#1e40af",
    size: 24,
    realSizeKm: 49244,
    orbitRadius: 410,
    orbitPeriod: 1650, // 165 years of Earth
    rotationPeriodHours: 16.1,
    moonsCount: 16,
    temperatureRange: "-201°C",
    distanceFromSunMillionKm: 4495,
    description: "Neptunus adalah planet paling jauh di tata surya kita! Planet biru tua ini misterius dan berangin badai luar biasa dahsyat. Di Neptunus, hembusan angin badainya melaju lebih cepat dari kecepatan suara jet tempur udara!",
    funFacts: [
      "Neptunus membutuhkan waktu 165 tahun Bumi untuk mengitari Matahari satu putaran penuh! Sejak ditemukan pada 1846, planet ini baru menyelesaikan satu putaran tahun pada 2011 lalu.",
      "Gas metana di atmosfernya menyerap warna merah matahari dan memantulkan warna biru laut tua yang sangat menakjubkan mata.",
      "Memiliki satu bulan besar yang sangat dingin bernama Triton. Bulan ini berputar berlawanan arah dengan arah putaran Neptunus sendiri."
    ],
    comparisons: {
      size: "Ukurannya sedikit lebih kecil dari Uranus (sekitar 3,8 kali ukuran Bumi kita), tetapi Neptunus lebih berat dan padat.",
      temperature: "Berada sangat jauh dari Matahari membuat Neptunus membeku pada suhu rata-rata mencapai -201°C.",
      dayLength: "Satu harinya dihabiskan dengan cepat, yaitu sekitar 16 jam per putaran rotasi."
    },
    emoji: "🌀",
    elementGlowClass: "glow-neptune"
  },
  {
    id: "pluto",
    name: "Pluto",
    englishName: "Pluto",
    nickname: "Si Kerdil yang Menggemaskan dan Setia 🐶",
    color: "#c084fc", // Pale purple/grey
    secColor: "#581c87",
    size: 11,
    realSizeKm: 2376,
    orbitRadius: 455,
    orbitPeriod: 2480, // 248 years
    rotationPeriodHours: 153.3, // 6.4 Earth days
    moonsCount: 5,
    temperatureRange: "-230°C",
    distanceFromSunMillionKm: 5906,
    description: "Pluto dulu dianggap planet kesembilan, tapi sejak tahun 2006, para astronom memberinya gelar baru yaitu 'Planet Kerdil' (Dwarf Planet) karena tubuhnya yang terlampau mini dan orbitnya yang unik memotong orbit Neptunus.",
    funFacts: [
      "Pluto memiliki 'jantung' raksasa di permukaannya! Itu adalah dataran es nitrogen berbentuk hati hangat yang bernama Tombaugh Regio.",
      "Pluto bahkan lebih kecil dari Negara Kesatuan Republik Indonesia loh, lebar kepulauan Indonesia dari Sabang sampai Merauke lebih panjang daripada diameter jangkauan Pluto!",
      "Memiliki bulan besar bernama Charon yang ukurannya hampir separuh ukuran Pluto sendiri, seperti dua sahabat karib yang menari bersama tanpa berpisah."
    ],
    comparisons: {
      size: "Sangat mungil! Lebar Pluto hanya sekitar 2.376 km, lebih kecil dibandingkan dengan diameter Bulan planet Bumi kita.",
      temperature: "Karena berada di perbatasan luar yang sangat jauh dan dingin, permukaan Pluto bersuhu mencapai -230°C.",
      dayLength: "Berputar sangat pelan. Satu hari di Pluto memakan waktu sama dengan 6,4 hari di Bumi!"
    },
    emoji: "💜",
    elementGlowClass: "glow-pluto"
  }
];

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

export const SPACE_QUIZ: QuizQuestion[] = [
  {
    id: 1,
    question: "Manakah planet terbesar yang sering dijuluki 'Raja Planet' di tata surya kita?",
    options: ["Bumi", "Mars", "Jupiter", "Saturnus"],
    correctAnswerIndex: 2,
    explanation: "Betul sekali! Jupiter adalah planet terbesar. Ukurannya sangat luar biasa besar sampai semua planet lain bisa muat di dalam perut gas besarnya!"
  },
  {
    id: 2,
    question: "Planet manakah yang terkenal karena memiliki sistem cincin es raksasa yang sangat cantik?",
    options: ["Merkurius", "Saturnus", "Uranus", "Neptunus"],
    correctAnswerIndex: 1,
    explanation: "Hebat! Saturnus adalah penguasa cincin tercantik yang terbentuk dari triliunan es berkilau, debu, dan batuan luar angkasa."
  },
  {
    id: 3,
    question: "Kenapa planet Mars terlihat berwarna merah di langit luar angkasa?",
    options: ["Karena penuh dengan lava panas", "Karena permukaannya ditutupi karat besi tua", "Karena planetnya ditutupi pohon stroberi", "Matahari menyinarinya terlalu dekat"],
    correctAnswerIndex: 1,
    explanation: "Luar biasa tepat! Mars berwarna merah karena tanah pasir gurunnya ditutupi debu zat besi berkarat, seperti paku besi berkarat di rumahmu!"
  },
  {
    id: 4,
    question: "Planet apa yang dijuluki planet terpanas karena memiliki selimut awan tebal efek rumah kaca maut?",
    options: ["Merkurius", "Venus", "Bumi", "Uranus"],
    correctAnswerIndex: 1,
    explanation: "Sempurna! Venus adalah planet terpanas (suhu 460°C!) karena awan tebal gasnya menahan panas matahari sehingga udara terperangkap seperti di dalam mobil tertutup yang dijemur."
  },
  {
    id: 5,
    question: "Teman angkasa kecil kita yang bergelar 'Planet Kerdil' sejak tahun 2006 dan memiliki gambar berbentuk hati di wajahnya bernama...",
    options: ["Pluto", "Bulan", "Neptunus", "Matahari"],
    correctAnswerIndex: 0,
    explanation: "Benar sekali! Pluto si planet kerdil dicintai karena memiliki gambar es berbentuk hati raksasa bernama Tombaugh Regio di permukaannya!"
  }
];
