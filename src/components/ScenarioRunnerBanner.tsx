import React from 'react';
import { useApp } from '../context/AppContext';
import { Sparkles, X, ArrowRight } from 'lucide-react';

export const ScenarioRunnerBanner: React.FC = () => {
  const { scenarioBanner, setScenarioBanner, runScenario } = useApp();

  if (!scenarioBanner) return null;

  const nextScenario = scenarioBanner.number >= 1 && scenarioBanner.number < 6 ? scenarioBanner.number + 1 : null;

  return (
    <div
      role="region"
      aria-label="Panduan Skenario Aktif"
      className="mb-6 bg-[#EAF2FA] border border-[#3977B8]/30 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-lg bg-[#142B4A] text-[#E7B64B] flex items-center justify-center shrink-0 mt-0.5">
          <Sparkles className="w-4 h-4" />
        </div>
        <div>
          <p className="text-xs font-bold text-[#142B4A]">{scenarioBanner.title}</p>
          <p className="text-xs text-slate-600 mt-0.5 leading-relaxed max-w-2xl">
            {scenarioBanner.desc}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
        {nextScenario && (
          <button
            onClick={() => runScenario(nextScenario)}
            className="px-3 py-1.5 bg-[#142B4A] hover:bg-[#1f3c64] text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap"
          >
            <span>Lanjut Skenario {nextScenario}</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#E7B64B]" />
          </button>
        )}
        <button
          onClick={() => setScenarioBanner(null)}
          className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-white/60 rounded-lg transition-colors"
          aria-label="Tutup panduan skenario"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
