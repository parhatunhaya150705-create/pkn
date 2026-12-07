import React, { useEffect } from 'react';
import { Award, Printer, Star, Volume2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { audioEngine } from '../utils/audio';
import { ILLUSTRATION_PATHS } from '../data/defaultContent';
import { ResilientBackdrop } from '../components/illustrations/SceneIllustrations';

export const CertificatePage: React.FC = () => {
  const {
    content,
    progress,
    setStudentName,
    setCertificateDate,
    markPageCompleted,
    resolveCharacterNames,
  } = useApp();

  useEffect(() => {
    markPageCompleted('certificate', 3);
  }, []);

  const handlePrint = () => {
    audioEngine.playVictory();
    window.print();
  };

  return (
    <div className="flex-1 flex flex-col justify-between gap-4">
      {/* Controls Bar (hidden when printing) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            Sertifikat Penghargaan Murid
          </h1>
          <p className="text-sm text-slate-600">
            Isi nama murid di bawah ini, lalu cetak atau simpan sebagai PDF!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              audioEngine.speak(
                `Selamat ${progress.studentName || 'anak hebat'}! Kamu adalah Penjaga Rumah Bahagia!`
              )
            }
            className="px-4 py-2.5 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold text-sm flex items-center gap-2"
          >
            <Volume2 className="w-4 h-4" />
            <span>Bacakan Sertifikat</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="px-5 py-2.5 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm flex items-center gap-2 shadow-sm"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak / Simpan PDF</span>
          </button>
        </div>
      </div>

      {/* Name & Date Inputs (hidden on print, values appear inside certificate) */}
      <div className="no-print grid grid-cols-1 sm:grid-cols-2 gap-3 bg-sky-50 p-3.5 rounded-2xl border border-sky-200">
        <div>
          <label htmlFor="cert-name" className="text-xs font-bold text-slate-700 block mb-1">
            Nama Murid
          </label>
          <input
            id="cert-name"
            type="text"
            placeholder="Ketik nama murid di sini..."
            value={progress.studentName}
            onChange={(e) => setStudentName(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl border border-sky-300 bg-white text-base font-bold text-slate-900"
          />
        </div>
        <div>
          <label htmlFor="cert-date" className="text-xs font-bold text-slate-700 block mb-1">
            Tanggal
          </label>
          <input
            id="cert-date"
            type="text"
            value={progress.certificateDate}
            onChange={(e) => setCertificateDate(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl border border-sky-300 bg-white text-base font-medium text-slate-800"
          />
        </div>
      </div>

      {/* Printable Certificate Canvas */}
      <div className="print-only-full relative rounded-3xl border-8 border-double border-amber-400 bg-gradient-to-br from-amber-50 via-white to-sky-50 p-6 sm:p-10 shadow-md flex flex-col items-center text-center justify-between gap-4 overflow-hidden">
        {/* Corner Stars */}
        <div className="flex items-center gap-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <Star key={i} className="w-6 h-6 sm:w-7 sm:h-7 fill-amber-400 text-amber-500" />
          ))}
        </div>

        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-sky-700 font-extrabold text-xs sm:text-sm uppercase tracking-widest">
            <Award className="w-4 h-4" />
            <span>Pendidikan Pancasila · Kelas 1 SD</span>
          </div>
          <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-wide">
            {content.certificateTitle}
          </h2>
          <p className="font-display text-xl sm:text-2xl font-extrabold text-amber-600">
            "{content.certificateBadge}"
          </p>
        </div>

        <div className="w-full max-w-2xl space-y-3 py-2">
          <p className="text-sm font-semibold text-slate-600">Diberikan dengan bangga kepada:</p>
          <div className="border-b-2 border-sky-400 pb-2 mx-auto max-w-md font-display text-2xl sm:text-4xl font-extrabold text-sky-900 min-h-[44px]">
            {progress.studentName.trim() || 'Murid Hebat Kelas 1 SD'}
          </div>
          <p className="text-base sm:text-lg font-medium text-slate-700 leading-relaxed pt-1">
            {resolveCharacterNames(content.certificateBody)}
          </p>
        </div>

        {/* Bottom Row: Adi + Stars + Sari */}
        <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
          <div className="flex flex-col items-center gap-1">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-4 border-sky-400 shadow-md bg-white">
              <ResilientBackdrop
                src={ILLUSTRATION_PATHS.charAdiConfident}
                alt={content.characters.adi}
                className="object-top"
              />
            </div>
            <span className="text-xs font-extrabold text-sky-900">{content.characters.adi}</span>
          </div>

          <div className="space-y-1 text-center">
            <div className="text-sm font-bold text-slate-700">
              Total Bintang Terkumpul:{' '}
              <span className="text-amber-600 font-extrabold tabular-nums">{progress.stars}</span>
              {progress.quizScore !== null && (
                <span> · Nilai Kuis: {progress.quizScore}/100</span>
              )}
            </div>
            <div className="text-sm font-semibold text-slate-500">
              Tanggal: {progress.certificateDate}
            </div>
          </div>

          <div className="flex flex-col items-center gap-1">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-4 border-amber-400 shadow-md bg-white">
              <ResilientBackdrop
                src={ILLUSTRATION_PATHS.charSariHappy}
                alt={content.characters.sari}
                className="object-top"
              />
            </div>
            <span className="text-xs font-extrabold text-amber-800">{content.characters.sari}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
