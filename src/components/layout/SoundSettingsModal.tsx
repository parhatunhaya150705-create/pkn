import React from 'react';
import { Music, Volume2, VolumeX, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { audioEngine } from '../../utils/audio';

export const SoundSettingsModal: React.FC = () => {
  const { soundModalOpen, setSoundModalOpen, audioSettings, updateAudioSettings } = useApp();

  if (!soundModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={() => setSoundModalOpen(false)}
    >
      <div
        className="bg-white rounded-3xl border-2 border-sky-200 max-w-md w-full p-6 shadow-xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-extrabold text-slate-900">
            Pengaturan Suara
          </h2>
          <button
            type="button"
            onClick={() => setSoundModalOpen(false)}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700"
            aria-label="Tutup Pengaturan Suara"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3">
          <button
            type="button"
            onClick={() => updateAudioSettings({ soundEnabled: !audioSettings.soundEnabled })}
            className={`w-full p-4 rounded-2xl border-2 flex items-center justify-between font-bold text-base transition-colors ${
              audioSettings.soundEnabled
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            <span className="flex items-center gap-3">
              {audioSettings.soundEnabled ? (
                <Volume2 className="w-6 h-6 text-emerald-600" />
              ) : (
                <VolumeX className="w-6 h-6 text-slate-500" />
              )}
              <span>Narasi Suara & Efek</span>
            </span>
            <span>{audioSettings.soundEnabled ? 'Nyala' : 'Mati'}</span>
          </button>

          <button
            type="button"
            onClick={() => updateAudioSettings({ musicEnabled: !audioSettings.musicEnabled })}
            className={`w-full p-4 rounded-2xl border-2 flex items-center justify-between font-bold text-base transition-colors ${
              audioSettings.musicEnabled
                ? 'bg-sky-50 border-sky-300 text-sky-900'
                : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            <span className="flex items-center gap-3">
              <Music className="w-6 h-6 text-sky-600" />
              <span>Musik Latar Ceria</span>
            </span>
            <span>{audioSettings.musicEnabled ? 'Nyala' : 'Mati'}</span>
          </button>
        </div>

        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
          <div className="flex items-center justify-between text-sm font-bold text-slate-700">
            <label htmlFor="modal-volume">Volume</label>
            <span className="tabular-nums">{Math.round(audioSettings.volume * 100)}%</span>
          </div>
          <input
            id="modal-volume"
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={audioSettings.volume}
            onChange={(e) => updateAudioSettings({ volume: parseFloat(e.target.value) })}
            className="w-full accent-sky-600"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-1">
          <button
            type="button"
            onClick={() => audioEngine.speak('Halo teman-teman! Suara siap digunakan.')}
            className="px-4 py-2.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-sm"
          >
            Tes Suara
          </button>
          <button
            type="button"
            onClick={() => setSoundModalOpen(false)}
            className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm"
          >
            Simpan
          </button>
        </div>
      </div>
    </div>
  );
};
