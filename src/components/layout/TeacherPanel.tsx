import React, { useState } from 'react';
import {
  Check,
  Edit3,
  Image as ImageIcon,
  Maximize2,
  Minimize2,
  RotateCcw,
  Sliders,
  ToggleLeft,
  ToggleRight,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ASSET_PATHS, PAGE_SEQUENCE } from '../../data/defaultContent';
import { BackgroundPreset, BackgroundSettings, FeatureFlags, LearningMode } from '../../types/app';
import { audioEngine } from '../../utils/audio';

export const TeacherPanel: React.FC = () => {
  const {
    teacherPanelOpen,
    setTeacherPanelOpen,
    audioSettings,
    updateAudioSettings,
    learningMode,
    setLearningMode,
    navigateTo,
    presentationMode,
    setPresentationMode,
    resetProgress,
    content,
    updateContent,
    resetContentToDefault,
    progress,
    setStudentName,
  } = useApp();

  const [tab, setTab] = useState<'controls' | 'features' | 'text' | 'background'>('controls');
  const [confirmReset, setConfirmReset] = useState(false);

  if (!teacherPanelOpen) return null;

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore if fullscreen is blocked by iframe sandbox
    }
  };

  const toggleFeature = (key: keyof FeatureFlags) => {
    updateContent((prev) => ({
      ...prev,
      features: { ...prev.features, [key]: !prev.features[key] },
    }));
  };

  const handleImageUpload = (
    field: keyof Pick<
      BackgroundSettings,
      'coverImage' | 'mapImage' | 'livingRoomImage' | 'kitchenImage' | 'gardenImage'
    >,
    file: File | undefined
  ) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateContent((prev) => ({
          ...prev,
          backgrounds: { ...prev.backgrounds, [field]: reader.result as string },
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-end"
      onClick={() => setTeacherPanelOpen(false)}
    >
      <aside
        className="w-full max-w-2xl h-full bg-white shadow-2xl border-l border-slate-200 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-extrabold text-slate-900">
              Panel Kontrol & Editor Lengkap Guru
            </h2>
            <p className="text-xs text-slate-500">
              Edit fitur, semua teks materi, cerita, kuis, dan gambar background tanpa kode.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setTeacherPanelOpen(false)}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700"
            aria-label="Tutup Panel Guru"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 4 Tabs */}
        <div className="px-6 pt-3 pb-3 flex flex-wrap gap-2 border-b border-slate-100">
          {[
            { id: 'controls' as const, label: 'Kontrol Kelas', icon: Sliders },
            { id: 'features' as const, label: 'Edit Fitur', icon: ToggleRight },
            { id: 'text' as const, label: 'Edit Teks & Materi', icon: Edit3 },
            { id: 'background' as const, label: 'Edit Background', icon: ImageIcon },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-colors ${
                  tab === t.id
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {tab === 'controls' && (
            <>
              {/* Teaching Mode (2x35 Minutes) */}
              <section className="space-y-2.5">
                <h3 className="font-display font-bold text-base text-slate-900">
                  Mode Alokasi Waktu (2 × 35 Menit)
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(
                    [
                      { id: 'all', title: 'Semua Menu', sub: 'Lengkap' },
                      { id: 'pembelajaran', title: 'Pembelajaran', sub: 'Tahap 1–2' },
                      { id: 'latihan', title: 'Latihan', sub: 'Tahap 3–4' },
                      { id: 'evaluasi', title: 'Evaluasi', sub: 'Tahap 5' },
                    ] as { id: LearningMode; title: string; sub: string }[]
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setLearningMode(m.id)}
                      className={`p-3 rounded-xl border text-left transition-colors ${
                        learningMode === m.id
                          ? 'bg-sky-600 border-sky-700 text-white'
                          : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-sky-50'
                      }`}
                    >
                      <div className="font-bold text-sm">{m.title}</div>
                      <div
                        className={`text-xs ${
                          learningMode === m.id ? 'text-sky-100' : 'text-slate-500'
                        }`}
                      >
                        {m.sub}
                      </div>
                    </button>
                  ))}
                </div>
              </section>

              {/* Audio Controls */}
              <section className="space-y-3">
                <h3 className="font-display font-bold text-base text-slate-900 flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-sky-600" />
                  <span>Pengaturan Suara & Narasi</span>
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      updateAudioSettings({ soundEnabled: !audioSettings.soundEnabled })
                    }
                    className={`p-3 rounded-xl border font-bold text-sm text-left flex items-center justify-between ${
                      audioSettings.soundEnabled
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    <span>Suara & Narasi</span>
                    <span>{audioSettings.soundEnabled ? 'Aktif' : 'Mati'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      updateAudioSettings({ musicEnabled: !audioSettings.musicEnabled })
                    }
                    className={`p-3 rounded-xl border font-bold text-sm text-left flex items-center justify-between ${
                      audioSettings.musicEnabled
                        ? 'bg-sky-50 border-sky-200 text-sky-900'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    <span>Musik Latar</span>
                    <span>{audioSettings.musicEnabled ? 'Aktif' : 'Mati'}</span>
                  </button>
                </div>

                <div className="space-y-2 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                    <label htmlFor="teacher-vol">Volume Utama</label>
                    <span className="tabular-nums">{Math.round(audioSettings.volume * 100)}%</span>
                  </div>
                  <input
                    id="teacher-vol"
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={audioSettings.volume}
                    onChange={(e) => updateAudioSettings({ volume: parseFloat(e.target.value) })}
                    className="w-full accent-sky-600"
                  />

                  <div className="flex items-center justify-between text-xs font-semibold text-slate-700 pt-2">
                    <label htmlFor="teacher-rate">Kecepatan Narasi Suara</label>
                    <span className="tabular-nums">{audioSettings.speechRate.toFixed(2)}x</span>
                  </div>
                  <input
                    id="teacher-rate"
                    type="range"
                    min={0.7}
                    max={1.25}
                    step={0.05}
                    value={audioSettings.speechRate}
                    onChange={(e) =>
                      updateAudioSettings({ speechRate: parseFloat(e.target.value) })
                    }
                    className="w-full accent-sky-600"
                  />
                </div>
              </section>

              {/* Presentation & Display */}
              <section className="space-y-3">
                <h3 className="font-display font-bold text-base text-slate-900">
                  Tampilan Proyektor
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPresentationMode(!presentationMode)}
                    className={`p-3 rounded-xl border font-bold text-sm flex items-center justify-center gap-2 ${
                      presentationMode
                        ? 'bg-sky-600 text-white border-sky-600'
                        : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <Check className="w-4 h-4" />
                    <span>Mode Presentasi</span>
                  </button>
                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 font-bold text-sm flex items-center justify-center gap-2"
                  >
                    {document.fullscreenElement ? (
                      <Minimize2 className="w-4 h-4" />
                    ) : (
                      <Maximize2 className="w-4 h-4" />
                    )}
                    <span>Layar Penuh</span>
                  </button>
                </div>
              </section>

              {/* Direct Navigation for Teacher */}
              <section className="space-y-2.5">
                <h3 className="font-display font-bold text-base text-slate-900">
                  Buka Tahap / Materi Secara Langsung
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {PAGE_SEQUENCE.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        navigateTo(p.id);
                        setTeacherPanelOpen(false);
                      }}
                      className="px-3 py-2 rounded-xl bg-slate-50 hover:bg-sky-50 border border-slate-200 hover:border-sky-300 text-left text-xs font-bold text-slate-800 transition-colors"
                    >
                      {p.order}. {p.shortLabel}
                    </button>
                  ))}
                </div>
              </section>

              {/* Reset Progress */}
              <section className="pt-2 border-t border-slate-200 flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-sm text-slate-900">Reset Progres Murid</div>
                  <div className="text-xs text-slate-500">
                    Menghapus bintang, skor kuis, dan status selesai untuk kelas baru.
                  </div>
                </div>
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="px-4 py-2 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-800 font-bold text-xs shrink-0"
                  >
                    Reset Progres
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        resetProgress();
                        setConfirmReset(false);
                      }}
                      className="px-3 py-2 rounded-xl bg-rose-600 text-white font-bold text-xs"
                    >
                      Ya, Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-3 py-2 rounded-xl bg-slate-200 text-slate-800 font-bold text-xs"
                    >
                      Batal
                    </button>
                  </div>
                )}
              </section>
            </>
          )}

          {tab === 'features' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-xs font-medium text-sky-900">
                Aktifkan atau nonaktifkan fitur sesuai kebutuhan RPP / RPM dan alokasi waktu kelas.
              </div>

              {(
                [
                  {
                    key: 'showCpTpBanner',
                    title: 'Tampilkan Capaian & Tujuan Pembelajaran (CP/TP)',
                    desc: 'Menampilkan tujuan belajar resmi di halaman pembuka dan peta.',
                  },
                  {
                    key: 'enableStorytellingPrompt',
                    title: 'Tombol Bercerita Murid ("Aku ingin bercerita!")',
                    desc: 'Memungkinkan murid berbagi pengalaman aturan rumah di kelas.',
                  },
                  {
                    key: 'showExtraAdventureGame',
                    title: 'Fitur Tambahan: Game Misi Rumah Bahagia (5 Level)',
                    desc: 'Dapat dimatikan jika waktu 2×35 menit hanya fokus pada latihan inti.',
                  },
                  {
                    key: 'showReflection',
                    title: 'Halaman Refleksi Akhir Pembelajaran',
                    desc: 'Menampilkan 5 pertanyaan refleksi lisan/gambar/perasaan.',
                  },
                  {
                    key: 'showCertificate',
                    title: 'Halaman Sertifikat Penghargaan',
                    desc: 'Sertifikat Penjaga Rumah Bahagia siap cetak/PDF.',
                  },
                  {
                    key: 'showProgressStars',
                    title: 'Indikator Kemajuan & Bintang di Header',
                    desc: 'Menampilkan persentase selesai dan jumlah bintang murid.',
                  },
                ] as { key: keyof FeatureFlags; title: string; desc: string }[]
              ).map((item) => {
                const enabled = content.features[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => toggleFeature(item.key)}
                    className={`w-full p-4 rounded-2xl border-2 text-left flex items-center justify-between gap-4 transition-colors ${
                      enabled
                        ? 'bg-emerald-50/70 border-emerald-300'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-sm text-slate-900">{item.title}</div>
                      <div className="text-xs text-slate-600 mt-0.5">{item.desc}</div>
                    </div>
                    {enabled ? (
                      <ToggleRight className="w-8 h-8 text-emerald-600 shrink-0" />
                    ) : (
                      <ToggleLeft className="w-8 h-8 text-slate-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {tab === 'text' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between bg-amber-50 border border-amber-200 p-3.5 rounded-xl">
                <p className="text-xs font-medium text-amber-900">
                  Semua perubahan teks langsung tersimpan otomatis di perangkat ini.
                </p>
                <button
                  type="button"
                  onClick={resetContentToDefault}
                  className="px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-amber-900 font-bold text-xs flex items-center gap-1 shrink-0 hover:bg-amber-100"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Semua</span>
                </button>
              </div>

              {/* Identitas, CP, TP */}
              <div className="space-y-3">
                <h4 className="font-display font-bold text-sm text-slate-900">
                  Judul, CP, TP & Sertifikat
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={content.appTitle}
                    onChange={(e) => updateContent((p) => ({ ...p, appTitle: e.target.value }))}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
                    placeholder="Judul Aplikasi"
                  />
                  <input
                    type="text"
                    value={content.appSubtitle}
                    onChange={(e) => updateContent((p) => ({ ...p, appSubtitle: e.target.value }))}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
                    placeholder="Subjudul Aplikasi"
                  />
                </div>
                <label className="text-xs font-bold text-slate-600 block">
                  Capaian Pembelajaran (CP)
                </label>
                <textarea
                  rows={2}
                  value={content.capaianPembelajaran}
                  onChange={(e) =>
                    updateContent((p) => ({ ...p, capaianPembelajaran: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
                <label className="text-xs font-bold text-slate-600 block">
                  Tujuan Pembelajaran (TP)
                </label>
                <textarea
                  rows={2}
                  value={content.tujuanPembelajaran}
                  onChange={(e) =>
                    updateContent((p) => ({ ...p, tujuanPembelajaran: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
                <label className="text-xs font-bold text-slate-600 block">
                  Tujuan Ramah Anak (Cover)
                </label>
                <input
                  type="text"
                  value={content.tujuanMuridSederhana}
                  onChange={(e) =>
                    updateContent((p) => ({ ...p, tujuanMuridSederhana: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
                <label className="text-xs font-bold text-slate-600 block">
                  Nama Murid di Sertifikat
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Aisyah Putri"
                  value={progress.studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              {/* Character Names */}
              <div className="space-y-2">
                <h4 className="font-display font-bold text-sm text-slate-900">Nama Karakter</h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(['adi', 'sari', 'ibu', 'ayah'] as const).map((key) => (
                    <input
                      key={key}
                      type="text"
                      value={content.characters[key]}
                      onChange={(e) =>
                        updateContent((p) => ({
                          ...p,
                          characters: { ...p.characters, [key]: e.target.value },
                        }))
                      }
                      className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-sm"
                      aria-label={`Nama ${key}`}
                    />
                  ))}
                </div>
              </div>

              {/* 5 Materi Pokok Titles & Key Texts */}
              <div className="space-y-2.5">
                <h4 className="font-display font-bold text-sm text-slate-900">
                  5 Materi Pokok (A – E)
                </h4>
                <input
                  type="text"
                  value={content.rulesSectionTitle}
                  onChange={(e) =>
                    updateContent((p) => ({ ...p, rulesSectionTitle: e.target.value }))
                  }
                  className="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold"
                />
                <textarea
                  rows={2}
                  value={content.rulesExplanation1}
                  onChange={(e) =>
                    updateContent((p) => ({ ...p, rulesExplanation1: e.target.value }))
                  }
                  className="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-xs"
                />
                <input
                  type="text"
                  value={content.importanceTitle}
                  onChange={(e) =>
                    updateContent((p) => ({ ...p, importanceTitle: e.target.value }))
                  }
                  className="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold"
                />
                <input
                  type="text"
                  value={content.benefitsTitle}
                  onChange={(e) =>
                    updateContent((p) => ({ ...p, benefitsTitle: e.target.value }))
                  }
                  className="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold"
                />
                <input
                  type="text"
                  value={content.consequencesTitle}
                  onChange={(e) =>
                    updateContent((p) => ({ ...p, consequencesTitle: e.target.value }))
                  }
                  className="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold"
                />
                <input
                  type="text"
                  value={content.examplesTitle}
                  onChange={(e) =>
                    updateContent((p) => ({ ...p, examplesTitle: e.target.value }))
                  }
                  className="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold"
                />
              </div>

              {/* Story Scenes */}
              <div className="space-y-2">
                <h4 className="font-display font-bold text-sm text-slate-900">
                  Cerita Digital (8 Adegan)
                </h4>
                {content.storyScenes.map((scene, idx) => (
                  <div key={scene.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                    <div className="text-xs font-bold text-slate-600">
                      Adegan {scene.id}: {scene.title}
                    </div>
                    <textarea
                      rows={2}
                      value={scene.narration}
                      onChange={(e) =>
                        updateContent((prev) => {
                          const next = [...prev.storyScenes];
                          next[idx] = { ...next[idx], narration: e.target.value };
                          return { ...prev, storyScenes: next };
                        })
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                    />
                  </div>
                ))}
              </div>

              {/* Quiz Questions */}
              <div className="space-y-2">
                <h4 className="font-display font-bold text-sm text-slate-900">
                  Soal Kuis Evaluasi (10 Soal)
                </h4>
                {content.quizQuestions.map((q, qIdx) => (
                  <div key={q.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                    <div className="text-xs font-bold text-sky-800">
                      Soal {q.id} ({q.topic})
                    </div>
                    <input
                      type="text"
                      value={q.question}
                      onChange={(e) =>
                        updateContent((prev) => {
                          const next = [...prev.quizQuestions];
                          next[qIdx] = { ...next[qIdx], question: e.target.value };
                          return { ...prev, quizQuestions: next };
                        })
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white font-semibold"
                    />
                    <div className="grid grid-cols-2 gap-1.5">
                      {q.options.map((opt, optIdx) => (
                        <input
                          key={optIdx}
                          type="text"
                          value={opt}
                          onChange={(e) =>
                            updateContent((prev) => {
                              const next = [...prev.quizQuestions];
                              const nextOpts = [...next[qIdx].options];
                              nextOpts[optIdx] = e.target.value;
                              next[qIdx] = { ...next[qIdx], options: nextOpts };
                              return { ...prev, quizQuestions: next };
                            })
                          }
                          className={`px-2 py-1 rounded-lg border text-xs bg-white ${
                            optIdx === q.correctIndex ? 'border-emerald-400 font-bold' : 'border-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'background' && (
            <div className="space-y-5">
              {/* Theme Color Preset */}
              <section className="space-y-2.5">
                <h4 className="font-display font-bold text-sm text-slate-900">
                  Tema Warna Latar Belakang Layar
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {(
                    [
                      { id: 'sky-warm', label: 'Langit Biru Cerah', swatch: 'bg-sky-100' },
                      { id: 'mint-fresh', label: 'Hijau Taman Segar', swatch: 'bg-emerald-100' },
                      { id: 'sun-pastel', label: 'Kuning Mentari', swatch: 'bg-amber-100' },
                      { id: 'peach-cozy', label: 'Pastel Hangat', swatch: 'bg-rose-100' },
                      { id: 'custom', label: 'Warna Kustom', swatch: 'bg-slate-200' },
                    ] as { id: BackgroundPreset; label: string; swatch: string }[]
                  ).map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() =>
                        updateContent((p) => ({
                          ...p,
                          backgrounds: { ...p.backgrounds, preset: preset.id },
                        }))
                      }
                      className={`p-3 rounded-xl border-2 text-left flex items-center gap-2.5 ${
                        content.backgrounds.preset === preset.id
                          ? 'border-sky-600 bg-sky-50'
                          : 'border-slate-200 bg-white'
                      }`}
                    >
                      <span className={`w-6 h-6 rounded-lg border border-slate-300 ${preset.swatch}`} />
                      <span className="text-xs font-bold text-slate-800">{preset.label}</span>
                    </button>
                  ))}
                </div>

                {content.backgrounds.preset === 'custom' && (
                  <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <div>
                      <label className="text-xs font-bold text-slate-600 block mb-1">
                        Warna Latar Luar
                      </label>
                      <input
                        type="color"
                        value={content.backgrounds.customBgColor}
                        onChange={(e) =>
                          updateContent((p) => ({
                            ...p,
                            backgrounds: { ...p.backgrounds, customBgColor: e.target.value },
                          }))
                        }
                        className="w-full h-10 rounded-lg cursor-pointer"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-600 block mb-1">
                        Warna Panel Utama
                      </label>
                      <input
                        type="color"
                        value={content.backgrounds.customCardColor}
                        onChange={(e) =>
                          updateContent((p) => ({
                            ...p,
                            backgrounds: { ...p.backgrounds, customCardColor: e.target.value },
                          }))
                        }
                        className="w-full h-10 rounded-lg cursor-pointer"
                      />
                    </div>
                  </div>
                )}
              </section>

              {/* Scene & Room Image Backgrounds */}
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-display font-bold text-sm text-slate-900">
                    Gambar Background Ruangan & Cover
                  </h4>
                  <button
                    type="button"
                    onClick={() =>
                      updateContent((p) => ({
                        ...p,
                        backgrounds: {
                          ...p.backgrounds,
                          coverImage: ASSET_PATHS.cover,
                          mapImage: ASSET_PATHS.map,
                          livingRoomImage: ASSET_PATHS.livingRoom,
                          kitchenImage: ASSET_PATHS.kitchen,
                          gardenImage: ASSET_PATHS.garden,
                        },
                      }))
                    }
                    className="text-xs font-bold text-sky-700 hover:underline"
                  >
                    Kembalikan Gambar Bawaan
                  </button>
                </div>

                {(
                  [
                    { key: 'coverImage', label: 'Background Halaman Cover' },
                    { key: 'mapImage', label: 'Background Peta Rumah' },
                    { key: 'livingRoomImage', label: 'Background Ruang Keluarga' },
                    { key: 'kitchenImage', label: 'Background Dapur & Ruang Makan' },
                    { key: 'gardenImage', label: 'Background Taman Keluarga' },
                  ] as const
                ).map((item) => (
                  <div
                    key={item.key}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={content.backgrounds[item.key]}
                        alt={item.label}
                        className="w-16 h-10 rounded-lg object-cover border border-slate-200 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 truncate">{item.label}</div>
                        <div className="text-[11px] text-slate-500">
                          Unggah foto/ilustrasi sekolah atau pilih gambar bawaan.
                        </div>
                      </div>
                    </div>

                    <label className="px-3 py-1.5 rounded-xl bg-white border border-sky-300 hover:bg-sky-50 text-sky-900 font-bold text-xs flex items-center gap-1.5 cursor-pointer shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Ganti Gambar</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleImageUpload(item.key, e.target.files?.[0])}
                      />
                    </label>
                  </div>
                ))}
              </section>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};
