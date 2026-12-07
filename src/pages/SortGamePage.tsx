import React, { useEffect, useState } from 'react';
import { CheckCircle2, RotateCcw, Star, ThumbsDown, ThumbsUp, Volume2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SortCardItem } from '../types/app';
import { audioEngine } from '../utils/audio';
import { BehaviorCardVisual } from '../components/illustrations/ConceptVisuals';

export const SortGamePage: React.FC = () => {
  const { content, markPageCompleted, replaySignal, resolveCharacterNames } = useApp();
  const [placedMap, setPlacedMap] = useState<Record<string, 'tertib' | 'tidak-tertib'>>({});
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [draggedCardId, setDraggedCardId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'good' | 'try'; text: string } | null>(null);
  const [score, setScore] = useState(0);

  const remainingCards = content.sortCards.filter((c) => !placedMap[c.id]);
  const tertibCards = content.sortCards.filter((c) => placedMap[c.id] === 'tertib');
  const tidakTertibCards = content.sortCards.filter((c) => placedMap[c.id] === 'tidak-tertib');
  const isFinished = remainingCards.length === 0;

  const resetGame = () => {
    audioEngine.playClick();
    setPlacedMap({});
    setSelectedCardId(null);
    setDraggedCardId(null);
    setFeedback(null);
    setScore(0);
  };

  useEffect(() => {
    if (replaySignal > 0) {
      resetGame();
    }
  }, [replaySignal]);

  const attemptPlace = (card: SortCardItem, targetZone: 'tertib' | 'tidak-tertib') => {
    if (placedMap[card.id]) return;

    if (card.category === targetZone) {
      audioEngine.playCorrect();
      const nextMap = { ...placedMap, [card.id]: targetZone };
      setPlacedMap(nextMap);
      setSelectedCardId(null);
      setScore((s) => s + 10);
      const msg = 'Hebat! Kamu memilih perilaku yang tepat!';
      setFeedback({ type: 'good', text: msg });
      audioEngine.speak(msg);

      if (Object.keys(nextMap).length === content.sortCards.length) {
        audioEngine.playVictory();
        markPageCompleted('sort-game', 3);
      }
    } else {
      audioEngine.playWrong();
      const msg = 'Yuk, coba pikirkan lagi. Apakah perilaku ini mengikuti aturan di rumah?';
      setFeedback({ type: 'try', text: msg });
      audioEngine.speak(msg);
      setSelectedCardId(null);
    }
  };

  const handleDropZone = (e: React.DragEvent, zone: 'tertib' | 'tidak-tertib') => {
    e.preventDefault();
    const id = e.dataTransfer.getData('text/plain') || draggedCardId;
    const card = content.sortCards.find((c) => c.id === id);
    if (card) attemptPlace(card, zone);
    setDraggedCardId(null);
  };

  const handleZoneClick = (zone: 'tertib' | 'tidak-tertib') => {
    if (!selectedCardId) return;
    const card = content.sortCards.find((c) => c.id === selectedCardId);
    if (card) attemptPlace(card, zone);
  };

  return (
    <div className="flex-1 flex flex-col justify-between gap-3">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            {content.sortGameTitle}
          </h1>
          <p className="text-sm text-slate-600 font-medium">{content.sortGameInstruction}</p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 font-bold text-sm text-amber-900 tabular-nums flex items-center gap-1.5">
            <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
            <span>Skor: {score}</span>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-sky-50 border border-sky-200 font-bold text-sm text-sky-900 tabular-nums">
            {Object.keys(placedMap).length}/{content.sortCards.length} Kartu
          </div>
          <button
            type="button"
            onClick={() => audioEngine.speak(content.sortGameInstruction)}
            className="p-2.5 rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-900"
            title="Dengar Petunjuk"
          >
            <Volume2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={resetGame}
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm flex items-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Ulangi</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`px-4 py-2.5 rounded-2xl border font-bold text-sm sm:text-base flex items-center gap-2 ${
            feedback.type === 'good'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-amber-50 border-amber-300 text-amber-900'
          }`}
        >
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Unplaced Cards Tray OR Completion Summary */}
      {!isFinished ? (
        <div className="bg-slate-50 rounded-2xl border border-slate-200 p-3">
          <div className="text-xs font-bold text-slate-500 mb-2">
            Kartu Perilaku (Seret atau Klik kartu lalu pilih kotak di bawah):
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {remainingCards.map((card) => {
              const isSelected = selectedCardId === card.id;
              return (
                <div
                  key={card.id}
                  draggable
                  onDragStart={(e) => {
                    setDraggedCardId(card.id);
                    e.dataTransfer.setData('text/plain', card.id);
                  }}
                  onClick={() => {
                    audioEngine.playClick();
                    setSelectedCardId(isSelected ? null : card.id);
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      setSelectedCardId(isSelected ? null : card.id);
                    }
                  }}
                  className={`cursor-grab active:cursor-grabbing p-2.5 rounded-2xl border-2 bg-white flex flex-col items-center text-center gap-2 transition-all select-none ${
                    isSelected
                      ? 'border-sky-600 ring-2 ring-sky-200 -translate-y-0.5 shadow-md'
                      : 'border-slate-200 hover:border-sky-400'
                  }`}
                >
                  <BehaviorCardVisual visualKey={card.visualKey} size="sm" />
                  <span className="text-xs sm:text-sm font-bold text-slate-800 leading-tight">
                    {resolveCharacterNames(card.label)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="bg-emerald-50 rounded-2xl border-2 border-emerald-300 p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-extrabold text-emerald-950">
              Luar Biasa! Semua 10 Perilaku Berhasil Dipilah!
            </h2>
            <p className="text-sm font-semibold text-emerald-900">
              Perilaku tertib seperti mencuci tangan, membereskan mainan, meminta izin, dan tidur
              tepat waktu membuat rumah kita rapi, sehat, aman, dan bahagia.
            </p>
          </div>
          <button
            type="button"
            onClick={resetGame}
            className="px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shrink-0"
          >
            Main Lagi
          </button>
        </div>
      )}

      {/* Two Drop Zones */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
        {/* Zone 1: PERILAKU TERTIB */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => handleDropZone(e, 'tertib')}
          onClick={() => handleZoneClick('tertib')}
          className={`rounded-3xl border-3 border-dashed p-4 flex flex-col gap-3 transition-colors min-h-[190px] ${
            selectedCardId
              ? 'border-emerald-500 bg-emerald-50/90 cursor-pointer hover:bg-emerald-100/70'
              : 'border-emerald-300 bg-emerald-50/50'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-display text-lg font-extrabold text-emerald-900">
              <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
                <ThumbsUp className="w-5 h-5" />
              </div>
              <span>PERILAKU TERTIB</span>
            </div>
            <span className="text-xs font-bold text-emerald-800 tabular-nums">
              {tertibCards.length} kartu
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {tertibCards.map((c) => (
              <div
                key={c.id}
                className="px-3 py-1.5 rounded-xl bg-white border border-emerald-300 text-xs font-bold text-emerald-950 shadow-xs"
              >
                {c.label}
              </div>
            ))}
          </div>
        </div>

        {/* Zone 2: PERILAKU TIDAK TERTIB */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => handleDropZone(e, 'tidak-tertib')}
          onClick={() => handleZoneClick('tidak-tertib')}
          className={`rounded-3xl border-3 border-dashed p-4 flex flex-col gap-3 transition-colors min-h-[190px] ${
            selectedCardId
              ? 'border-amber-500 bg-amber-50/90 cursor-pointer hover:bg-amber-100/70'
              : 'border-amber-300 bg-amber-50/50'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-display text-lg font-extrabold text-amber-950">
              <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center">
                <ThumbsDown className="w-5 h-5" />
              </div>
              <span>PERILAKU TIDAK TERTIB</span>
            </div>
            <span className="text-xs font-bold text-amber-900 tabular-nums">
              {tidakTertibCards.length} kartu
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {tidakTertibCards.map((c) => (
              <div
                key={c.id}
                className="px-3 py-1.5 rounded-xl bg-white border border-amber-300 text-xs font-bold text-amber-950 shadow-xs"
              >
                {c.label}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
