export interface DashboardData {
  currentWeight: number;
  targetWeight: number;
  startingWeight: number;
  progressPercentage: number;
  activeDays: number;
  heightCm: number;
  goal: "cut" | "bulk";
  etaDays?: number | null;
  etaDate?: string | null;
  xp?: number;
  level?: number;
}

export interface DailyLogData {
  id?: number;
  date: string;
  workout: boolean;
  ifCompleted: boolean;
  proteinCompleted: boolean;
  waterCompleted: boolean;
  sleepCompleted: boolean;
  noSnack: boolean;
  notes?: string | null;
  completedCount?: number;
  xpGained?: number;
}

export interface WeightLogData {
  id?: number;
  date: string;
  weight: number;
}

export interface ProgressPhotoData {
  id?: number;
  date: string;
  url: string;
  createdAt?: string;
}

export interface BodyMeasurementData {
  id?: number;
  date: string;
  waist?: number | null;
  chest?: number | null;
  arm?: number | null;
  thigh?: number | null;
}

export interface WeeklyRecapData {
  rangeStart: string;
  rangeEnd: string;
  recap: string;
  stats: {
    consistency: number;
    activeDays: number;
    workoutCount: number;
    workoutMinutes: number;
    fastCount: number;
    avgFastHours: number;
  };
}

export interface WeeklyTargetConfig {
  weekStart: string;
  workoutSessions: number; // 0 = tidak dipasang
  fastSessions: number; // 0 = tidak dipasang
  fastMinHours: number;
  activeDays: number; // 0 = tidak dipasang
}

export interface WeeklyTargetProgressItem {
  key: "workout" | "fast" | "activeDays";
  label: string;
  detail?: string;
  target: number;
  current: number;
  done: boolean;
}

export interface WeeklyTargetData {
  weekStart: string;
  weekEnd: string;
  config: WeeklyTargetConfig;
  progress: WeeklyTargetProgressItem[];
  reminderEnabled: boolean;
}

export interface QuestItemData {
  id: string;
  title: string;
  description: string;
  current: number;
  target: number;
  rewardXp: number;
  completed: boolean;
  claimed: boolean;
}

export interface QuestBoardData {
  date: string;
  weekStart: string;
  daily: QuestItemData;
  weekly: QuestItemData[];
}

export interface QuestClaimData {
  ok: boolean;
  claimed: boolean;
  xpGained: number;
  xp: number;
  level: number;
}

export interface ProgressCalendarDay {
  date: string;
  hasHabitLog: boolean;
  habitCount: number;
  habits: Omit<DailyLogData, "id" | "date" | "notes" | "completedCount" | "xpGained"> | null;
  weight: number | null;
  workoutCount: number;
  mealCount: number;
  fastCount: number;
  hasMeasurement: boolean;
  photoCount: number;
}

export interface ProgressCalendarData {
  startDate: string;
  endDate: string;
  days: ProgressCalendarDay[];
}

export interface UserSettingsData {
  name: string;
  heightCm: number;
  currentWeight: number;
  targetWeight: number;
  sex?: string;
  birthdate?: string | null;
  activityLevel?: string;
  workoutTime?: string;
  sleepTime?: string;
  proteinTargetGrams: number;
  calorieTarget?: number;
  goal?: "cut" | "bulk";
  weeklyReminderEnabled?: boolean;
  fastReminderEnabled?: boolean;
  workoutReminderEnabled?: boolean;
  sleepReminderEnabled?: boolean;
  dailyCheckReminderEnabled?: boolean;
  dailyCheckReminderTime?: string;
}

export interface AiReviewData {
  date: string;
  actionablePoints: string[];
  rawSummary: string;
}

export interface FoodItemData {
  id?: number; name: string; serving: string;
  calories: number; protein: number; carbs: number; fat: number;
}
export interface MealLogData {
  id?: number; date: string; mealType: string; foodName: string; quantity: number;
  calories: number; protein: number; carbs: number; fat: number;
}

export interface WorkoutLogData {
  id?: number;
  date: string;
  name: string;
  type: string;
  minutes: number;
  kcal: number;
}

export interface FastData {
  id: number;
  startedAt: string;
  endedAt?: string | null;
  planHours: number;
}

export interface EtaInsightData {
  date: string;
  insight: string;
}

export interface ProgramEnrollmentData {
  id: number;
  programId: string;
  variant: string;
  currentDay: number;
  done: boolean;
}

export interface ReflectionData {
  id?: number;
  userId: number;
  date: string;
  answers: Record<string, unknown>;
  createdAt?: string;
  updatedAt?: string;
}

export interface AIConversationData {
  id?: number;
  userId: number;
  title: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AIMessageData {
  id?: number;
  conversationId: number;
  role: "user" | "assistant";
  content: string;
  createdAt?: string;
}

export interface LearningModule {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  color: string;
  lessons: LearningLesson[];
  isComingSoon?: boolean;
}

export interface LearningLesson {
  id: string;
  moduleId: string;
  title: string;
  order: number;
  xpReward: number;
  sections: LearningSection[];
}

export type LearningSectionType = "text" | "visual" | "explore" | "reflect";

export interface LearningSection {
  id: string;
  type: LearningSectionType;
  title?: string;
  content?: string;
  visual?: LearningVisual;
  hotspots?: LearningHotspot[];
  question?: string;
  options?: string[];
  answer?: string;
}

export interface LearningVisual {
  src: string;
  alt: string;
  caption?: string;
  aspect?: "square" | "portrait" | "landscape";
}

export interface LearningHotspot {
  id: string;
  label: string;
  content: string;
  x: number; // 0-100 percent
  y: number; // 0-100 percent
}

export interface LearningProgressData {
  lessonId: string;
  completed: boolean;
  completedAt?: string;
  xpGained?: number;
}

export interface LearningProgressList {
  progress: LearningProgressData[];
  totalLessons: number;
  completedLessons: number;
}

