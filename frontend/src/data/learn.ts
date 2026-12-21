import { LearningModule, LearningLesson } from "@/types";

const PLACEHOLDER = (label: string, color = "131a23") =>
  `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="260" viewBox="0 0 400 260"><rect fill="#${color}" width="400" height="260" rx="12"/><text x="50%" y="55%" font-family="system-ui, sans-serif" font-size="15" fill="#94a3b8" text-anchor="middle" dominant-baseline="middle">Ilustrasi: ${label}</text><text x="50%" y="68%" font-family="system-ui, sans-serif" font-size="11" fill="#64748b" text-anchor="middle">Placeholder — diganti hasil generasi AI</text></svg>`;

export const LEARNING_MODULES: LearningModule[] = [
  {
    id: "mengenal-lemak",
    title: "Mengenal Lemak Tubuh",
    subtitle: "Apa itu lemak, fungsi, dan jenis-jenisnya dalam tubuh.",
    emoji: "🫀",
    color: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
    isComingSoon: false,
    lessons: [
      {
        id: "lemak-apa",
        moduleId: "mengenal-lemak",
        title: "Apa Itu Lemak Tubuh?",
        order: 1,
        xpReward: 15,
        sections: [
          {
            id: "s1",
            type: "text",
            title: "Lemak tubuh dalam sederhana",
            content: "Lemak tubuh (jaringan lemak / adipose tissue) adalah penyimpan energi alami tubuh dalam bentuk trigliserida. Ini adalah bagian normal dari setiap tubuh manusia — tidak ada orang yang sepenuhnya tidak memiliki lemak.",
          },
          {
            id: "s2",
            type: "visual",
            visual: {
              src: "/human torso.webp",
              alt: "Overview anatomi tubuh",
              caption: "Tubuh menyimpan lemak sebagai cadangan energi yang aman.",
              aspect: "landscape",
            },
          },
          {
            id: "s3",
            type: "text",
            title: "Fakta penting",
            content: "Lemak bukan musuh. Tubuh membutuhkan jumlah lemak yang cukup untuk fungsi harian, perlindungan organ, dan produksi hormon. Masalah timbul ketika jumlahnya berlebihan secara berkelanjutan.",
          },
          {
            id: "s4",
            type: "reflect",
            question: "Berapa persen tubuh Anda yang menurut Anda terdiri dari lemak?",
            options: ["Kurang dari 15%", "15-25%", "25-35%", "Lebih dari 35%", "Tidak yakin"],
            answer: "Semua jawaban normal — ada variasi individu yang besar.",
          },
        ],
      },
      {
        id: "lemak-fungsi",
        moduleId: "mengenal-lemak",
        title: "Apa Fungsi Lemak bagi Tubuh?",
        order: 2,
        xpReward: 15,
        sections: [
          {
            id: "s1",
            type: "text",
            title: "Lemak bekerja untuk Anda",
            content: "Lemak memiliki beberapa fungsi penting: menyimpan energi untuk waktu sulit, menahan suhu tubuh, melindungi organ dalam dari benturan, membantu penyerapan vitamin A, D, E, dan K, serta berperan dalam produksi hormon.",
          },
          {
            id: "s2",
            type: "visual",
            visual: {
              src: "/penyimpanan.webp",
              alt: "Fungsi lemak tubuh",
              caption: "Lemak menyimpan energi, menahan suhu, dan melindungi organ.",
              aspect: "landscape",
            },
          },
          {
            id: "s3",
            type: "text",
            title: "Fakta penting",
            content: "Lemak juga berperan sebagai organ endokrin — ia menghasilkan hormon seperti leptin yang memberi tahu otak saat Anda sudah kenyang, membantu mengatur nafsu makan.",
          },
          {
            id: "s4",
            type: "reflect",
            question: "Fungsi lemak mana yang paling baru Anda ketahui hari ini?",
            options: ["Menyimpan energi", "Menahan suhu tubuh", "Melindungi organ", "Produksi hormon", "Semua sama pentingnya"],
            answer: "Semua fungsi saling melengkapi untuk menjaga tubuh tetap sehat.",
          },
        ],
      },
      {
        id: "lemak-subcutaneous",
        moduleId: "mengenal-lemak",
        title: "Apa Itu Subcutaneous Fat?",
        order: 3,
        xpReward: 15,
        sections: [
          {
            id: "s1",
            type: "text",
            title: "Lemak di bawah kulit",
            content: "Lemak subkutan adalah lemak yang berlapis tepat di bawah kulit. Ini adalah jenis lemak yang bisa Anda jempu dan lihat dari luar, misalnya di perut, paha, atau lengan atas.",
          },
          {
            id: "s2",
            type: "visual",
            visual: {
              src: "/subcutaeous fat.webp",
              alt: "Lemak subkutan di bawah kulit",
              caption: "Lemak subkutan terletak di bawah kulit, bukan di dalam organ.",
              aspect: "landscape",
            },
          },
          {
            id: "s3",
            type: "explore",
            title: "Jelajahi area tubuh",
            hotspots: [
              { id: "h1", label: "Di bawah kulit", content: "Lemak subkutan berlapis di bawah lapisan kulit dan di atas otot.", x: 40, y: 50 },
              { id: "h2", label: "Melindungi otot", content: "Lapisan ini membekarkan dan melindungi otot serta tulang dari benturan ringan.", x: 65, y: 60 },
            ],
          },
          {
            id: "s4",
            type: "text",
            title: "Fakta penting",
            content: "Lemak subkutan dalam jumlah moderat biasanya tidak berbahaya dan bahkan bermanfaat — ia melindungi tulang, otot, dan membantu menahan suhu tubuh. Masalah bisa muncul jika jumlahnya sangat berlebihan.",
          },
          {
            id: "s5",
            type: "reflect",
            question: "Di bagian tubuh mana Anda biasanya merasa ada lemak subkutan?",
            options: ["Perut", "Paha", "Lengan atas", "Pinggul", "Berbagai tempat"],
            answer: "Penyebaran lemak subkutan berbeda-beda untuk setiap orang tergantung genetika dan kebiasaan.",
          },
        ],
      },
      {
        id: "lemak-visceral",
        moduleId: "mengenal-lemak",
        title: "Apa Itu Visceral Fat?",
        order: 4,
        xpReward: 15,
        sections: [
          {
            id: "s1",
            type: "text",
            title: "Lemak di dalam perut",
            content: "Lemak viseral adalah lemak yang berada di dalam rongga perut, mengelilingi organ dalam seperti hati, usus, dan pankreas. Jenis ini tidak bisa dijempu atau dilihat langsung dari luar tubuh.",
          },
          {
            id: "s2",
            type: "visual",
            visual: {
              src: "/visceral fat.webp",
              alt: "Lemak viseral di sekitar organ dalam",
              caption: "Lemak viseral mengelilingi organ dalam di rongga perut.",
              aspect: "landscape",
            },
          },
          {
            id: "s3",
            type: "explore",
            title: "Jelajahi organ dalam",
            hotspots: [
              { id: "h1", label: "Di sekitar hati", content: "Lemak viseral bisa menumpuk di sekitar hati dan memengaruhi fungsi metaboliknya.", x: 45, y: 45 },
              { id: "h2", label: "Di sekitar usus", content: "Lemak ini juga mengelilingi usus dan organ perut lainnya.", x: 60, y: 55 },
            ],
          },
          {
            id: "s4",
            type: "text",
            title: "Fakta penting",
            content: "Jumlah kecil lemak viseral adalah normal — ia melindungi organ dalam dari guncangan. Risiko kesehatan biasanya berkaitan dengan jumlah yang berlebihan secara berkelanjutan, bukan keberadaan lemak itu sendiri.",
          },
          {
            id: "s5",
            type: "reflect",
            question: "Apakah Anda tahu perbedaan lemak yang terlihat dari luar dan lemak di dalam tubuh?",
            options: ["Tahu, cukup jelas", "Sedikit tahu", "Belum tahu", "Tidak yakin"],
            answer: "Lemak subkutan terlihat di luar; lemak viseral ada di dalam, mengelilingi organ.",
          },
        ],
      },
      {
        id: "lemak-perbedaan",
        moduleId: "mengenal-lemak",
        title: "Apa Perbedaan Subcutaneous dan Visceral Fat?",
        order: 5,
        xpReward: 15,
        sections: [
          {
            id: "s1",
            type: "visual",
            visual: {
              src: "/subkutan vs visceral.webp",
              alt: "Perbandingan dua jenis lemak",
              caption: "Dua jenis lemak dengan lokasi dan ciri yang berbeda.",
              aspect: "landscape",
            },
          },
          {
            id: "s2",
            type: "text",
            title: "Dua jenis, satu tubuh",
            content: "Keduanya adalah lemak tubuh, tetapi berbeda lokasi dan ciri khas:\n\n• Subcutaneous: di bawah kulit, bisa dijempu, dilihat dari luar, pelindung otot & tulang.\n• Visceral: di dalam perut, mengelilingi organ dalam, tidak terlihat dari luar, melindungi organ dari guncangan.\n\nKeduanya normal dalam jumlah yang seimbang. Tidak ada jenis yang \"buruk\" secara absolut.",
          },
          {
            id: "s3",
            type: "reflect",
            question: "Salah satu hal yang paling mengesankan tentang kedua jenis lemak ini?",
            options: ["Keduanya punya fungsi", "Tidak semua lemak terlihat", "Tubuh selaras mengatur lemak", "Setiap orang berbeda"],
            answer: "Tubuh Anda mengatur keduanya secara alami — konsistensi kebiasaan sehat lebih penting dari angka sempurna.",
          },
        ],
      },
      {
        id: "lemak-menumpuk",
        moduleId: "mengenal-lemak",
        title: "Mengapa Lemak Bisa Menumpuk?",
        order: 6,
        xpReward: 15,
        sections: [
          {
            id: "s1",
            type: "text",
            title: "Energi masuk vs energi keluar",
            content: "Lemak menumpuk ketika energi yang masuk dari makanan dan minuman lebih banyak dari energi yang digunakan tubuh untuk aktivitas harian, secara berkelanjutan dan bertahap. Ini tidak terjadi semalam.",
          },
          {
            id: "s2",
            type: "visual",
            visual: {
              src: PLACEHOLDER("Visualisasi penumpukan lemak seiring waktu"),
              alt: "Penumpukan lemak seiring waktu",
              caption: "Lemak menumpuk bertahap, bukan dalam satu hari.",
              aspect: "landscape",
            },
          },
          {
            id: "s3",
            type: "text",
            title: "Fakta penting",
            content: "Banyak faktor berpengaruh: asupan kalori, aktivitas fisik, kualitas tidur, stres, genetika, dan usia. Tidak ada satu faktor yang bisa ditunggung semuanya — dan tidak ada satu orang yang 'bersalah' atas lemak tubuhnya.",
          },
          {
            id: "s4",
            type: "reflect",
            question: "Satu kebiasaan kecil yang ingin Anda pertahankan untuk kesehatan tubuh?",
            options: ["Tidur cukup", "Berjalan lebih sering", "Makan lebih banyak sayur", "Minum air lebih banyak", "Semua di atas"],
            answer: "Kebiasaan kecil yang konsisten memberikan dampak lebih besar dari upaya besar tapi tidak sostenibel.",
          },
        ],
      },
    ],
  },
  {
    id: "jenis-lemak",
    title: "Jenis-Jenis Lemak",
    subtitle: "Mengenal berbagai jenis lemak dan karakteristik masing-masing.",
    emoji: "🔬",
    color: "bg-teal-500/10 border-teal-500/20 text-teal-400",
    isComingSoon: true,
    lessons: [],
  },
  {
    id: "metabolisme",
    title: "Metabolisme Tubuh",
    subtitle: "Bagaimana tubuh Anda memproses energi dan kalori.",
    emoji: "⚡",
    color: "bg-amber-500/10 border-amber-500/20 text-amber-400",
    isComingSoon: true,
    lessons: [],
  },
  {
    id: "penumpukan-lemak",
    title: "Penumpukan Lemak",
    subtitle: "Mengapa dan bagaimana lemak menumpuk di tubuh.",
    emoji: "📈",
    color: "bg-rose-500/10 border-rose-500/20 text-rose-400",
    isComingSoon: true,
    lessons: [],
  },
  {
    id: "mengurangi-lemak",
    title: "Mengurangi Lemak dengan Sehat",
    subtitle: "Pendekatan berkelanjutan untuk mengelola komposisi tubuh.",
    emoji: "✨",
    color: "bg-violet-500/10 border-violet-500/20 text-violet-400",
    isComingSoon: true,
    lessons: [],
  },
];

