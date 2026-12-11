import React from 'react';
import { Clock, Utensils, Gift, Coffee } from 'lucide-react';

export default function Header({ activeTab = 'chocolatada', onTabChange }) {
  const titleByTab = {
    angel: 'Juego del Ángel Navideño',
    chocolatada: 'Gran Chocolatada Navideña',
    cena: 'Elige tu Cena Navideña'
  };

  const subtitleByTab = {
    angel: 'Confirma tu participación en la dinámica del amigo secreto de Caja Arequipa.',
    chocolatada: 'Encuentro navideño, concursos y documentos oficiales para celebrar juntos.',
    cena: 'Elige tu paquete de comida favorito para celebrar juntos este fin de año en Don Facu.'
  };
  return (
    <header
      className="relative text-white shadow-xl overflow-hidden border-b-4 border-[#01ACAD]"
      style={{
        backgroundColor: '#002559',
        backgroundImage:
          'linear-gradient(135deg, #001435 0%, #002559 45%, #005175 80%, #01ACAD 100%)'
      }}
    >
      {/* Hero Container */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 md:pt-12 pb-5 sm:pb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 sm:gap-6">
          {/* Logo & Title */}
          <div className="space-y-3 sm:space-y-4">
            <div className="flex items-center">
              <img
                src="./Img/logo.png"
                alt="Caja Arequipa"
                className="h-11 sm:h-16 md:h-20 w-auto object-contain drop-shadow-md"
              />
            </div>

            <div className="space-y-1 sm:space-y-2">
              <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-white tracking-tight drop-shadow-md">
                {titleByTab[activeTab] || titleByTab.cena}
              </h1>
              <p className="text-slate-200 text-xs sm:text-sm md:text-base max-w-2xl leading-relaxed font-medium">
                {subtitleByTab[activeTab] || subtitleByTab.cena}
              </p>
            </div>
          </div>

          {/* Indicador minimalista de estado */}
          {activeTab === 'chocolatada' ? (
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full border border-white/15 shadow-xs self-start sm:self-center text-white">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              <span className="text-xs sm:text-sm font-bold text-slate-100 tracking-wide whitespace-nowrap">
                Inscripciones abiertas
              </span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full border border-white/15 shadow-xs self-start sm:self-center text-white">
              <Clock className="w-3.5 h-3.5 text-[#01ACAD] shrink-0" />
              <span className="text-xs sm:text-sm font-bold text-slate-100 tracking-wide whitespace-nowrap">
                {activeTab === 'angel' ? 'Inscripciones cerradas' : 'Votación cerrada'}
              </span>
            </div>
          )}
        </div>

        {/* Minimalist Tabs Switcher */}
        <div className="mt-6 sm:mt-8 pt-4 sm:pt-5 border-t border-white/10 flex items-center gap-2.5 sm:gap-3 flex-wrap">
          <button
            type="button"
            onClick={() => onTabChange?.('cena')}
            className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-black transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'cena'
                ? 'bg-white text-[#002559] shadow-md scale-102'
                : 'bg-white/10 text-white/90 hover:bg-white/20 hover:text-white border border-white/10'
            }`}
          >
            <Utensils className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#01ACAD]" />
            <span>Cena & Menú</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange?.('angel')}
            className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-black transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'angel'
                ? 'bg-white text-[#002559] shadow-md scale-102'
                : 'bg-white/10 text-white/90 hover:bg-white/20 hover:text-white border border-white/10'
            }`}
          >
            <Gift className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#01ACAD]" />
            <span>Juego del Ángel</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange?.('chocolatada')}
            className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-black transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'chocolatada'
                ? 'bg-white text-[#002559] shadow-md scale-102'
                : 'bg-white/10 text-white/90 hover:bg-white/20 hover:text-white border border-white/10'
            }`}
          >
            <Coffee className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#01ACAD]" />
            <span>Chocolatada</span>
          </button>
        </div>
      </div>
    </header>
  );
}
