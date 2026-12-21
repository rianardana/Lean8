import { DashboardData, DailyLogData, WeightLogData, UserSettingsData, AiReviewData, MealLogData, FoodItemData, WorkoutLogData, FastData, EtaInsightData, ProgramEnrollmentData, ProgressPhotoData, BodyMeasurementData, WeeklyRecapData, WeeklyTargetData, QuestBoardData, QuestClaimData, ProgressCalendarData, ReflectionData, AIConversationData, AIMessageData, LearningProgressData, LearningProgressList } from "@/types";
import { wibDate } from "@/lib/time";
import { firebaseAuth } from "@/lib/firebase";

async function getAuthToken(): Promise<string | null> {
  const user = firebaseAuth.currentUser;
  if (!user) return null;
  try {
    return await user.getIdToken();
  } catch {
    return null;
  }
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const token = await getAuthToken();
  const headers: Record<string, string> = { "Content-Type": "application/json", ...(options?.headers as Record<string, string> | undefined) };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(url, { ...options, headers, cache: "no-store" });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    const err = new Error(`API ${url} failed: ${res.status}${detail ? ` - ${detail}` : ""}`) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }
  return res.json();
}

export const api = {
  async getDashboard(): Promise<DashboardData> {
    const data = await request<{ user: { name: string; currentWeight: number; targetWeight: number; initialWeight: number; heightCm: number; goal: string; xp?: number; level?: number }; stats: { currentWeight: number; targetWeight: number; progressPercent: number; dayNumber: number; eta?: { etaDays: number; etaDate: string } | null } }>(`/api/dashboard`);
    return {
      currentWeight: data.stats.currentWeight,
      targetWeight: data.stats.targetWeight,
      startingWeight: data.user.initialWeight,
      progressPercentage: data.stats.progressPercent,
      activeDays: data.stats.dayNumber,
      heightCm: data.user.heightCm,
      goal: (data.user.goal === "bulk" ? "bulk" : "cut") as "cut" | "bulk",
      etaDays: data.stats.eta?.etaDays ?? null,
      etaDate: data.stats.eta?.etaDate ?? null,
      xp: data.user.xp ?? 0,
      level: data.user.level ?? 1,
    };
  },

  async getDaily(date: string): Promise<DailyLogData> {
    return request<DailyLogData>(`/api/daily?date=${date}`);
  },

  async analyzeFoodPhoto(imageBase64: string): Promise<{ name: string; serving: string; calories: number; protein: number; carbs: number; fat: number }> {
    return request(`/api/ai/food-photo`, { method: "POST", body: JSON.stringify({ image: imageBase64 }) });
  },

  async saveDaily(log: DailyLogData): Promise<DailyLogData> {
    return request<DailyLogData>(`/api/daily`, { method: "POST", body: JSON.stringify(log) });
  },

  async quickLogHabit(habit: keyof Pick<DailyLogData, "workout" | "ifCompleted" | "proteinCompleted" | "waterCompleted" | "sleepCompleted" | "noSnack">): Promise<DailyLogData> {
    return request<DailyLogData>(`/api/daily`, { method: "PATCH", body: JSON.stringify({ habit }) });
  },

  async getWeights(): Promise<WeightLogData[]> {
    return request<WeightLogData[]>(`/api/weight`);
  },

  async getProgressPhotos(): Promise<ProgressPhotoData[]> {
    return request<ProgressPhotoData[]>(`/api/progress-photos`);
  },

  async addProgressPhoto(image: string, date?: string): Promise<ProgressPhotoData> {
    return request<ProgressPhotoData>(`/api/progress-photos`, { method: "POST", body: JSON.stringify({ image, date }) });
  },

  async deleteProgressPhoto(id: number): Promise<void> {
    await request(`/api/progress-photos?id=${id}`, { method: "DELETE" });
  },

  async getMeasurements(): Promise<BodyMeasurementData[]> {
    return request<BodyMeasurementData[]>(`/api/measurements`);
  },

  async logMeasurement(m: BodyMeasurementData): Promise<BodyMeasurementData> {
    return request<BodyMeasurementData>(`/api/measurements`, { method: "POST", body: JSON.stringify(m) });
  },

  async getWeeklyRecap(): Promise<WeeklyRecapData> {
    return request<WeeklyRecapData>(`/api/ai/weekly`);
  },

  async getWeeklyTarget(weekStart?: string): Promise<WeeklyTargetData> {
    const qs = weekStart ? `?weekStart=${encodeURIComponent(weekStart)}` : "";
    return request<WeeklyTargetData>(`/api/weekly-target${qs}`);
  },

  async getQuests(): Promise<QuestBoardData> {
    return request<QuestBoardData>(`/api/quests`);
  },

  async claimQuest(id: string): Promise<QuestClaimData> {
    return request<QuestClaimData>(`/api/quests`, { method: "POST", body: JSON.stringify({ id }) });
  },

  async saveWeeklyTarget(payload: {
    weekStart?: string;
    workoutSessions?: number;
    fastSessions?: number;
    fastMinHours?: number;
    activeDays?: number;
    reminderEnabled?: boolean;
  }): Promise<WeeklyTargetData> {
    return request<WeeklyTargetData>(`/api/weekly-target`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async getStats(): Promise<{ streak: number; reflectionStreak: number; days: { date: string; count: number }[] }> {
    return request(`/api/stats`);
  },

  async getProgressCalendar(): Promise<ProgressCalendarData> {
    return request<ProgressCalendarData>(`/api/progress-calendar`);
  },

  async chatCoach(messages: { role: 'user' | 'assistant'; content: string }[], conversationId?: number): Promise<{ reply: string; conversationId: number; history: { role: string; content: string }[] }> {
    return request(`/api/ai/chat`, { method: "POST", body: JSON.stringify({ messages, conversationId }) });
  },

  async getConversations(): Promise<AIConversationData[]> {
    const res = await request<{ conversations: AIConversationData[] }>(`/api/ai/conversation`);
    return res.conversations;
  },

  async getConversationMessages(conversationId: number): Promise<{ conversationId: number; messages: AIMessageData[] }> {
    return request(`/api/ai/conversation?conversationId=${conversationId}`);
  },

  async logWeight(weight: number, date?: string): Promise<WeightLogData> {
    const targetDate = date || wibDate();
    return request<WeightLogData>(`/api/weight`, { method: "POST", body: JSON.stringify({ weight, date: targetDate }) });
  },

  async getSettings(): Promise<UserSettingsData> {
    const user = await request<UserSettingsData>(`/api/user`);
    return user ?? { name: "User", heightCm: 175, currentWeight: 86, targetWeight: 65, workoutTime: "07:00", sleepTime: "22:00", proteinTargetGrams: 120 };
  },

  async saveSettings(settings: Partial<UserSettingsData>): Promise<UserSettingsData> {
    return request<UserSettingsData>(`/api/user`, { method: "POST", body: JSON.stringify(settings) });
  },

  async estimateFood(query: string): Promise<{ name: string; quantity: number; calories: number; protein: number; carbs: number; fat: number; perServing: number }> {
    return request(`/api/ai/food-estimate`, { method: "POST", body: JSON.stringify({ query }) });
  },

  async getMealVariations(names: string[], goal?: string): Promise<{ days: { name: string; ingredients: string[]; steps: string }[] }> {
    return request(`/api/ai/meal-variations`, { method: "POST", body: JSON.stringify({ names, goal }) });
  },


  async resolveFoodMacros(query: string): Promise<{ name: string; protein: number; kcal: number; carbs: number; fat: number }> {
    return request(`/api/ai/food-macros`, { method: "POST", body: JSON.stringify({ query }) });
  },

  async getAiReviewPersonal(): Promise<{ date: string; review: string }> {
    return request(`/api/ai/review`, { method: "POST", body: JSON.stringify({}) });
  },

  async getEtaInsight(): Promise<EtaInsightData> {
    return request<EtaInsightData>(`/api/ai/eta`);
  },

  async getMotivation(): Promise<{ date: string; message: string }> {
    return request(`/api/ai/motivation`);
  },

  async searchFoods(q: string): Promise<FoodItemData[]> {
    return request<FoodItemData[]>(`/api/foods?q=${encodeURIComponent(q)}`);
  },

  async getReflection(date: string): Promise<ReflectionData | null> {
    try {
      return await request<ReflectionData>(`/api/reflection?date=${encodeURIComponent(date)}`);
    } catch {
      return null;
    }
  },

  async saveReflection(date: string, answers: Record<string, unknown>): Promise<ReflectionData> {
    return request<ReflectionData>(`/api/reflection`, { method: "POST", body: JSON.stringify({ date, answers }) });
  },

  async getMeals(date: string): Promise<MealLogData[]> {
    return request<MealLogData[]>(`/api/meals?date=${date}`);
  },

  async logMeal(meal: Omit<MealLogData, "id">): Promise<MealLogData> {
    return request<MealLogData>(`/api/meals`, { method: "POST", body: JSON.stringify(meal) });
  },

  async deleteMeal(id: number): Promise<void> {
    await request(`/api/meals?id=${id}`, { method: "DELETE" });
  },

  async getWorkouts(date: string): Promise<WorkoutLogData[]> {
    return request<WorkoutLogData[]>(`/api/workouts?date=${date}`);
  },

  async logWorkout(workout: { name: string; type: string; minutes: number }): Promise<WorkoutLogData> {
    return request<WorkoutLogData>(`/api/workouts`, { method: "POST", body: JSON.stringify(workout) });
  },

  async deleteWorkout(id: number): Promise<void> {
    await request(`/api/workouts?id=${id}`, { method: "DELETE" });
  },

  async getPrograms(): Promise<ProgramEnrollmentData[]> {
    return request<ProgramEnrollmentData[]>(`/api/programs`);
  },

  async startProgram(programId: string, variant: string): Promise<ProgramEnrollmentData> {
    return request<ProgramEnrollmentData>(`/api/programs`, { method: "POST", body: JSON.stringify({ programId, variant }) });
  },

  async advanceProgram(programId: string, variant: string): Promise<ProgramEnrollmentData> {
    return request<ProgramEnrollmentData>(`/api/programs`, { method: "PATCH", body: JSON.stringify({ programId, variant }) });
  },

  async cancelProgram(programId: string, variant: string): Promise<void> {
    await request(`/api/programs?programId=${programId}&variant=${variant}`, { method: "DELETE" });
  },

  async getFast(): Promise<{ active: FastData | null; history: FastData[] }> {
    return request(`/api/fast`);
  },

  async startFast(planHours: number): Promise<FastData> {
    return request<FastData>(`/api/fast`, { method: "POST", body: JSON.stringify({ action: "start", planHours }) });
  },

  async endFast(endedAt?: string): Promise<FastData> {
    return request<FastData>(`/api/fast`, { method: "POST", body: JSON.stringify({ action: "end", ...(endedAt ? { endedAt } : {}) }) });
  },

  async deleteFast(id: number): Promise<void> {
    await request(`/api/fast?id=${id}`, { method: "DELETE" });
  },

  async editFast(id: number, patch: { startedAt?: string; planHours?: number }): Promise<FastData> {
    return request<FastData>(`/api/fast`, { method: "POST", body: JSON.stringify({ action: "edit", id, ...patch }) });
  },

  async logFast(payload: { startedAt: string; endedAt: string; planHours?: number }): Promise<FastData> {
    return request<FastData>(`/api/fast`, { method: "POST", body: JSON.stringify({ action: "log", ...payload }) });
  },

  async getAiReview(date: string): Promise<AiReviewData> {
    const todayLog = await this.getDaily(date).catch(() => null);

    const pool = {
      sleep: [
        "Matikan layar 30 menit sebelum jam tidur (22:00) untuk mempermudah recovery harian.",
        "Turunkan suhu kamar 1-2°C agar tubuh lebih cepat masuk fase deep sleep.",
        "Hindari kafein setelah jam 14:00 supaya kualitas tidur malam tidak terganggu.",
        "Lakukan stretching ringan 5 menit sebelum tidur untuk menurunkan tensi otot.",
        "Pasang mode malam di HP agar blue light tidak menekan produksi melatonin.",
        "Tidur dan bangun di jam yang sama setiap hari, termasuk akhir pekan, untuk ritme sirkadian stabil.",
        "Jauhkan HP dari jangkauan tangan saat tidur agar tidak tergoda scroll tengah malam.",
      ],
      water: [
        "Minum 500ml air putih begitu bangun tidur untuk memicu pembakaran kalori alami.",
        "Siapkan botol 1L di meja kerja dan targetkan habis sebelum makan siang.",
        "Minum 1 gelas air 20 menit sebelum makan untuk membantu kontrol porsi.",
        "Tambahkan irisan lemon atau mentimun biar air putih terasa lebih segar dan gampang habis.",
        "Setel alarm tiap 90 menit sebagai pengingat minum, terutama saat fokus kerja.",
        "Pantau warna urin — kuning pucat tanda hidrasi cukup, kuning pekat berarti kurang minum.",
      ],
      protein: [
        "Pastikan porsi dada ayam / telur ditambah saat makan malam agar otot terlindungi.",
        "Targetkan 25-30g protein di setiap kali makan, bukan ditumpuk di satu waktu saja.",
        "Siapkan camilan tinggi protein seperti greek yogurt atau edamame untuk sela-sela makan.",
        "Tambahkan 1 scoop whey setelah latihan untuk mempercepat pemulihan otot.",
        "Variasikan sumber protein (ayam, ikan, tempe, telur) agar mikronutrien lebih lengkap.",
        "Masak telur rebus batch di awal minggu supaya stok protein praktis selalu siap.",
      ],
      workout: [
        "Lakukan jalan santai 15 menit paska makan siang untuk mengontrol gula darah.",
        "Fokus pada progressive overload: tambah beban atau repetisi sedikit dari sesi sebelumnya.",
        "Mulai dengan 5 menit pemanasan dinamis agar cedera terhindar dan performa maksimal.",
        "Kalau malas berat, komitmen minimal 10 menit gerak — biasanya momentum akan berlanjut.",
        "Latih otot besar (kaki, punggung, dada) dulu karena membakar kalori paling efisien.",
        "Catat angka latihan hari ini supaya progres mingguan bisa terlihat nyata.",
        "Akhiri sesi dengan 5 menit pendinginan agar nyeri otot besok berkurang.",
      ],
      fasting: [
        "Perpanjang jendela puasa 30 menit bertahap jika 16:8 sudah terasa nyaman.",
        "Saat jam rawan lapar, minum teh tanpa gula atau air soda plain untuk menahan craving.",
        "Pindahkan makan malam lebih awal agar durasi fasting malam otomatis memanjang.",
        "Isi jam puasa dengan aktivitas ringan supaya pikiran tidak terus tertuju ke makanan.",
        "Pastikan makan pertama setelah puasa kaya protein & serat agar kenyang lebih lama.",
      ],
      snack: [
        "Singkirkan stok snack manis di meja kerja agar tidak tergoda craving saat kerja.",
        "Ganti cemilan keripik dengan kacang panggang tanpa garam untuk lemak yang lebih sehat.",
        "Jangan belanja dalam keadaan lapar — daftar belanja ketat menghindarkan impulse buy junk food.",
        "Kalau craving manis menyerang, coba tunggu 10 menit sambil minum air, biasanya reda.",
        "Sediakan buah potong di kulkas sebagai opsi ngemil default yang rendah kalori.",
      ],
      mindset: [
        "Ingat alasan awal memulai — konsistensi kecil tiap hari mengalahkan motivasi sesaat.",
        "Rayakan kemenangan kecil hari ini, sekecil apa pun, untuk membangun identitas baru.",
        "Satu hari buruk tidak menghapus progres berminggu-minggu. Reset di makan berikutnya, bukan besok.",
        "Fokus pada proses (habit), bukan hanya angka timbangan, agar mental tetap stabil.",
        "Bandingkan diri hanya dengan versi dirimu kemarin, bukan dengan orang lain.",
        "Visualisasikan versi lean idealmu setiap pagi selama 30 detik untuk memperkuat komitmen.",
      ],
      recovery: [
        "Luangkan 10 menit foam rolling di area yang tegang untuk mempercepat pemulihan.",
        "Pastikan asupan magnesium (sayur hijau, pisang) untuk mengurangi kram & memperbaiki tidur.",
        "Ambil 1 hari deload ringan jika badan terasa sangat lelah agar tidak overtraining.",
        "Tidur siang power nap 15-20 menit boleh jika kurang tidur, tapi jangan lebih agar tidak pusing.",
      ],
    };

    const targeted: string[] = [];
    if (!todayLog || !todayLog.sleepCompleted) targeted.push(...pool.sleep);
    if (!todayLog || !todayLog.waterCompleted) targeted.push(...pool.water);
    if (!todayLog || !todayLog.proteinCompleted) targeted.push(...pool.protein);
    if (!todayLog || !todayLog.workout) targeted.push(...pool.workout);
    if (!todayLog || !todayLog.ifCompleted) targeted.push(...pool.fasting);
    if (!todayLog || !todayLog.noSnack) targeted.push(...pool.snack);

    const general = [...pool.mindset, ...pool.recovery];
    const shuffle = <T,>(arr: T[]): T[] => arr.sort(() => Math.random() - 0.5);

    const pickTargeted = shuffle(targeted).slice(0, 3);
    const pickGeneral = shuffle(general).slice(0, 2);
    let points = [...pickTargeted, ...pickGeneral];

    if (targeted.length === 0) {
      points = [
        "Semua habit tercapai sempurna hari ini! Konsistensi 100% terjaga — luar biasa.",
        "Pertahankan waktu tidur disiplin untuk memaksimalkan metabolisme tubuh.",
        ...shuffle(general).slice(0, 2),
        "Karena dasar sudah solid, coba tantang diri: tambah intensitas latihan 5% minggu ini.",
      ];
    }

    points = shuffle(points).slice(0, 5);

    return { date, actionablePoints: points, rawSummary: points.join("\n") };
  },

  async getLearnProgress(): Promise<LearningProgressList> {
    const res = await request<{ progress: LearningProgressData[] }>(`/api/learn/progress`);
    const totalLessons = 0;
    const completedLessons = res.progress.filter((p) => p.completed).length;
    return {
      progress: res.progress,
      totalLessons,
      completedLessons,
    };
  },

  async markLessonComplete(lessonId: string, xpReward: number): Promise<{ xpGained: number }> {
    return request<{ xpGained: number }>(`/api/learn/progress`, {
      method: "POST",
      body: JSON.stringify({ lessonId, xpReward }),
    });
  },
};
