export type PageId =
  | 'cover'
  | 'map'
  | 'story'
  | 'rules'
  | 'importance'
  | 'benefits'
  | 'consequences'
  | 'examples'
  | 'sort-game'
  | 'matching-game'
  | 'adventure-game'
  | 'quiz'
  | 'reflection'
  | 'certificate';

export type LearningMode = 'all' | 'pembelajaran' | 'latihan' | 'evaluasi';

export type DirectInstructionStage =
  | 'Tahap 1: Tujuan & Persiapan'
  | 'Tahap 2: Cerita & Materi Pokok'
  | 'Tahap 3: Latihan Terbimbing'
  | 'Tahap 4: Cek Pemahaman'
  | 'Tahap 5: Evaluasi & Tindak Lanjut';

export interface PageMeta {
  id: PageId;
  order: number;
  title: string;
  shortLabel: string;
  locationName: string;
  stage: DirectInstructionStage;
  mode: Exclude<LearningMode, 'all'>;
  materiCode?: 'A' | 'B' | 'C' | 'D' | 'E';
  optional?: boolean;
}

export interface CharacterNames {
  adi: string;
  sari: string;
  ibu: string;
  ayah: string;
}

export interface FeatureFlags {
  showCpTpBanner: boolean;
  showExtraAdventureGame: boolean;
  showCertificate: boolean;
  showReflection: boolean;
  showProgressStars: boolean;
  enableStorytellingPrompt: boolean;
}

export type BackgroundPreset = 'sky-warm' | 'mint-fresh' | 'sun-pastel' | 'peach-cozy' | 'custom';

export interface BackgroundSettings {
  preset: BackgroundPreset;
  customBgColor: string;
  customCardColor: string;
  coverImage: string;
  mapImage: string;
  livingRoomImage: string;
  kitchenImage: string;
  gardenImage: string;
}

export interface RuleCardItem {
  id: string;
  title: string;
  description: string;
  narration: string;
  visualKey: 'wash-hands' | 'tidy-toys' | 'ask-permission' | 'sleep-on-time';
}

export interface ExampleBehaviorItem {
  id: string;
  title: string;
  description: string;
  benefitNote: string;
  narration: string;
  visualKey: 'wash-hands' | 'tidy-toys' | 'ask-permission' | 'sleep-on-time' | 'tidy-bed' | 'trash-bin';
}

export interface StoryQuestion {
  id: string;
  afterSceneIndex: number;
  question: string;
  options: string[];
  correctIndex: number;
  feedbackCorrect: string;
  feedbackWrong: string;
}

export interface StorySceneItem {
  id: number;
  title: string;
  subtitle: string;
  narration: string;
  speaker?: 'narrator' | 'adi' | 'ibu' | 'ayah' | 'sari';
  visualKey:
    | 'family-home'
    | 'adi-playing'
    | 'ibu-calling'
    | 'toys-scattered'
    | 'ibu-reminding'
    | 'adi-apologizing'
    | 'adi-cleaning'
    | 'happy-home';
}

export interface BeforeAfterItem {
  id: string;
  title: string;
  beforeLabel: string;
  afterLabel: string;
  explanation: string;
  narration: string;
  visualKey: 'messy-room' | 'dirty-hands' | 'scattered-toys' | 'no-permission';
}

export interface BenefitCardItem {
  id: string;
  title: string;
  description: string;
  narration: string;
  visualKey:
    | 'tidy-house'
    | 'clean-house'
    | 'healthy-body'
    | 'feel-safe'
    | 'parents-happy'
    | 'discipline'
    | 'responsible';
}

export interface ConsequenceItem {
  id: string;
  problemTitle: string;
  consequenceText: string;
  hintText: string;
  solutionOptions: {
    label: string;
    isCorrect: boolean;
    feedback: string;
  }[];
  visualKey:
    | 'scattered-toys'
    | 'trash-floor'
    | 'leave-without-asking'
    | 'sleep-late'
    | 'unwashed-hands';
}

export interface SortCardItem {
  id: string;
  label: string;
  category: 'tertib' | 'tidak-tertib';
  visualKey: string;
}

export interface MatchingPairItem {
  id: string;
  actionText: string;
  outcomeText: string;
  visualKey: string;
}

export interface QuizQuestionItem {
  id: number;
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface AppContent {
  appTitle: string;
  appSubtitle: string;
  capaianPembelajaran: string;
  tujuanPembelajaran: string;
  tujuanMuridSederhana: string;
  coverTagline: string;
  coverNarration: string;
  characters: CharacterNames;
  features: FeatureFlags;
  backgrounds: BackgroundSettings;
  // Materi A
  rulesSectionTitle: string;
  rulesExplanation1: string;
  rulesExplanation2: string;
  rulesItems: RuleCardItem[];
  // Cerita Digital
  storyTitle: string;
  storyScenes: StorySceneItem[];
  storyQuestions: StoryQuestion[];
  // Materi B
  importanceTitle: string;
  importanceSummary: string;
  beforeAfterItems: BeforeAfterItem[];
  // Materi C
  benefitsTitle: string;
  benefitsSubtitle: string;
  benefitCards: BenefitCardItem[];
  // Materi D
  consequencesTitle: string;
  consequenceItems: ConsequenceItem[];
  // Materi E
  examplesTitle: string;
  examplesSubtitle: string;
  exampleItems: ExampleBehaviorItem[];
  // Latihan & Evaluasi
  sortGameTitle: string;
  sortGameInstruction: string;
  sortCards: SortCardItem[];
  adventureGameTitle: string;
  adventureGameInstruction: string;
  matchingGameTitle: string;
  matchingGameInstruction: string;
  matchingPairs: MatchingPairItem[];
  quizTitle: string;
  quizQuestions: QuizQuestionItem[];
  reflectionTitle: string;
  reflectionQuestions: string[];
  reflectionClosingMessage: string;
  certificateTitle: string;
  certificateBadge: string;
  certificateBody: string;
}

export interface AudioSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  volume: number;
  speechRate: number;
}

export interface AppProgress {
  completedPages: PageId[];
  stars: number;
  quizScore: number | null;
  studentName: string;
  certificateDate: string;
  reflectionFeeling: 'paham' | 'cukup' | 'belajar-lagi' | null;
  reflectionAnswers: Record<number, string>;
}
