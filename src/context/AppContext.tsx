import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_CONTENT, PAGE_SEQUENCE } from '../data/defaultContent';
import {
  AppContent,
  AppProgress,
  AudioSettings,
  LearningMode,
  PageId,
  PageMeta,
} from '../types/app';
import { audioEngine } from '../utils/audio';

const STORAGE_CONTENT_KEY = 'petualangan_adi_content_v2';
const STORAGE_PROGRESS_KEY = 'petualangan_adi_progress_v2';
const STORAGE_AUDIO_KEY = 'petualangan_adi_audio_v2';
const STORAGE_MODE_KEY = 'petualangan_adi_mode_v2';

const getTodayFormatted = () => {
  try {
    return new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return '23 November 2026';
  }
};

const INITIAL_PROGRESS: AppProgress = {
  completedPages: [],
  stars: 0,
  quizScore: null,
  studentName: '',
  certificateDate: getTodayFormatted(),
  reflectionFeeling: null,
  reflectionAnswers: {},
};

const INITIAL_AUDIO: AudioSettings = {
  soundEnabled: true,
  musicEnabled: true,
  volume: 0.75,
  speechRate: 0.9,
};

interface AppContextValue {
  currentPage: PageId;
  learningMode: LearningMode;
  setLearningMode: (mode: LearningMode) => void;
  activePages: PageMeta[];
  navigateTo: (page: PageId) => void;
  goNext: () => void;
  goBack: () => void;
  content: AppContent;
  updateContent: (updater: (prev: AppContent) => AppContent) => void;
  resetContentToDefault: () => void;
  progress: AppProgress;
  markPageCompleted: (page: PageId, bonusStars?: number) => void;
  addStars: (amount: number) => void;
  setQuizScore: (score: number) => void;
  setStudentName: (name: string) => void;
  setCertificateDate: (date: string) => void;
  setReflectionFeeling: (feeling: AppProgress['reflectionFeeling']) => void;
  setReflectionAnswer: (index: number, value: string) => void;
  resetProgress: () => void;
  audioSettings: AudioSettings;
  updateAudioSettings: (partial: Partial<AudioSettings>) => void;
  presentationMode: boolean;
  setPresentationMode: (val: boolean) => void;
  teacherPanelOpen: boolean;
  setTeacherPanelOpen: (val: boolean) => void;
  menuOpen: boolean;
  setMenuOpen: (val: boolean) => void;
  soundModalOpen: boolean;
  setSoundModalOpen: (val: boolean) => void;
  replaySignal: number;
  triggerReplay: () => void;
  resolveCharacterNames: (text: string) => string;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentPage, setCurrentPage] = useState<PageId>('cover');
  const [learningMode, setLearningModeState] = useState<LearningMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_MODE_KEY) as LearningMode | null;
      return saved || 'all';
    } catch {
      return 'all';
    }
  });

  const [content, setContent] = useState<AppContent>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CONTENT_KEY);
      if (!saved) return DEFAULT_CONTENT;
      const parsed = JSON.parse(saved);
      return {
        ...DEFAULT_CONTENT,
        ...parsed,
        characters: { ...DEFAULT_CONTENT.characters, ...(parsed.characters || {}) },
        features: { ...DEFAULT_CONTENT.features, ...(parsed.features || {}) },
        backgrounds: { ...DEFAULT_CONTENT.backgrounds, ...(parsed.backgrounds || {}) },
      };
    } catch {
      return DEFAULT_CONTENT;
    }
  });

  const [progress, setProgress] = useState<AppProgress>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PROGRESS_KEY);
      return saved ? { ...INITIAL_PROGRESS, ...JSON.parse(saved) } : INITIAL_PROGRESS;
    } catch {
      return INITIAL_PROGRESS;
    }
  });

  const [audioSettings, setAudioSettings] = useState<AudioSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_AUDIO_KEY);
      return saved ? { ...INITIAL_AUDIO, ...JSON.parse(saved) } : INITIAL_AUDIO;
    } catch {
      return INITIAL_AUDIO;
    }
  });

  const [presentationMode, setPresentationMode] = useState(false);
  const [teacherPanelOpen, setTeacherPanelOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [soundModalOpen, setSoundModalOpen] = useState(false);
  const [replaySignal, setReplaySignal] = useState(0);

  const activePages = useMemo(() => {
    return PAGE_SEQUENCE.filter((p) => {
      if (p.id === 'adventure-game' && !content.features.showExtraAdventureGame) return false;
      if (p.id === 'certificate' && !content.features.showCertificate) return false;
      if (p.id === 'reflection' && !content.features.showReflection) return false;
      if (learningMode === 'all') return true;
      if (p.id === 'cover' || p.id === 'map') return true;
      return p.mode === learningMode;
    });
  }, [learningMode, content.features]);

  const setLearningMode = (mode: LearningMode) => {
    setLearningModeState(mode);
    try {
      localStorage.setItem(STORAGE_MODE_KEY, mode);
    } catch {
      // Ignore storage error
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CONTENT_KEY, JSON.stringify(content));
    } catch {
      // Ignore storage quota issues
    }
  }, [content]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota issues
    }
  }, [progress]);

  useEffect(() => {
    audioEngine.updateSettings(audioSettings);
    try {
      localStorage.setItem(STORAGE_AUDIO_KEY, JSON.stringify(audioSettings));
    } catch {
      // Ignore storage quota issues
    }
  }, [audioSettings]);

  const navigateTo = (page: PageId) => {
    audioEngine.playClick();
    audioEngine.stopSpeech();
    setCurrentPage(page);
    setMenuOpen(false);
  };

  const goNext = () => {
    const idx = activePages.findIndex((p) => p.id === currentPage);
    if (idx >= 0 && idx < activePages.length - 1) {
      navigateTo(activePages[idx + 1].id);
    } else {
      const fullIdx = PAGE_SEQUENCE.findIndex((p) => p.id === currentPage);
      if (fullIdx >= 0 && fullIdx < PAGE_SEQUENCE.length - 1) {
        navigateTo(PAGE_SEQUENCE[fullIdx + 1].id);
      }
    }
  };

  const goBack = () => {
    const idx = activePages.findIndex((p) => p.id === currentPage);
    if (idx > 0) {
      navigateTo(activePages[idx - 1].id);
    } else {
      const fullIdx = PAGE_SEQUENCE.findIndex((p) => p.id === currentPage);
      if (fullIdx > 0) {
        navigateTo(PAGE_SEQUENCE[fullIdx - 1].id);
      }
    }
  };

  const updateContent = (updater: (prev: AppContent) => AppContent) => {
    setContent((prev) => updater(prev));
  };

  const resetContentToDefault = () => {
    setContent(DEFAULT_CONTENT);
  };

  const markPageCompleted = (page: PageId, bonusStars = 1) => {
    setProgress((prev) => {
      const alreadyDone = prev.completedPages.includes(page);
      return {
        ...prev,
        completedPages: alreadyDone ? prev.completedPages : [...prev.completedPages, page],
        stars: alreadyDone ? prev.stars : prev.stars + bonusStars,
      };
    });
  };

  const addStars = (amount: number) => {
    setProgress((prev) => ({ ...prev, stars: prev.stars + amount }));
  };

  const setQuizScore = (score: number) => {
    setProgress((prev) => ({ ...prev, quizScore: score }));
  };

  const setStudentName = (name: string) => {
    setProgress((prev) => ({ ...prev, studentName: name }));
  };

  const setCertificateDate = (date: string) => {
    setProgress((prev) => ({ ...prev, certificateDate: date }));
  };

  const setReflectionFeeling = (feeling: AppProgress['reflectionFeeling']) => {
    setProgress((prev) => ({ ...prev, reflectionFeeling: feeling }));
  };

  const setReflectionAnswer = (index: number, value: string) => {
    setProgress((prev) => ({
      ...prev,
      reflectionAnswers: { ...prev.reflectionAnswers, [index]: value },
    }));
  };

  const resetProgress = () => {
    audioEngine.stopSpeech();
    setProgress({ ...INITIAL_PROGRESS, certificateDate: getTodayFormatted() });
  };

  const updateAudioSettings = (partial: Partial<AudioSettings>) => {
    setAudioSettings((prev) => ({ ...prev, ...partial }));
  };

  const triggerReplay = () => {
    audioEngine.playClick();
    setReplaySignal((n) => n + 1);
  };

  const resolveCharacterNames = (text: string) => {
    return text
      .replace(/\bAdi\b/g, content.characters.adi)
      .replace(/\bSari\b/g, content.characters.sari)
      .replace(/\bIbu\b/g, content.characters.ibu)
      .replace(/\bAyah\b/g, content.characters.ayah);
  };

  return (
    <AppContext.Provider
      value={{
        currentPage,
        learningMode,
        setLearningMode,
        activePages,
        navigateTo,
        goNext,
        goBack,
        content,
        updateContent,
        resetContentToDefault,
        progress,
        markPageCompleted,
        addStars,
        setQuizScore,
        setStudentName,
        setCertificateDate,
        setReflectionFeeling,
        setReflectionAnswer,
        resetProgress,
        audioSettings,
        updateAudioSettings,
        presentationMode,
        setPresentationMode,
        teacherPanelOpen,
        setTeacherPanelOpen,
        menuOpen,
        setMenuOpen,
        soundModalOpen,
        setSoundModalOpen,
        replaySignal,
        triggerReplay,
        resolveCharacterNames,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};
