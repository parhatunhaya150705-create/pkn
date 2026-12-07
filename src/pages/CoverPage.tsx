import React, { useEffect } from 'react';
import { BookOpen, CheckCircle2, Play, Sliders, Target, Volume2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { audioEngine } from '../utils/audio';
import { ResilientBackdrop } from '../components/illustrations/SceneIllustrations';

export const CoverPage: React.FC = () => {
  const {
    content,
    navigateTo,
    setLearningMode,
    setSoundModalOpen,
    audioSettings,
    replaySignal,
    resolveCharacterNames,
  } = useApp();

  const playIntro = () => {
    if (audioSettings.musicEnabled && audioSettings.soundEnabled) {
      audioEngine.startMusic();
    }
    audioEngine.speak(
      resolveCharacterNames(`${content.coverNarration} ${content.tujuanMuridSederhana}`)
    );
  };

  useEffect(() => {
    if (replaySignal > 0) {
      playIntro();
    }
  }, [replaySignal]);

  const handleStartMode = (mode: 'all' | 'pembelajaran' | 'latihan' | 'evaluasi', target: 'map' | 'story' | 'sort-game' | 'quiz') => {
    audioEngine.playVictory();
    setLearningMode(mode);
    if (audioSettings.musicEnabled && audioSettings.soundEnabled) {
      audioEngine.startMusic();
    }
    if (target === 'map') {
      audioEngine.speak(resolveCharacterNames(content.coverNarration));
    }
    navigateTo(target);
  };

  return (
    <div className="relative flex-1 rounded-2xl overflow-hidden flex flex-col justify-between min-h-[540px]">
      {/* Editable Cover Background */}
      <div className="absolute inset-0">
        <ResilientBackdrop
          src={content.backgrounds.coverImage}
          alt="Rumah keluarga Adi dengan halaman hijau dan langit cerah"
          fallbackGradient="from-sky-200 via-sky-100 to-emerald-100"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900/80 via-slate-900/45 to-slate-900/10" />
      </div>

      {/* Animated Sun & Drifting Clouds */}
      <div className="pointer-events-none absolute top-4 right-8 w-16 h-16 rounded-full bg-amber-300/80 blur-[1px] animate-sun-glow shadow-[0_0_40px_rgba(253,224,71,0.85)]" />
      <svg
        viewBox="0 0 180 70"
        className="pointer-events-none absolute top-6 left-[42%] w-36 text-white/85 animate-drift-cloud"
        aria-hidden="true"
      >
        <path
          d="M32 54 H142 C156 54 166 44 166 32 C166 20 156 12 144 12 C140 5 130 2 119 4 C112 0 100 0 92 6 C80 2 64 7 58 18 C43 16 28 24 24 37 C18 42 22 54 32 54 Z"
          fill="currentColor"
        />
      </svg>

      {/* Top Tag & Speak Intro */}
      <div className="relative z-10 p-5 sm:p-7 flex flex-wrap items-center justify-between gap-3">
        <div className="text-white/95 text-xs sm:text-sm font-semibold tracking-wide">
          Pendidikan Pancasila · Fase A Kelas 1 SD · Alokasi 2 × 35 Menit · Direct Instruction
        </div>

        <button
          type="button"
          onClick={playIntro}
          className="px-4 py-2 rounded-2xl bg-white/95 hover:bg-white text-sky-900 font-bold text-sm flex items-center gap-2 shadow-sm transition-colors whitespace-nowrap"
        >
          <Volume2 className="w-4 h-4 text-sky-600" />
          <span>Dengar Tujuan Belajar</span>
        </button>
      </div>

      {/* Center Content */}
      <div className="relative z-10 px-5 sm:px-9 pb-7 pt-1 flex flex-col lg:flex-row items-start lg:items-end justify-between gap-6">
        <div className="max-w-2xl space-y-4">
          <div className="space-y-1.5">
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-white tracking-tight drop-shadow-md">
              {content.appTitle}
            </h1>
            <p className="font-display text-xl sm:text-2xl font-bold text-amber-300 drop-shadow">
              {content.appSubtitle} · {resolveCharacterNames(content.coverTagline)}
            </p>
          </div>

          {/* Tahap 1 Direct Instruction: Tujuan Pembelajaran & CP/TP */}
          {content.features.showCpTpBanner && (
            <div className="bg-white/95 backdrop-blur-xs rounded-2xl p-4 border border-sky-200 shadow-lg space-y-2">
              <div className="flex items-center gap-2 text-sky-800 font-display font-extrabold text-sm">
                <Target className="w-4 h-4 text-sky-600 shrink-0" />
                <span>Tahap 1: Tujuan Pembelajaran Hari Ini</span>
              </div>
              <p className="text-sm sm:text-base font-bold text-slate-900">
                "{resolveCharacterNames(content.tujuanMuridSederhana)}"
              </p>
              <div className="pt-1.5 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600">
                <div>
                  <span className="font-bold text-slate-800">CP: </span>
                  {content.capaianPembelajaran}
                </div>
                <div>
                  <span className="font-bold text-slate-800">TP: </span>
                  {content.tujuanPembelajaran}
                </div>
              </div>
            </div>
          )}

          {/* Primary Start + Quick Mode Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => handleStartMode('all', 'map')}
              className="min-h-[52px] px-6 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-extrabold text-lg flex items-center gap-2.5 shadow-lg hover:scale-[1.02] transition-all whitespace-nowrap"
            >
              <Play className="w-5 h-5 fill-slate-950" />
              <span>MULAI PETUALANGAN</span>
            </button>

            <button
              type="button"
              onClick={() => handleStartMode('pembelajaran', 'story')}
              className="min-h-[52px] px-4 py-3 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-sm flex items-center gap-2 shadow-md transition-colors whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4" />
              <span>Mode Pembelajaran</span>
            </button>

            <button
              type="button"
              onClick={() => handleStartMode('latihan', 'sort-game')}
              className="min-h-[52px] px-4 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm flex items-center gap-2 shadow-md transition-colors whitespace-nowrap"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Mode Latihan</span>
            </button>

            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setSoundModalOpen(true);
              }}
              className="min-h-[52px] px-4 py-3 rounded-2xl bg-white/90 hover:bg-white text-slate-900 font-bold text-sm flex items-center gap-2 shadow-md transition-colors whitespace-nowrap"
            >
              <Sliders className="w-4 h-4 text-sky-600" />
              <span>Suara</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