export const LEARNING_CATEGORIES = LEARNING_MODULES.map((m) => ({
  id: m.id,
  title: m.title,
  subtitle: m.subtitle,
  emoji: m.emoji,
  color: m.color,
  lessonCount: m.lessons.length,
  isComingSoon: m.isComingSoon ?? false,
}));

export function findModuleById(id: string): LearningModule | undefined {
  return LEARNING_MODULES.find((m) => m.id === id);
}

export function findLessonById(moduleId: string, lessonId: string): LearningLesson | undefined {
  const mod = findModuleById(moduleId);
  if (!mod) return undefined;
  return mod.lessons.find((l) => l.id === lessonId);
}

export function getOrderedLessons(moduleId: string): LearningLesson[] {
  const mod = findModuleById(moduleId);
  if (!mod) return [];
  return [...mod.lessons].sort((a, b) => a.order - b.order);
}

export function getNextLessonId(moduleId: string, currentLessonId: string): string | undefined {
  const lessons = getOrderedLessons(moduleId);
  const idx = lessons.findIndex((l) => l.id === currentLessonId);
  if (idx < 0 || idx === lessons.length - 1) return undefined;
  return lessons[idx + 1].id;
}

export function getPrevLessonId(moduleId: string, currentLessonId: string): string | undefined {
  const lessons = getOrderedLessons(moduleId);
  const idx = lessons.findIndex((l) => l.id === currentLessonId);
  if (idx <= 0) return undefined;
  return lessons[idx - 1].id;
}

export function isLastLesson(moduleId: string, lessonId: string): boolean {
  const lessons = getOrderedLessons(moduleId);
  if (lessons.length === 0) return true;
  return lessons[lessons.length - 1].id === lessonId;
}
