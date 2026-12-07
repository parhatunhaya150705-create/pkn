import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Home,
  LayoutGrid,
  LogOut,
  RotateCcw,
  Settings,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PAGE_SEQUENCE } from '../../data/defaultContent';
import { LearningMode } from '../../types/app';
import { audioEngine } from '../../utils/audio';

const BG_PRESET_MAP = {
  'sky-warm': 'from-sky-50 via-amber-50/40 to-emerald-50',
  'mint-fresh': 'from-emerald-50 via-teal-50/50 to-sky-50',
  'sun-pastel': 'from-amber-50 via-yellow-50/60 to-orange-50',
  'peach-cozy': 'from-rose-50 via-amber-50/50 to-sky-50',
  custom: '',
};

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    currentPage,
    learningMode,
    setLearningMode,
    activePages,
    navigateTo,
    goNext,
    goBack,
    content,
    progress,
    audioSettings,
    updateAudioSettings,
    setMenuOpen,
    menuOpen,
    setTeacherPanelOpen,
    triggerReplay,
    presentationMode,
  } = useApp();

  const currentIdx = activePages.findIndex((p) => p.id === currentPage);
  const currentMeta =
    PAGE_SEQUENCE.find((p) => p.id === currentPage) ?? PAGE_SEQUENCE[0];
  const progressPercent = Math.round(
    (progress.completedPages.length / Math.max(1, activePages.length - 2)) * 100
  );

  const toggleSound = () => {
    const nextSound = !audioSettings.soundEnabled;
    updateAudioSettings({ soundEnabled: nextSound });
    if (nextSound) {
      audioEngine.playClick();
    }
  };

  const bgPreset = content.backgrounds.preset;
  const isCustomBg = bgPreset === 'custom';

  const modeOptions: { id: LearningMode; label: string }[] = [
    { id: 'all', label: 'Semua Alur' },
    { id: 'pembelajaran', label: 'Pembelajaran' },
    { id: 'latihan', label: 'Latihan' },
    { id: 'evaluasi', label: 'Evaluasi' },
  ];

  return (
    <div
      className={`min-h-screen flex flex-col text-slate-800 ${
        !isCustomBg ? `bg-gradient-to-br ${BG_PRESET_MAP[bgPreset]}` : ''
      } ${presentationMode ? 'text-[17px]' : ''}`}
      style={isCustomBg ? { backgroundColor: content.backgrounds.customBgColor } : undefined}
    >
      {/* Top Navigation Bar */}
      <header className="no-print sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-sky-200/80 shadow-xs">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Brand Title */}
          <button
            type="button"
            onClick={() => navigateTo('cover')}
            className="flex items-center gap-2.5 text-left group shrink-0 focus-visible:outline-2 focus-visible:outline-sky-600 rounded-xl px-1 py-1"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform">
              <Home className="w-5 h-5" />
            </div>
            <div className="hidden sm:block">
              <span className="font-display font-extrabold text-base md:text-lg text-slate-900 block leading-tight whitespace-nowrap">
                {content.appTitle}
              </span>
              <span className="text-xs font-medium text-slate-500 block leading-tight whitespace-nowrap">
                {currentMeta.stage} · {currentMeta.shortLabel}
              </span>
            </div>
          </button>

          {/* Progress & Stars */}
          {content.features.showProgressStars && (
            <div className="hidden md:flex items-center gap-5 flex-1 max-w-md">
              <div className="flex-1">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-1">
                  <span>Kemajuan ({learningMode === 'all' ? 'Lengkap' : learningMode})</span>
                  <span className="tabular-nums">{Math.min(100, progressPercent)}%</span>
                </div>
                <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                  <div
                    className="h-full bg-gradient-to-r from-sky-500 to-emerald-500 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, Math.max(8, progressPercent))}%` }}
                  />
                </div>
              </div>

              <div
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 font-bold text-sm tabular-nums shrink-0"
                title="Bintang Penghargaan"
              >
                <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                <span>{progress.stars}</span>
              </div>
            </div>
          )}

          {/* Primary Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('cover')}
              className="min-h-[42px] px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
              title="Kembali ke Beranda"
            >
              <Home className="w-4 h-4" />
              <span className="hidden lg:inline">Beranda</span>
            </button>

            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setMenuOpen(!menuOpen);
              }}
              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-bold text-sm flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <LayoutGrid className="w-4 h-4" />
              <span>Menu</span>
            </button>

            <button
              type="button"
              onClick={toggleSound}
              className={`min-h-[42px] px-3 py-2 rounded-xl font-bold text-sm flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                audioSettings.soundEnabled
                  ? 'bg-emerald-100 text-emerald-900 hover:bg-emerald-200'
                  : 'bg-rose-100 text-rose-800 hover:bg-rose-200'
              }`}
              title={audioSettings.soundEnabled ? 'Matikan Suara' : 'Nyalakan Suara'}
            >
              {audioSettings.soundEnabled ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
              <span className="hidden sm:inline">
                {audioSettings.soundEnabled ? 'Suara Aktif' : 'Suara Mati'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setTeacherPanelOpen(true);
              }}
              className="min-h-[42px] w-[42px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors shrink-0"
              aria-label="Pengaturan & Edit Guru"
              title="Pengaturan & Edit Guru"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main 16:9 Stage Content */}
      <main className="flex-1 flex flex-col max-w-[1380px] w-full mx-auto px-3 sm:px-6 py-3 sm:py-4">
        <div
          className="flex-1 rounded-3xl border border-sky-200/80 shadow-sm p-4 sm:p-6 flex flex-col justify-between"
          style={{
            backgroundColor: isCustomBg
              ? content.backgrounds.customCardColor
              : 'rgba(255, 255, 255, 0.95)',
          }}
        >
          {children}
        </div>
      </main>

      {/* Consistent Bottom Navigation Bar (shown on pages 2..end) */}
      {currentPage !== 'cover' && (
        <footer className="no-print sticky bottom-0 z-20 bg-white/95 backdrop-blur border-t border-sky-200/80">
          <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goBack}
                disabled={currentPage === 'map'}
                className="min-h-[46px] px-4 sm:px-5 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 font-bold text-sm sm:text-base flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>Kembali</span>
              </button>

              <button
                type="button"
                onClick={triggerReplay}
                className="min-h-[46px] px-4 py-2 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-sm sm:text-base flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
                title="Ulangi suara atau aktivitas halaman ini"
              >
                <RotateCcw className="w-4 h-4" />
                <span className="hidden sm:inline">Ulangi</span>
              </button>
            </div>

            <div className="hidden sm:flex items-center gap-1.5">
              {activePages.slice(1).map((p) => {
                const isActive = p.id === currentPage;
                const isDone = progress.completedPages.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => navigateTo(p.id)}
                    title={p.title}
                    className={`h-2.5 rounded-full transition-all ${
                      isActive
                        ? 'w-7 bg-sky-600'
                        : isDone
                        ? 'w-2.5 bg-emerald-500 hover:bg-emerald-600'
                        : 'w-2.5 bg-slate-300 hover:bg-slate-400'
                    }`}
                    aria-label={p.title}
                  />
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigateTo('cover')}
                className="min-h-[46px] px-3.5 py-2 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-800 font-bold text-sm flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                title="Keluar ke halaman awal"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden md:inline">Keluar</span>
              </button>

              {currentIdx >= 0 && currentIdx < activePages.length - 1 ? (
                <button
                  type="button"
                  onClick={goNext}
                  className="min-h-[46px] px-5 sm:px-6 py-2 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm sm:text-base flex items-center gap-2 shadow-sm transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Lanjut</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => navigateTo('map')}
                  className="min-h-[46px] px-5 sm:px-6 py-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm sm:text-base flex items-center gap-2 shadow-sm transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Peta Belajar</span>
                  <LayoutGrid className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </footer>
      )}

      {/* Navigation Menu Drawer / Overlay with 3 Teaching Modes */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setMenuOpen(false)}
        >
          <div
            className="bg-white rounded-3xl border border-sky-200 max-w-4xl w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h2 className="font-display text-2xl font-extrabold text-slate-900">
                  Menu Alur Direct Instruction (2 × 35 Menit)
                </h2>
                <p className="text-sm text-slate-600">
                  Pilih mode kegiatan sesuai waktu mengajar atau buka materi mana saja.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm"
              >
                Tutup
              </button>
            </div>

            {/* Mode Switcher */}
            <div className="flex flex-wrap items-center gap-2 bg-slate-100 p-1.5 rounded-2xl">
              {modeOptions.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setLearningMode(m.id);
                  }}
                  className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors ${
                    learningMode === m.id
                      ? 'bg-sky-600 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-white/70'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {activePages.map((page) => {
                const isActive = currentPage === page.id;
                const isDone = progress.completedPages.includes(page.id);
                return (
                  <button
                    key={page.id}
                    type="button"
                    onClick={() => navigateTo(page.id)}
                    className={`p-3.5 rounded-2xl border text-left transition-all flex items-center justify-between gap-3 ${
                      isActive
                        ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                        : isDone
                        ? 'bg-emerald-50 border-emerald-200 text-slate-800 hover:bg-emerald-100'
                        : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-sky-50 hover:border-sky-200'
                    }`}
                  >
                    <div>
                      <div
                        className={`text-xs font-bold ${
                          isActive ? 'text-sky-100' : 'text-slate-500'
                        }`}
                      >
                        {page.stage}
                      </div>
                      <div className="font-display font-bold text-base mt-0.5">
                        {page.shortLabel}
                      </div>
                      {page.optional && (
                        <span
                          className={`text-xs font-semibold ${
                            isActive ? 'text-sky-100' : 'text-amber-700'
                          }`}
                        >
                          Opsional / Pengayaan
                        </span>
                      )}
                    </div>
                    {isDone && (
                      <Star
                        className={`w-5 h-5 shrink-0 ${
                          isActive ? 'fill-amber-300 text-amber-300' : 'fill-amber-400 text-amber-500'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
