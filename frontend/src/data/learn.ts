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
              src: "/human%20torso.webp",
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
              src: "/subcutaeous%20fat.webp",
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
              src: "/visceral%20fat.webp",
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
              src: "/subkutan%20vs%20visceral.webp",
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
              src: "/akumulasi%20visceral.webp",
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
    isComingSoon: false,
    lessons: [
      {
        id: "lemak-putih-cokelat",
        moduleId: "jenis-lemak",
        title: "Lemak Putih vs Lemak Cokelat",
        order: 1,
        xpReward: 15,
        sections: [
          {
            id: "s1",
            type: "text",
            title: "Dua jenis utama",
            content: "Tubuh Anda menyimpan lemak dalam dua bentuk utama: lemak putih (white fat) dan lemak cokelat (brown fat). Keduanya punya peran yang berbeda dalam kesehatan dan metabolisme Anda.",
          },
          {
            id: "s2",
            type: "visual",
            visual: {
              src: "/adipocyte.webp",
              alt: "Perbandingan lemak putih dan lemak cokelat",
              caption: "Lemak putih menyimpan energi; lemak cokelat membakar energi untuk menghasilkan panas.",
              aspect: "landscape",
            },
          },
          {
            id: "s3",
            type: "text",
            title: "Lemak putih: penyimpan energi",
            content: "Lemak putih adalah jenis lemak yang paling banyak di tubuh orang dewasa. Fungsi utamanya adalah menyimpan energi dalam bentuk trigliserida, melindungi organ, dan membantu produksi hormon. Kebanyakan lemak subkutan dan viseral adalah lemak putih.",
          },
          {
            id: "s4",
            type: "text",
            title: "Lemak cokelat: pemanas tubuh",
            content: "Lemak cokelat berbeda karena ia berisi banyak mitokondria yang membakar lemak untuk menghasilkan panas (termogenesis). Ini membantu menahan suhu tubuh, terutama pada bayi dan saat terpapar dingin. Orang dewasa juga memiliki lemak cokelat dalam jumlah kecil, biasanya di sekitar leher dan bahu.",
          },
          {
            id: "s5",
            type: "reflect",
            question: "Fungsi lemak mana yang paling menurut Anda penting untuk kesehatan harian?",
            options: ["Menyimpan energi", "Menghasilkan panas", "Melindungi organ", "Produksi hormon", "Semua sama pentingnya"],
            answer: "Semua fungsi saling melengkapi — tidak ada satu yang lebih penting dari yang lain.",
          },
        ],
      },
      {
        id: "lemak-esensial",
        moduleId: "jenis-lemak",
        title: "Apa Itu Lemak Esensial?",
        order: 2,
        xpReward: 15,
        sections: [
          {
            id: "s1",
            type: "text",
            title: "Lemak yang wajib ada",
            content: "Lemak esensial adalah jumlah minimum lemak yang tubuh Anda butuhkan untuk fungsi normal, seperti produksi hormon, pelindung organ, dan pelapis saraf. Tanpa lemak esensial yang cukup, tubuh tidak bisa bekerja dengan baik.",
          },
          {
            id: "s2",
            type: "text",
            title: "Kebutuhan berbeda per jenis kelamin",
            content: "Kebutuhan lemak esensial berbeda antara pria dan wanita. Wanita membutuhkan lemak esensial lebih banyak karena fungsi reproduksi dan hormon. Tidak ada batas 'nol lemak' yang sehat — setiap tubuh membutuhkan sisa lemak esensial.",
          },
          {
            id: "s3",
            type: "reflect",
            question: "Apakah Anda pernah merasa tubuh Anda terlalu kurus atau tidak cukup lemak?",
            options: ["Pernah", "Tidak pernah", "Tidak yakin", "Tidak pernah berpikir tentangnya"],
            answer: "Kebutuhan lemak esensial tiap orang berbeda. Konsultasikan dengan tenaga medis jika Anda khawatir tentang komposisi tubuh Anda.",
          },
        ],
      },
      {
        id: "lemak-berkualitas",
        moduleId: "jenis-lemak",
        title: "Lemak Berkualitas dalam Makanan",
        order: 3,
        xpReward: 15,
        sections: [
          {
            id: "s1",
            type: "text",
            title: "Bukan semua lemak makanan sama",
            content: "Lemak dalam makanan juga berbeda-beda. Lemak tak jenuh (dari alpukat, kacang, zaitun, ikan) biasanya lebih baik untuk jantung dibanding lemak jenuh dan lemak trans. Fokus pada kualitas lemak, bukan hanya menghindari semua lemak.",
          },
          {
            id: "s2",
            type: "text",
            title: "Sumber lemak sehat",
            content: "Beberapa sumber lemak baik antara lain: alpukat, kacang-kacangan dan biji-bijian, minyak zaitun, ikan berlemak (seperti salmon), dan biji chia. Konsumsi dengan porsi yang seimbang sesuai kebutuhan kalori harian Anda.",
          },
          {
            id: "s3",
            type: "reflect",
            question: "Sumber lemak sehat mana yang sering Anda konsumsi?",
            options: ["Alpukat", "Kacang-kacangan", "Ikan", "Minyak zaitun", "Belum pernah perhatikan"],
            answer: "Menyertakan sumber lemak sehat dalam porsi seimbang mendukung kesehatan jantung dan hormon tubuh.",
          },
        ],
      },
    ],
  },
  {
    id: "metabolisme",
    title: "Metabolisme Tubuh",
    subtitle: "Bagaimana tubuh Anda memproses energi dan kalori.",
    emoji: "⚡",
    color: "bg-amber-500/10 border-amber-500/20 text-amber-400",
    isComingSoon: false,
    lessons: [
      {
        id: "apa-metabolisme",
        moduleId: "metabolisme",
        title: "Apa Itu Metabolisme?",
        order: 1,
        xpReward: 15,
        sections: [
          {
            id: "s1",
            type: "text",
            title: "Proses energi tubuh",
            content: "Metabolisme adalah semua reaksi kimia di tubuh yang mengubah makanan dan minuman menjadi energi. Energi ini digunakan untuk bernapas, memompa darah, berpikir, dan setiap aktivitas tubuh lainnya — bahkan saat Anda tidak bergerak sama sekali.",
          },
          {
            id: "s2",
            type: "visual",
            visual: {
              src: PLACEHOLDER("Ilustrasi proses metabolisme tubuh"),
              alt: "Proses metabolisme mengubah makanan menjadi energi",
              caption: "Metabolisme mengubah nutrisi menjadi energi untuk setiap fungsi tubuh.",
              aspect: "landscape",
            },
          },
          {
            id: "s3",
            type: "text",
            title: "Catabolisme dan anabolisme",
            content: "Metabolisme terbagi atas dua proses: catabolisme (mengurai nutrisi untuk melepaskan energi) dan anabolisme (membangun dan memperbaiki jaringan tubuh). Keduanya terjadi bersamaan dan saling seimbang.",
          },
          {
            id: "s4",
            type: "reflect",
            question: "Kapan Anda merasa energi tubuh Anda paling tinggi?",
            options: ["Pagi hari", "Siang hari", "Sore hari", "Malam hari", "Bervariasi setiap hari"],
            answer: "Pola energi tiap orang berbeda tergantung tidur, makanan, dan aktivitas harian.",
          },
        ],
      },
      {
        id: "bmr-tdee",
        moduleId: "metabolisme",
        title: "BMR dan TDEE",
        order: 2,
        xpReward: 15,
        sections: [
          {
            id: "s1",
            type: "text",
            title: "BMR: energi dasar",
            content: "BMR (Basal Metabolic Rate) adalah jumlah kalori yang dibakar tubuh saat istirahat total hanya untuk menjaga fungsi vital, seperti bernapas dan detak jantung. Ini merupakan sebagian besar dari total kalori yang Anda keluarkan setiap hari.",
          },
          {
            id: "s2",
            type: "text",
            title: "TDEE: total energi harian",
            content: "TDEE (Total Daily Energy Expenditure) adalah total kalori yang Anda keluarkan dalam satu hari, mencakup BMR, aktivitas fisik, dan efek termogenesis makanan. TDEE lebih tinggi dari BMR karena termasuk gerakan dan aktivitas sehari-hari.",
          },
          {
            id: "s3",
            type: "reflect",
            question: "Apa yang paling mempengaruhi energi Anda dalam sehari?",
            options: ["Tidur", "Makanan", "Aktivitas fisik", "Stres", "Semua di atas"],
            answer: "Semua faktor saling terhubung dalam menentukan energi dan metabolisme harian Anda.",
          },
        ],
      },
      {
        id: "faktor-metabolisme",
        moduleId: "metabolisme",
        title: "Faktor yang Mempengaruhi Metabolisme",
        order: 3,
        xpReward: 15,
        sections: [
          {
            id: "s1",
            type: "text",
            title: "Apa yang mengatur kecepatan?",
            content: "Kecepatan metabolisme dipengaruhi oleh usia, jenis kelamin, komposisi tubuh (jumlah otot vs lemak), genetika, aktivitas fisik, dan pola tidur. Otot lebih banyak biasanya meningkatkan kalori yang dibakar saat istirahat.",
          },
          {
            id: "s2",
            type: "text",
            title: "Mitos umum",
            content: "Metabolisme 'lambat' tidak selalu menyebabkan penumpukan lemak, dan metabolisme 'cepat' bukan jaminan tubuh ramping. Total kalori masuk versus keluar, seiring waktu, adalah yang menentukan komposisi tubuh.",
          },
          {
            id: "s3",
            type: "reflect",
            question: "Satu kebiasaan yang ingin Anda tingkatkan untuk mendukung metabolisme?",
            options: ["Olahraga teratur", "Tidur cukup", "Makan protein cukup", "Minum air lebih banyak", "Semua di atas"],
            answer: "Kombinasi kebiasaan sehat yang konsisten memberikan dampak terbaik terhadap metabolisme dan kesehatan tubuh.",
          },
        ],
      },
    ],
  },
  {
    id: "penumpukan-lemak",
    title: "Penumpukan Lemak",
    subtitle: "Mengapa dan bagaimana lemak menumpuk di tubuh.",
    emoji: "📈",
    color: "bg-rose-500/10 border-rose-500/20 text-rose-400",
    isComingSoon: false,
    lessons: [
      {
        id: "kalori-surplus-defisit",
        moduleId: "penumpukan-lemak",
        title: "Kalori Masuk vs Kalori Keluar",
        order: 1,
        xpReward: 15,
        sections: [
          {
            id: "s1",
            type: "text",
            title: "Seimbang atau tidak?",
            content: "Lemak menumpuk ketika energi yang masuk dari makanan dan minuman secara konsisten melebihi energi yang digunakan tubuh untuk aktivitas harian. Ini disebut surplus kalori. Sebaliknya, defisit kalori terjadi ketika energi keluar lebih dari energi masuk.",
          },
          {
            id: "s2",
            type: "visual",
            visual: {
              src: PLACEHOLDER("Visualisasi surplus dan defisit kalori"),
              alt: "Surplus dan defisit kalori",
              caption: "Energi yang tidak terpakai disimpan tubuh sebagai lemak.",
              aspect: "landscape",
            },
          },
          {
            id: "s3",
            type: "text",
            title: "Proses bertahap",
            content: "Penumpukan lemak tidak terjadi semalam. Ini adalah proses bertahap yang terjadi berbulan-bulan atau bertahun-tahun berdasarkan pola kesehatan sehari-hari. Perubahan kecil dan konsisten lebih berkelanjutan dari perubahan drastis.",
          },
          {
            id: "s4",
            type: "reflect",
            question: "Apa yang paling sering membuat Anda mengonsumsi kalori lebih dari kebutuhan?",
            options: ["Camilan", "Minuman manis", "Porsi besar", "Makan malam terlalu larut", "Tidak yakin"],
            answer: "Sadarilah pola konsumsi Anda tanpa menghakimi diri sendiri — kesadaran adalah langkah awal perubahan.",
          },
        ],
      },
      {
        id: "hormon-lemak",
        moduleId: "penumpukan-lemak",
        title: "Peran Hormon dalam Penumpukan Lemak",
        order: 2,
        xpReward: 15,
        sections: [
          {
            id: "s1",
            type: "text",
            title: "Insulin dan penyimpanan",
            content: "Insulin adalah hormon yang membantu sel menerima glukosa dari darah untuk energi. Ketika glukosa berlebih, insulin juga mengarahkan energi simpan sebagai lemak. Pola makan yang konsisten membantu menjaga stabilitas insulin.",
          },
          {
            id: "s2",
            type: "text",
            title: "Stres dan kortisol",
            content: "Stres berkelanjutan meningkatkan kortisol, hormon yang bisa menggerakkan penyimpanan lemak, terutama di area perut. Mengelola stres dengan tidur cukup, relaksasi, dan aktivitas fisik mendukung kesehatan komposisi tubuh.",
          },
          {
            id: "s3",
            type: "reflect",
            question: "Kapan Anda biasanya merasa stres dan cenderung mengonsumsi makanan lebih banyak?",
            options: ["Saat bekerja", "Saat malam hari", "Saat bersosial", "Saat merasa sedih", "Tidak ada pola tertentu"],
            answer: "Mengenali pemicu stres membantu Anda memilih respons yang lebih sehat daripada mengonsumsi makanan secara tak disengaja.",
          },
        ],
      },
      {
        id: "pola-penumpukan",
        moduleId: "penumpukan-lemak",
        title: "Di Mana Lemak Menumpuk?",
        order: 3,
        xpReward: 15,
        sections: [
          {
            id: "s1",
            type: "text",
            title: "Penyebaran berbeda tiap orang",
            content: "Penyebaran lemak di tubuh dipengaruhi genetika, jenis kelamin, usia, dan hormon. Beberapa orang cenderung menyimpan lemak di perut, sementara yang lain di paha atau pinggul. Tidak ada cara untuk memilih di mana lemak akan hilang terlebih dahulu (spot reduction adalah mitos).",
          },
          {
            id: "s2",
            type: "text",
            title: "Lemak viseral lebih penting",
            content: "Lemak viseral di sekitar organ dalam biasanya lebih berkaitan dengan risiko kesehatan dibanding lemak subkutan di bawah kulit. Fokus pada kebiasaan sehat secara keseluruhan, bukan hanya ukuran satu bagian tubuh.",
          },
          {
            id: "s3",
            type: "reflect",
            question: "Bagian tubuh mana yang paling Anda perhatikan terkait lemak?",
            options: ["Perut", "Paha", "Pinggul", "Lengan", "Semua bagian"],
            answer: "Setiap orang menyebarkan lemak secara berbeda — fokus pada kesehatan keseluruhan tubuh, bukan satu bagian saja.",
          },
        ],
      },
    ],
  },
  {
    id: "mengurangi-lemak",
    title: "Mengurangi Lemak dengan Sehat",
    subtitle: "Pendekatan berkelanjutan untuk mengelola komposisi tubuh.",
    emoji: "✨",
    color: "bg-violet-500/10 border-violet-500/20 text-violet-400",
    isComingSoon: false,
    lessons: [
      {
        id: "defisit-berkelanjutan",
        moduleId: "mengurangi-lemak",
        title: "Defisit Kalori yang Berkelanjutan",
        order: 1,
        xpReward: 15,
        sections: [
          {
            id: "s1",
            type: "text",
            title: "Dasar pengurangan lemak",
            content: "Untuk mengurangi lemak tubuh, Anda perlu menciptakan defisit kalori — mengeluarkan lebih banyak energi daripada yang Anda konsumsi. Defisit yang kecil dan konsisten (bukan ekstrem) lebih berkelanjutan dan ramah tubuh dalam jangka panjang.",
          },
          {
            id: "s2",
            type: "text",
            title: "Jangan terlalu ekstrem",
            content: "Defisit kalori yang terlalu besar bisa menyebabkan otot menurun, kelelahan, dan sulit dijaga. Target defisit kecil (misal 300-500 kalori per hari) dengan kombinasi pengurangan asupan dan peningkatan aktivitas fisik.",
          },
          {
            id: "s3",
            type: "reflect",
            question: "Pendekatan mana yang paling sesuai dengan gaya hidup Anda?",
            options: ["Mengurangi porsi makanan", "Menambah aktivitas fisik", "Keduanya secara bertahap", "Belum yakin", "Tidak ingin berubah sekarang"],
            answer: "Pendekatan bertahap yang disesuaikan dengan gaya hidup Anda paling mudah dipertahankan dalam jangka panjang.",
          },
        ],
      },
      {
        id: "gizi-seimbang",
        moduleId: "mengurangi-lemak",
        title: "Gizi Seimbang",
        order: 2,
        xpReward: 15,
        sections: [
          {
            id: "s1",
            type: "text",
            title: "Protein untuk otot",
            content: "Protein membantu menjaga massa otot saat Anda dalam defisit kalori. Sumber protein seperti ikan, ayam, telur, tahu, tempe, dan kacang-kacangan mendukung komposisi tubuh yang sehat saat mengurangi lemak.",
          },
          {
            id: "s2",
            type: "text",
            title: "Serat dan sayur",
            content: "Sayur dan buah kaya serat membantu Anda merasa kenyang lebih lama dengan kalori lebih sedikit. Isi setengah piring Anda dengan sayur berbagai warna untuk nutrisi dan kepuasan makan.",
          },
          {
            id: "s3",
            type: "reflect",
            question: "Sumber protein favorit Anda yang sering dikonsumsi?",
            options: ["Ayam", "Ikan", "Tahu/Tempe", "Telur", "Kacang-kacangan"],
            answer: "Sumber protein bervariasi memberikan asupan asam amino lengkap dan mendukung otot serta komposisi tubuh.",
          },
        ],
      },
      {
        id: "aktivitas-fisik",
        moduleId: "mengurangi-lemak",
        title: "Aktivitas Fisik dan Otot",
        order: 3,
        xpReward: 15,
        sections: [
          {
            id: "s1",
            type: "text",
            title: "Geraklah teratur",
            content: "Aktivitas fisik teratur — berjalan, berjalan kaki, olahraga ringan, atau latihan beban — membantu membakar kalori dan menjaga otot. Otot yang lebih banyak meningkatkan kalori yang dibakar tubuh saat istirahat.",
          },
          {
            id: "s2",
            type: "text",
            title: "Latihan beban",
            content: "Latihan kekuatan (resistance training) seperti memikul beban atau menggunakan berat tubuh membantu membangun dan memelihara otot. Ini penting saat mengurangi lemak agar otot tetap terjaga.",
          },
          {
            id: "s3",
            type: "reflect",
            question: "Aktivitas fisik mana yang paling Anda nikmati?",
            options: ["Berjalan kaki", "Olahraga ringan", "Latihan beban", "Bersepeda", "Belum menemukan yang disukai"],
            answer: "Pilih aktivitas yang Anda nikmati agar lebih mudah dilakukan secara konsisten setiap minggu.",
          },
        ],
      },
      {
        id: "tidur-stres",
        moduleId: "mengurangi-lemak",
        title: "Tidur dan Manajemen Stres",
        order: 4,
        xpReward: 15,
        sections: [
          {
            id: "s1",
            type: "text",
            title: "Tidur mempengaruhi hormon",
            content: "Kurang tidur mengganggu hormon nafsu makan (ghrelin dan leptin), membuat Anda merasa lebih lapar dan cenderung mengonsumsi makanan berkalori tinggi. Tidur 7-9 jam per malam mendukung pengelolaan berat badan yang sehat.",
          },
          {
            id: "s2",
            type: "text",
            title: "Stres dan makanan emosional",
            content: "Stres berkelanjutan bisa memicu keinginan makan makanan manis dan berlemak. Manajemen stres dengan relaksasi, hobi, atau berbicara dengan orang terdekat membantu menjaga pola makan yang sehat.",
          },
          {
            id: "s3",
            type: "reflect",
            question: "Apa yang paling membantu Anda tidur lebih nyenyak?",
            options: ["Menghindari layar sebelum tidur", "Tidur teratur", "Minuman hangat", "Membaca atau meditasi", "Belum yakin"],
            answer: "Rutin tidur yang konsisten dan lingkungan tidur yang nyaman mendukung kualitas tidur dan hormon kesehatan tubuh.",
          },
        ],
      },
    ],
  },
  {
    id: "otot-dan-pemulihan",
    title: "Otot, Istirahat, dan Nutrisi",
    subtitle: "Bagaimana otot terbentuk, mengapa istirahat penting, dan peran diet.",
    emoji: "💪",
    color: "bg-sky-500/10 border-sky-500/20 text-sky-400",
    isComingSoon: false,
    lessons: [
      {
        id: "otot-terbentuk",
        moduleId: "otot-dan-pemulihan",
        title: "Bagaimana Otot Terbentuk?",
        order: 1,
        xpReward: 15,
        sections: [
          {
            id: "s1",
            type: "text",
            title: "Otot tumbuh karena beban",
            content: "Otot tidak membesar hanya karena sering berolahraga. Otot membesar ketika diberi beban yang cukup berat, sehingga serat ototnya mengalami kerusakan kecil saat latihan. Tubuh kemudian memperbaiki serat itu dan membuatnya sedikit lebih kuat untuk menghadapi beban serupa berikutnya.",
          },
          {
            id: "s2",
            type: "text",
            title: "Beban yang bertambah bertahap",
            content: "Agar otot terus berkembang, beban, jumlah repetisi, atau intensitas latihan perlu ditingkatkan secara bertahap. Jika beban yang sama terus dipakai, tubuh cepat beradaptasi dan pertumbuhan melambat.",
          },
          {
            id: "s3",
            type: "text",
            title: "Peran protein",
            content: "Setelah latihan, tubuh membutuhkan bahan baku untuk memperbaiki serat otot. Protein menyediakan asam amino untuk proses ini. Asupan protein yang cukup sepanjang hari lebih penting daripada menumpuknya dalam satu kali makan.",
          },
          {
            id: "s4",
            type: "reflect",
            question: "Menurut Anda, apa yang paling menentukan otot bertambah besar?",
            options: ["Lama waktu di gym", "Beban yang meningkat secara bertahap", "Banyaknya repetisi kecil setiap hari", "Suplemen saja"],
            answer: "Beban yang meningkat secara bertahap adalah kuncinya. Durasi dan nutrisi membantu, tetapi rangsangan beban yang makin berat yang mendorong otot untuk tumbuh.",
          },
        ],
      },
      {
        id: "istirahat-pemulihan",
        moduleId: "otot-dan-pemulihan",
        title: "Mengapa Istirahat Itu Penting?",
        order: 2,
        xpReward: 15,
        sections: [
          {
            id: "s1",
            type: "text",
            title: "Pertumbuhan terjadi saat pulih",
            content: "Latihan adalah rangsangan, bukan tempat otot tumbuh. Pertumbuhan terjadi saat tubuh pulih. Jika latihan terus dilakukan tanpa jeda, perbaikan tidak sempat selesai dan risiko cedera serta kelelahan meningkat.",
          },
          {
            id: "s2",
            type: "text",
            title: "Tidur dan hormon",
            content: "Tidur nyenyak membantu pelepasan hormon pertumbuhan dan mendukung perbaikan jaringan. Kurang tidur meningkatkan hormon stres (kortisol) dan menurunkan performa latihan berikutnya. Kebanyakan orang dewasa dianjurkan tidur 7 sampai 9 jam per malam.",
          },
          {
            id: "s3",
            type: "text",
            title: "Jadwal istirahat",
            content: "Kelompok otot yang sama umumnya membutuhkan sekitar 48 jam untuk pulih sebelum dilatih berat lagi. Satu atau dua hari istirahat aktif dalam seminggu, misalnya jalan santai atau peregangan ringan, membantu tubuh pulih tanpa kehilangan kebiasaan.",
          },
          {
            id: "s4",
            type: "reflect",
            question: "Tanda apa yang menunjukkan Anda perlu istirahat lebih?",
            options: ["Performa latihan terus turun", "Nyeri otot yang tidak kunjung hilang", "Sulit tidur atau sering lelah", "Semua benar"],
            answer: "Performa yang turun, nyeri yang bertahan lama, dan sulit tidur adalah tanda tubuh kelelahan. Yang perlu ditambah saat itu adalah istirahat, bukan latihan.",
          },
        ],
      },
      {
        id: "nutrisi-otot",
        moduleId: "otot-dan-pemulihan",
        title: "Nutrisi untuk Otot dan Pemulihan",
        order: 3,
        xpReward: 15,
        sections: [
          {
            id: "s1",
            type: "text",
            title: "Energi untuk membangun otot",
            content: "Membangun otot membutuhkan energi yang cukup. Jika kalori terlalu sedikit, tubuh lebih sulit membangun otot dan bisa ikut memecah jaringan otot. Saat menurunkan lemak, defisit kalori yang sedang dengan protein tinggi membantu mempertahankan otot.",
          },
          {
            id: "s2",
            type: "text",
            title: "Kebutuhan protein",
            content: "Untuk orang yang rutin berlatih beban, rekomendasi umum berada di kisaran 1,6 sampai 2,2 gram protein per kilogram berat badan per hari. Sumber protein seperti telur, ikan, ayam, tempe, tahu, dan susu membantu memenuhinya.",
          },
          {
            id: "s3",
            type: "text",
            title: "Karbohidrat dan lemak",
            content: "Karbohidrat mengisi energi untuk latihan dan membantu memulihkan cadangan energi otot. Lemak sehat dibutuhkan untuk hormon dan kesehatan secara umum, jadi tidak perlu dihapus dari menu.",
          },
          {
            id: "s4",
            type: "reflect",
            question: "Dalam sehari, protein sebaiknya bagaimana?",
            options: ["Dimakan sekaligus dalam porsi besar", "Dibagi dalam beberapa kali makan", "Dihindari sebelum latihan", "Hanya dari suplemen"],
            answer: "Membagi protein dalam beberapa kali makan sepanjang hari membantu tubuh terus memiliki bahan untuk memperbaiki otot.",
          },
        ],
      },
    ],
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
