import React, { useEffect, useState } from 'react';
import { Award, RotateCcw, Sparkles, Star, Volume2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { audioEngine } from '../utils/audio';
import { ILLUSTRATION_PATHS } from '../data/defaultContent';
import { ResilientBackdrop } from '../components/illustrations/SceneIllustrations';

interface ToyItem {
  id: string;
  name: string;
  targetBin: 'kotak' | 'rak' | 'keranjang';
  image: string;
}

const TOY_ITEMS: ToyItem[] = [
  { id: 'toy-1', name: 'Mobil Merah', targetBin: 'kotak', image: ILLUSTRATION_PATHS.objToyCarRed },
  { id: 'toy-2', name: 'Buku Cerita', targetBin: 'rak', image: ILLUSTRATION_PATHS.objStorybook },
  { id: 'toy-3', name: 'Bola Kuning', targetBin: 'keranjang', image: ILLUSTRATION_PATHS.objYellowBall },
  { id: 'toy-4', name: 'Mobil Biru', targetBin: 'kotak', image: ILLUSTRATION_PATHS.objToyCarBlue },
];

const LEVEL5_CHALLENGES = [
  {
    q: 'Setelah bermain balok, apa yang harus dilakukan?',
    options: ['Merapikan ke kotak', 'Dibiarkan di lantai'],
    correct: 0,
  },
  {
    q: 'Sebelum makan siang, Adi sebaiknya...',
    options: ['Langsung makan', 'Mencuci tangan pakai sabun'],
    correct: 1,
  },
  {
    q: 'Jika ingin main ke rumah teman, kita harus...',
    options: ['Meminta izin kepada Ibu', 'Keluar diam-diam'],
    correct: 0,
  },
  {
    q: 'Jika ada bungkus jajan, kita buang ke...',
    options: ['Kolong meja', 'Tempat sampah'],
    correct: 1,
  },
  {
    q: 'Saat sudah malam dan waktunya istirahat, kita...',
    options: ['Tidur tepat waktu', 'Begadang menonton TV'],
    correct: 0,
  },
];

export const AdventureGamePage: React.FC = () => {
  const { content, markPageCompleted, navigateTo, replaySignal, resolveCharacterNames } = useApp();
  const [level, setLevel] = useState<1 | 2 | 3 | 4 | 5 | 6>(1);
  const [earnedStars, setEarnedStars] = useState(0);

  // Level 1 state
  const [cleanedToys, setCleanedToys] = useState<string[]>([]);
  const [selectedToyId, setSelectedToyId] = useState<string | null>(null);
  const [level1Msg, setLevel1Msg] = useState('Klik atau seret setiap mainan ke tempat penyimpanannya!');

  // Level 2, 3, 4 states
  const [level2Done, setLevel2Done] = useState(false);
  const [level3Done, setLevel3Done] = useState(false);
  const [level4Done, setLevel4Done] = useState(false);
  const [choiceFeedback, setChoiceFeedback] = useState<string | null>(null);

  // Level 5 state
  const [l5Step, setL5Step] = useState(0);
  const [l5Feedback, setL5Feedback] = useState<string | null>(null);

  const resetAll = () => {
    audioEngine.playClick();
    setLevel(1);
    setEarnedStars(0);
    setCleanedToys([]);
    setSelectedToyId(null);
    setLevel1Msg('Klik atau seret setiap mainan ke tempat penyimpanannya!');
    setLevel2Done(false);
    setLevel3Done(false);
    setLevel4Done(false);
    setChoiceFeedback(null);
    setL5Step(0);
    setL5Feedback(null);
  };

  useEffect(() => {
    if (replaySignal > 0) resetAll();
  }, [replaySignal]);

  const placeToy = (toy: ToyItem, bin: 'kotak' | 'rak' | 'keranjang') => {
    if (cleanedToys.includes(toy.id)) return;
    if (toy.targetBin === bin) {
      audioEngine.playCorrect();
      const next = [...cleanedToys, toy.id];
      setCleanedToys(next);
      setSelectedToyId(null);
      if (next.length === TOY_ITEMS.length) {
        setEarnedStars((s) => Math.max(s, 1));
        setLevel1Msg('Hebat! Rumah Adi menjadi rapi!');
        audioEngine.speak(resolveCharacterNames('Hebat! Rumah Adi menjadi rapi!'));
      } else {
        setLevel1Msg(`Bagus! ${toy.name} sudah tersimpan rapi.`);
      }
    } else {
      audioEngine.playWrong();
      setLevel1Msg(`Ups, ${toy.name} lebih cocok disimpan di tempat lain. Coba lagi!`);
    }
  };

  const handleLevelChoice = (
    lvl: 2 | 3 | 4,
    isCorrect: boolean,
    correctNarration: string,
    wrongHint: string
  ) => {
    if (isCorrect) {
      audioEngine.playCorrect();
      setChoiceFeedback(resolveCharacterNames(correctNarration));
      audioEngine.speak(resolveCharacterNames(correctNarration));
      if (lvl === 2) {
        setLevel2Done(true);
        setEarnedStars((s) => Math.max(s, 2));
      } else if (lvl === 3) {
        setLevel3Done(true);
        setEarnedStars((s) => Math.max(s, 3));
      } else if (lvl === 4) {
        setLevel4Done(true);
        setEarnedStars((s) => Math.max(s, 4));
      }
    } else {
      audioEngine.playWrong();
      setChoiceFeedback(wrongHint);
      audioEngine.speak(wrongHint);
    }
  };

  const handleLevel5Pick = (idx: number) => {
    const ch = LEVEL5_CHALLENGES[l5Step];
    if (idx === ch.correct) {
      audioEngine.playCorrect();
      setL5Feedback('Hebat! Jawabanmu benar dan mendapatkan bintang!');
      if (l5Step < LEVEL5_CHALLENGES.length - 1) {
        setTimeout(() => {
          setL5Step((s) => s + 1);
          setL5Feedback(null);
        }, 700);
      } else {
        setEarnedStars(5);
        setLevel(6);
        markPageCompleted('adventure-game', 5);
        audioEngine.playVictory();
        audioEngine.speak('Selamat! Kamu berhasil menjadi Penjaga Rumah Bahagia!');
      }
    } else {
      audioEngine.playWrong();
      setL5Feedback('Yuk pilih perilaku yang lebih baik dan tertib!');
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between gap-3">
      {/* Header & Level Tracker */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            {content.adventureGameTitle}
          </h1>
          <p className="text-sm text-slate-600 font-medium">{content.adventureGameInstruction}</p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200">
            {[1, 2, 3, 4, 5].map((num) => (
              <Star
                key={num}
                className={`w-5 h-5 ${
                  num <= earnedStars
                    ? 'fill-amber-400 text-amber-500'
                    : 'text-slate-300'
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={resetAll}
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs sm:text-sm flex items-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Ulangi Misi</span>
          </button>
        </div>
      </div>

      {/* Level Pills */}
      <div className="flex flex-wrap gap-2">
        {[
          { num: 1, label: 'Level 1: Merapikan' },
          { num: 2, label: 'Level 2: Tangan Bersih' },
          { num: 3, label: 'Level 3: Meminta Izin' },
          { num: 4, label: 'Level 4: Waktu Tidur' },
          { num: 5, label: 'Level 5: Misi Akhir' },
        ].map((item) => (
          <button
            key={item.num}
            type="button"
            onClick={() => {
              audioEngine.playClick();
              setChoiceFeedback(null);
              setLevel(item.num as 1 | 2 | 3 | 4 | 5);
            }}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
              level === item.num
                ? 'bg-sky-600 text-white'
                : item.num <= earnedStars
                ? 'bg-emerald-100 text-emerald-900'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Active Level Stage */}
      {level === 1 && (
        <div className="flex-1 rounded-3xl border-2 border-sky-200 bg-sky-50/70 p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xl font-extrabold text-slate-900">
              Level 1 — Misi Merapikan Rumah
            </h2>
            <span className="text-sm font-bold text-sky-900 tabular-nums">
              {cleanedToys.length}/{TOY_ITEMS.length} Mainan Rapi
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center flex-1">
            {/* Scattered Toys + Adi */}
            <div className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-sky-200 bg-white p-4 min-h-[210px] flex flex-col justify-between">
              <ResilientBackdrop
                src={content.backgrounds.livingRoomImage}
                alt="Ruang tamu Adi"
                className="absolute inset-0 opacity-20"
              />
              <div className="relative z-10 flex items-center justify-between gap-3">
                <div className="hidden sm:flex flex-col items-center gap-1.5 shrink-0">
                  <div className="w-20 h-20 rounded-full overflow-hidden border-3 border-sky-400 shadow-md bg-white">
                    <ResilientBackdrop
                      src={ILLUSTRATION_PATHS.charAdiConfident}
                      alt={resolveCharacterNames('Adi semangat merapikan rumah')}
                      className="object-top"
                    />
                  </div>
                  <span className="text-xs font-extrabold text-sky-900 bg-white/90 px-2.5 py-0.5 rounded-lg border border-sky-200">
                    {content.characters.adi}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2.5 flex-1">
                  {TOY_ITEMS.map((toy) => {
                    const isDone = cleanedToys.includes(toy.id);
                    const isPicked = selectedToyId === toy.id;
                    return (
                      <button
                        key={toy.id}
                        type="button"
                        disabled={isDone}
                        draggable={!isDone}
                        onDragStart={(e) => {
                          setSelectedToyId(toy.id);
                          e.dataTransfer.setData('text/plain', toy.id);
                        }}
                        onClick={() => {
                          audioEngine.playClick();
                          setSelectedToyId(isPicked ? null : toy.id);
                        }}
                        className={`p-2 rounded-xl border-2 flex flex-col items-center gap-1.5 transition-all ${
                          isDone
                            ? 'opacity-35 bg-emerald-50 border-emerald-300'
                            : isPicked
                            ? 'bg-sky-100 border-sky-600 scale-105 shadow'
                            : 'bg-white border-amber-300 hover:border-sky-400'
                        }`}
                      >
                        <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-50 border border-slate-200">
                          <ResilientBackdrop src={toy.image} alt={toy.name} />
                        </div>
                        <span className="text-xs font-bold text-slate-800">{toy.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="relative z-10 mt-2 text-xs sm:text-sm font-bold text-slate-800 bg-amber-50 px-3 py-2 rounded-xl border border-amber-200">
                {level1Msg}
              </div>
            </div>

            {/* 3 Target Storage Destinations */}
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                {
                  key: 'kotak' as const,
                  label: 'Kotak Mainan',
                  hint: 'Untuk Mobil-mobilan',
                  image: ILLUSTRATION_PATHS.objToyBox,
                },
                {
                  key: 'rak' as const,
                  label: 'Rak Buku',
                  hint: 'Untuk Buku Cerita',
                  image: ILLUSTRATION_PATHS.objBookshelf,
                },
                {
                  key: 'keranjang' as const,
                  label: 'Tempat Penyimpanan',
                  hint: 'Untuk Bola',
                  image: ILLUSTRATION_PATHS.objStorageBasket,
                },
              ].map((bin) => (
                <button
                  key={bin.key}
                  type="button"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const toyId = e.dataTransfer.getData('text/plain') || selectedToyId;
                    const toy = TOY_ITEMS.find((t) => t.id === toyId);
                    if (toy) placeToy(toy, bin.key);
                  }}
                  onClick={() => {
                    const toy = TOY_ITEMS.find((t) => t.id === selectedToyId);
                    if (toy) placeToy(toy, bin.key);
                  }}
                  className={`p-3.5 rounded-2xl border-3 border-dashed flex flex-col items-center justify-center text-center gap-2 min-h-[168px] transition-colors ${
                    selectedToyId
                      ? 'border-sky-500 bg-white hover:bg-sky-100'
                      : 'border-amber-300 bg-white/80'
                  }`}
                >
                  <div className="w-20 h-20 rounded-2xl overflow-hidden border border-amber-200 bg-white shadow-xs">
                    <ResilientBackdrop src={bin.image} alt={bin.label} />
                  </div>
                  <div className="font-display font-bold text-base text-slate-900">{bin.label}</div>
                  <div className="text-xs text-slate-600">{bin.hint}</div>
                </button>
              ))}
            </div>
          </div>

          {cleanedToys.length === TOY_ITEMS.length && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setChoiceFeedback(null);
                  setLevel(2);
                }}
                className="px-6 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-base shadow-sm"
              >
                Lanjut ke Level 2
              </button>
            </div>
          )}
        </div>
      )}

      {(level === 2 || level === 3 || level === 4) && (
        <div className="flex-1 rounded-3xl border-2 border-sky-200 bg-sky-50/60 p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900">
              {level === 2 && 'Level 2 — Misi Tangan Bersih'}
              {level === 3 && 'Level 3 — Misi Meminta Izin'}
              {level === 4 && 'Level 4 — Misi Waktu Tidur'}
            </h2>
            <button
              type="button"
              onClick={() =>
                audioEngine.speak(
                  level === 2
                    ? `${content.characters.adi} akan makan. Apa yang harus dilakukan?`
                    : level === 3
                    ? `${content.characters.adi} ingin pergi bermain. Apa yang harus dilakukan?`
                    : `${content.characters.ayah} mengingatkan bahwa hari sudah malam. Apa yang dilakukan ${content.characters.adi}?`
                )
              }
              className="px-3.5 py-2 rounded-xl bg-white border border-sky-200 text-sky-900 text-xs font-bold flex items-center gap-1.5"
            >
              <Volume2 className="w-4 h-4" />
              <span>Bacakan Soal</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center flex-1">
            {/* 3D Scene Card */}
            <div className="md:col-span-5 rounded-2xl bg-white border border-sky-200 p-4 flex flex-col items-center justify-center min-h-[220px] gap-3">
              {level === 2 && (
                <>
                  <div className="w-full max-w-[270px] aspect-[4/3] rounded-2xl overflow-hidden border border-sky-200 shadow-xs">
                    <ResilientBackdrop
                      src={level2Done ? ILLUSTRATION_PATHS.actWashHands : ILLUSTRATION_PATHS.actDirtyHands}
                      alt={
                        level2Done
                          ? resolveCharacterNames(`${content.characters.adi} mencuci tangan dengan bersih`)
                          : resolveCharacterNames(`${content.characters.adi} melihat tangannya masih kotor`)
                      }
                    />
                  </div>
                  <span className="text-sm font-bold text-sky-800 text-center">
                    {level2Done
                      ? `${content.characters.adi} mencuci tangan dengan bersih!`
                      : `${content.characters.adi} akan makan.`}
                  </span>
                </>
              )}
              {level === 3 && (
                <>
                  <div className="w-full max-w-[270px] aspect-[4/3] rounded-2xl overflow-hidden border border-sky-200 shadow-xs">
                    <ResilientBackdrop
                      src={level3Done ? ILLUSTRATION_PATHS.actAskPermission : ILLUSTRATION_PATHS.actLeaveNoAsk}
                      alt={
                        level3Done
                          ? resolveCharacterNames(`${content.characters.adi} berpamitan sopan kepada ${content.characters.ibu}`)
                          : resolveCharacterNames(`${content.characters.adi} ingin pergi bermain tanpa pamit`)
                      }
                    />
                  </div>
                  <span className="text-sm font-bold text-sky-800 text-center">
                    {level3Done
                      ? `${content.characters.adi} berpamitan sopan kepada ${content.characters.ibu}!`
                      : `${content.characters.adi} ingin pergi bermain.`}
                  </span>
                </>
              )}
              {level === 4 && (
                <>
                  <div className="w-full max-w-[270px] aspect-[4/3] rounded-2xl overflow-hidden border border-indigo-200 shadow-xs">
                    <ResilientBackdrop
                      src={level4Done ? ILLUSTRATION_PATHS.actSleepOntime : ILLUSTRATION_PATHS.actSleepLate}
                      alt={
                        level4Done
                          ? resolveCharacterNames(`${content.characters.adi} tidur tepat waktu dengan tenang`)
                          : resolveCharacterNames(`${content.characters.adi} mengantuk karena belum tidur`)
                      }
                    />
                  </div>
                  <span className="text-sm font-bold text-indigo-900 text-center">
                    {level4Done
                      ? `${content.characters.adi} bersiap tidur dengan tenang.`
                      : `${content.characters.ayah} mengingatkan hari sudah malam.`}
                  </span>
                </>
              )}
            </div>

            {/* Choices */}
            <div className="md:col-span-7 space-y-3">
              {level === 2 &&
                [
                  { label: 'Mencuci tangan', ok: true },
                  { label: 'Langsung makan', ok: false },
                  { label: 'Bermain terlebih dahulu', ok: false },
                ].map((c, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      handleLevelChoice(
                        2,
                        c.ok,
                        'Bagus! Kita harus mencuci tangan sebelum makan agar tangan bersih.',
                        'Yuk ingat lagi! Sebelum makan tangan harus dicuci pakai sabun.'
                      )
                    }
                    className="w-full p-4 rounded-2xl border-2 border-slate-200 bg-white hover:border-sky-400 hover:bg-sky-50 text-left font-bold text-lg text-slate-900 transition-colors"
                  >
                    {c.label}
                  </button>
                ))}

              {level === 3 &&
                [
                  { label: 'Meminta izin kepada Ibu', ok: true },
                  { label: 'Pergi diam-diam', ok: false },
                  { label: 'Berbohong', ok: false },
                ].map((c, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      handleLevelChoice(
                        3,
                        c.ok,
                        'Hebat! Kita harus meminta izin sebelum pergi.',
                        'Kalau pergi tanpa izin atau berbohong, Ibu akan khawatir.'
                      )
                    }
                    className="w-full p-4 rounded-2xl border-2 border-slate-200 bg-white hover:border-sky-400 hover:bg-sky-50 text-left font-bold text-lg text-slate-900 transition-colors"
                  >
                    {resolveCharacterNames(c.label)}
                  </button>
                ))}

              {level === 4 &&
                [
                  { label: 'Tidur tepat waktu', ok: true },
                  { label: 'Terus bermain', ok: false },
                  { label: 'Menonton televisi', ok: false },
                ].map((c, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      handleLevelChoice(
                        4,
                        c.ok,
                        'Tidur tepat waktu membuat tubuh kita beristirahat.',
                        'Kalau tidur terlalu malam, besok kita bisa lelah di sekolah.'
                      )
                    }
                    className="w-full p-4 rounded-2xl border-2 border-slate-200 bg-white hover:border-sky-400 hover:bg-sky-50 text-left font-bold text-lg text-slate-900 transition-colors"
                  >
                    {c.label}
                  </button>
                ))}

              {choiceFeedback && (
                <div className="p-3.5 rounded-2xl bg-emerald-100 border border-emerald-300 text-emerald-950 font-bold text-sm sm:text-base">
                  {choiceFeedback}
                </div>
              )}
            </div>
          </div>

          {((level === 2 && level2Done) ||
            (level === 3 && level3Done) ||
            (level === 4 && level4Done)) && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setChoiceFeedback(null);
                  setLevel((level + 1) as 3 | 4 | 5);
                }}
                className="px-6 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-base"
              >
                Lanjut ke Level {level + 1}
              </button>
            </div>
          )}
        </div>
      )}

      {level === 5 && (
        <div className="flex-1 rounded-3xl border-2 border-indigo-200 bg-indigo-50/60 p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900">
              Level 5 — Misi Rumah Bahagia ({l5Step + 1}/5)
            </h2>
            <span className="text-sm font-bold text-indigo-800">5 Tantangan Cepat</span>
          </div>

          <div className="bg-white rounded-2xl border border-indigo-200 p-6 space-y-4">
            <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
              {resolveCharacterNames(LEVEL5_CHALLENGES[l5Step].q)}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {LEVEL5_CHALLENGES[l5Step].options.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleLevel5Pick(idx)}
                  className="p-4 rounded-2xl border-2 border-indigo-200 bg-indigo-50/50 hover:bg-indigo-100 hover:border-indigo-500 font-bold text-lg text-slate-900 text-left transition-colors"
                >
                  {resolveCharacterNames(opt)}
                </button>
              ))}
            </div>

            {l5Feedback && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 font-bold text-sm">
                {l5Feedback}
              </div>
            )}
          </div>
        </div>
      )}

      {level === 6 && (
        <div className="relative flex-1 rounded-3xl border-2 border-amber-300 bg-gradient-to-br from-amber-50 via-white to-emerald-50 p-6 flex flex-col items-center justify-center text-center gap-4 overflow-hidden">
          {/* Confetti Pieces */}
          {Array.from({ length: 16 }).map((_, idx) => (
            <span
              key={idx}
              className="pointer-events-none absolute top-0 w-3 h-3 rounded-xs animate-confetti"
              style={{
                left: `${6 + idx * 6}%`,
                backgroundColor: ['#F59E0B', '#10B981', '#0EA5E9', '#F43F5E'][idx % 4],
                animationDelay: `${(idx % 5) * 0.4}s`,
              }}
            />
          ))}

          <div className="z-10 w-full max-w-sm aspect-[16/9] rounded-2xl overflow-hidden border-4 border-amber-300 shadow-lg bg-white">
            <ResilientBackdrop
              src={ILLUSTRATION_PATHS.storyHappyFamily}
              alt={resolveCharacterNames('Keluarga Adi bahagia bersama di rumah yang rapi')}
            />
          </div>

          <div className="z-10 space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 text-amber-700 font-extrabold text-sm">
              <Sparkles className="w-5 h-5" />
              <span>5 Bintang Terkumpul!</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              SELAMAT! KAMU BERHASIL MENJADI PENJAGA RUMAH BAHAGIA!
            </h2>
          </div>

          <div className="z-10 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={resetAll}
              className="px-5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm"
            >
              Main Lagi
            </button>
            {content.features.showCertificate && (
              <button
                type="button"
                onClick={() => navigateTo('certificate')}
                className="px-6 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-base flex items-center gap-2 shadow-sm"
              >
                <Award className="w-5 h-5" />
                <span>Lihat Sertifikat Digital</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
