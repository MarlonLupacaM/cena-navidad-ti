import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  Gift,
  Plus,
  Search,
  X,
  User,
  AlertCircle,
  CheckCircle2,
  Info
} from 'lucide-react';
import { getApprovedGiftWishes, insertGiftWish } from '../lib/supabase';

/**
 * Formatea sugerencias numeradas (ej. "1) ... , 2) ... o 3) ...") en líneas separadas
 */
function formatGiftWishLines(text) {
  if (!text) return [];
  // Separa antes de cada marcador numérico "2)", "3)", "2.", etc., limpiando comas o "o" previos
  const normalized = text
    .replace(/\s*(?:,|y|o)?\s+(?=\d+[).]\s)/gi, '\n')
    .trim();
  return normalized
    .split('\n')
    .map((line) => line.replace(/,\s*$/, '').trim())
    .filter(Boolean);
}

export default function GiftWishesSection({ onWishSubmitted }) {
  const [wishes, setWishes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Estado del formulario del modal
  const [participantName, setParticipantName] = useState('');
  const [giftWish, setGiftWish] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadWishes = async () => {
    const data = await getApprovedGiftWishes();
    if (Array.isArray(data)) {
      setWishes(data);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    loadWishes();
    const interval = setInterval(loadWishes, 15000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isModalOpen]);

  const filteredWishes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return wishes;
    return wishes.filter(
      (w) =>
        w.participant_name?.toLowerCase().includes(q) ||
        w.gift_wish?.toLowerCase().includes(q)
    );
  }, [wishes, searchQuery]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!participantName.trim() || !giftWish.trim()) {
      setError('Por favor completa tu nombre y tu sugerencia de regalo.');
      return;
    }

    if (giftWish.trim().length < 4) {
      setError('Describe brevemente qué te gustaría recibir.');
      return;
    }

    setIsSubmitting(true);
    const res = await insertGiftWish({
      participantName: participantName.trim(),
      giftWish: giftWish.trim()
    });
    setIsSubmitting(false);

    if (!res || !res.success) {
      setError('No se pudo enviar tu deseo. Inténtalo nuevamente.');
      return;
    }

    setParticipantName('');
    setGiftWish('');
    setIsModalOpen(false);
    onWishSubmitted?.();
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-300">
      {/* Cabecera con Anuncio de Referencia + Botón de Registro + Buscador */}
      <section className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-7 shadow-sm space-y-5">
        {/* Anuncio de referencia + Botón Agregar mi Deseo al lado */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div className="flex-1 p-3 sm:p-3.5 rounded-2xl bg-[#F4F7FB] border border-slate-200/80 text-xs text-slate-600 flex items-start sm:items-center gap-2.5 leading-relaxed">
            <Info className="w-4 h-4 text-[#01ACAD] shrink-0 mt-0.5 sm:mt-0" />
            <span className="font-medium">
              Estas sugerencias son solo una referencia; se respetará y valorará cualquier regalo que elijas obsequiar, incluso si no es el publicado aquí.
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="shrink-0 w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 sm:py-3 rounded-xl bg-[#002559] hover:bg-[#001c47] text-white text-xs sm:text-sm font-black transition shadow-sm active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4 text-white shrink-0" />
            <span>Agregar mi Deseo</span>
          </button>
        </div>

        {/* Buscador rápido por nombre o regalo */}
        <div className="relative max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por nombre del colaborador o regalo..."
            className="w-full pl-10 pr-9 py-2.5 bg-[#F4F7FB] border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#01ACAD] focus:bg-white text-slate-800 transition"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
              title="Limpiar búsqueda"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Grid de Deseos Aprobados */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className="h-28 rounded-2xl bg-slate-100 animate-pulse border border-slate-200/60"
              />
            ))}
          </div>
        ) : filteredWishes.length === 0 ? (
          <div className="text-center py-10 px-4 rounded-2xl bg-[#F4F7FB] border border-slate-200/70 space-y-2">
            <Gift className="w-7 h-7 text-[#01ACAD] mx-auto" />
            <p className="text-sm font-black text-[#002559]">
              {searchQuery
                ? 'No se encontraron coincidencias'
                : 'Aún no hay deseos publicados'}
            </p>
            <p className="text-xs text-slate-500">
              {searchQuery
                ? 'Intenta buscar con otro nombre.'
                : 'Sé el primero en registrar tu sugerencia para el regalo principal.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
            {filteredWishes.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200/90 bg-[#F4F7FB]/70 p-4 sm:p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm sm:text-base font-black text-[#002559] leading-snug">
                      {item.participant_name}
                    </h3>
                    <Gift className="w-4 h-4 text-[#01ACAD] shrink-0 mt-0.5" />
                  </div>

                  <div className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed space-y-1">
                    {formatGiftWishLines(item.gift_wish).map((line, idx) => (
                      <p key={idx}>{line}</p>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Modal para Registrar Nuevo Deseo (renderizado con Portal directo al body para cubrir el 100% del viewport) */}
      {isModalOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/70 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200"
            onClick={() => setIsModalOpen(false)}
          >
            <div
              className="relative bg-white w-full max-w-lg rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 my-auto overflow-hidden animate-in zoom-in-95 duration-200"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header con estilo Caja Arequipa */}
              <div
                className="p-3.5 sm:p-5 relative border-b border-slate-200 overflow-hidden pr-11"
                style={{
                  backgroundColor: '#F4F7FB',
                  backgroundImage:
                    "linear-gradient(135deg, rgba(255,255,255,0.85) 0%, rgba(220, 248, 248, 0.9) 60%, rgba(1, 172, 173, 0.35) 100%), url('./Img/fondo.svg')",
                  backgroundSize: 'cover',
                  backgroundPosition: 'top right'
                }}
              >
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="absolute top-3 right-3 sm:top-4 sm:right-4 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/80 hover:bg-white text-slate-600 flex items-center justify-center transition shadow-xs border border-slate-200/80 cursor-pointer"
                  title="Cerrar"
                >
                  <X className="w-4 h-4" />
                </button>

                <h2 className="text-sm sm:text-lg font-black text-[#002559] leading-tight">
                  Registrar mi Deseo de Regalo
                </h2>
              </div>

              {/* Formulario */}
              <form onSubmit={handleSubmit} className="p-3.5 sm:p-5 space-y-3.5">
                {/* Nota sobre aprobación */}
                <div className="p-2.5 sm:p-3 rounded-xl bg-[#F4F7FB] border border-slate-200/80 text-[11px] sm:text-xs text-slate-600 flex items-start gap-2 leading-relaxed">
                  <Info className="w-4 h-4 text-[#01ACAD] shrink-0 mt-0.5" />
                  <span className="font-medium">
                    Tu sugerencia quedará pendiente de revisión antes de mostrarse en el muro. Sé claro y conciso.
                  </span>
                </div>

                {error && (
                  <div className="p-2.5 sm:p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                    <span>{error}</span>
                  </div>
                )}

                <div>
                  <label className="block text-[10px] sm:text-xs font-black text-slate-700 mb-1 uppercase tracking-wide">
                    Tu Nombre Completo <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <User className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                    <input
                      type="text"
                      required
                      value={participantName}
                      onChange={(e) => {
                        setError('');
                        setParticipantName(e.target.value);
                      }}
                      placeholder="Ej. María Pérez"
                      className="w-full pl-9 sm:pl-10 pr-3 sm:pr-4 py-2 sm:py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#01ACAD] focus:bg-white text-slate-800 transition"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1 gap-2">
                    <label className="block text-[10px] sm:text-xs font-black text-slate-700 uppercase tracking-wide">
                      ¿Qué regalo te gustaría? <span className="text-rose-500">*</span>
                    </label>
                    <span className="text-[10px] font-bold text-slate-400 tabular-nums">
                      {giftWish.length}/220
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    maxLength={220}
                    required
                    value={giftWish}
                    onChange={(e) => {
                      setError('');
                      setGiftWish(e.target.value);
                    }}
                    placeholder="Ej. Taza térmica, libro de ciencia ficción, audífonos, chocolates finos, etc."
                    className="w-full px-3 sm:px-4 py-2 sm:py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#01ACAD] focus:bg-white text-slate-800 transition resize-none leading-relaxed"
                  />
                </div>

                <div className="pt-1 flex items-center gap-2.5 sm:gap-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    disabled={isSubmitting}
                    className="flex-1 py-2 sm:py-2.5 px-3 sm:px-4 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs sm:text-sm hover:bg-slate-50 transition cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 py-2 sm:py-2.5 px-3 sm:px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs sm:text-sm transition flex items-center justify-center gap-1.5 sm:gap-2 shadow-sm cursor-pointer active:scale-98"
                  >
                    {isSubmitting ? (
                      <span>Enviando...</span>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        <span>Enviar Deseo</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
