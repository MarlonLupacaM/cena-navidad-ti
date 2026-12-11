import React from 'react';
import {
  Download,
  ExternalLink,
  FileText,
  ClipboardCheck,
  UserPlus
} from 'lucide-react';

const DOCUMENTS = [
  {
    id: 'actividades',
    title: 'Actividades para la Fiesta Navideña',
    fileName: 'ACTIVIDADES PARA LA FIESTA NAVIDEÑA.pdf',
    href: './chocolatada/ACTIVIDADES PARA LA FIESTA NAVIDEÑA.pdf',
    icon: FileText,
    accentBg: 'bg-rose-50',
    accentText: 'text-rose-600',
    accentBorder: 'border-rose-200',
    canPreview: true
  },
  {
    id: 'rubrica',
    title: 'Rúbrica de Evaluación',
    fileName: 'Rubrica.xlsx',
    href: './chocolatada/Rubrica.xlsx',
    icon: ClipboardCheck,
    accentBg: 'bg-emerald-50',
    accentText: 'text-emerald-600',
    accentBorder: 'border-emerald-200',
    canPreview: false
  }
];

export const CHOCOLATADA_CONTESTS = [
  {
    id: 'tazas',
    title: 'Concurso de Tazas Navideñas',
    modality: 'individual',
    ruleSummary:
      'Participación individual. Exhibirás tu taza navideña (máx. 1 minuto) explicando qué representa la Navidad para ti.',
    notesLabel: 'Descripción de tu taza',
    notesPlaceholder: 'Ej. Taza artesanal con diseño de árbol navideño',
    image: './chocolatada/1.jpg',
    bgColor: '#B9E2F5'
  },
  {
    id: 'trajes',
    title: 'Concurso de Trajes Navideños',
    modality: 'individual',
    ruleSummary:
      'Participación individual. Breve pasarela o presentación de 30 a 45 segundos con vestimenta navideña apropiada para oficina.',
    notesLabel: 'Temática de tu vestimenta',
    notesPlaceholder: 'Ej. Suéter navideño, disfraz de duende, accesorios, etc.',
    image: './chocolatada/2.jpg',
    bgColor: '#FFEBD0'
  },
  {
    id: 'villancicos',
    title: 'Concurso de Villancicos',
    modality: 'grupal',
    ruleSummary:
      'Participación grupal por área (mínimo 3 integrantes por equipo). Presentación en vivo de 2 a 5 minutos.',
    notesLabel: 'Villancico a interpretar',
    notesPlaceholder: 'Ej. Los Peces en el Río / Mix navideño',
    image: './chocolatada/3.jpg',
    bgColor: '#E1C4FE'
  },
  {
    id: 'decoracion',
    title: 'Decoración de Ambientes por Áreas',
    modality: 'grupal',
    ruleSummary:
      'Participación grupal por área. Decoración navideña creativa dentro del espacio de trabajo asignado sin obstruir pasillos.',
    notesLabel: 'Temática de decoración',
    notesPlaceholder: 'Ej. Villa navideña con materiales reciclados',
    image: './chocolatada/4.jpg',
    bgColor: '#F0DEC6',
    softEdge: true
  }
];

export default function ChocolatadaSection({
  onRegisterClick
}) {
  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-300">
      {/* 1. Tarjeta Principal: Banner y Concursos Navideños */}
      <section className="bg-white rounded-3xl border border-slate-200/90 p-4 sm:p-6 lg:p-8 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          {/* Columna Izquierda: Banner Principal */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-md mx-auto rounded-2xl overflow-hidden border border-slate-200/90 shadow-md bg-slate-900">
              <img
                src="./chocolatada/banner.jpg"
                alt="Gran Chocolatada Navideña"
                className="w-full h-auto object-contain block"
              />
            </div>
          </div>

          {/* Columna Derecha: Concursos */}
          <div className="lg:col-span-7 space-y-5">
            {/* Concursos Navideños en filas */}
            <div className="space-y-3">
              <h3 className="text-lg sm:text-2xl font-black text-[#002559] leading-snug">
                Concursos Navideños
              </h3>

              <div className="flex flex-col gap-3">
                {CHOCOLATADA_CONTESTS.map((contest) => {
                  const isGroup = contest.modality === 'grupal';

                  return (
                    <div
                      key={contest.id}
                      style={{ backgroundColor: contest.bgColor }}
                      className="relative overflow-hidden rounded-2xl border border-slate-200/80 min-h-[104px] sm:min-h-[118px] md:min-h-[128px] flex items-center group"
                    >
                      {/* Imagen centrada en su bloque izquierdo */}
                      <div className="w-[34%] sm:w-[36%] h-24 sm:h-28 md:h-32 flex items-center justify-center p-1.5 sm:p-2 shrink-0 pointer-events-none">
                        <div className="relative h-full flex items-center justify-center overflow-hidden rounded-xl">
                          <img
                            src={contest.image}
                            alt={contest.title}
                            className="h-full w-auto max-w-full object-contain object-center transition-transform duration-300 group-hover:scale-105"
                          />
                          {contest.softEdge && (
                            <div
                              className="absolute inset-0 pointer-events-none"
                              style={{
                                boxShadow: `inset 0 0 16px 10px ${contest.bgColor}`
                              }}
                            />
                          )}
                        </div>
                      </div>

                      {/* Contenido derecho: modalidad, nombre y botón siempre habilitado */}
                      <div className="w-[66%] sm:w-[64%] min-w-0 pl-1.5 sm:pl-3 pr-3 sm:pr-5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3">
                        <div className="min-w-0 space-y-1 text-left">
                          <span
                            className={`inline-block text-[9px] sm:text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                              isGroup
                                ? 'bg-white/85 text-indigo-800 border-indigo-200/80'
                                : 'bg-white/85 text-emerald-800 border-emerald-200/80'
                            }`}
                          >
                            {isGroup ? 'Grupal' : 'Individual'}
                          </span>

                          <div className="text-xs sm:text-sm md:text-base font-black text-[#002559] leading-snug">
                            {contest.title}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRegisterClick?.(contest)}
                          className="shrink-0 self-start sm:self-center inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-[#002559] hover:bg-[#001c47] text-white text-[11px] sm:text-xs font-black transition shadow-xs active:scale-95 cursor-pointer"
                        >
                          <UserPlus className="w-3.5 h-3.5 text-white shrink-0" />
                          <span>Inscribirse</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Documentos y Archivos Oficiales (por fuera y abajo en 2 columnas) */}
      <section className="bg-white rounded-3xl border border-slate-200/90 p-4 sm:p-6 lg:p-7 shadow-sm space-y-4">
        <div className="border-b border-slate-100 pb-3">
          <h3 className="text-lg sm:text-2xl font-black text-[#002559] leading-snug">
            Documentos y Archivos Oficiales
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {DOCUMENTS.map((doc) => {
            const Icon = doc.icon;
            return (
              <div
                key={doc.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl border border-slate-200/90 bg-[#F4F7FB]/60"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl ${doc.accentBg} ${doc.accentBorder} border flex items-center justify-center shrink-0`}
                  >
                    <Icon className={`w-5 h-5 ${doc.accentText}`} />
                  </div>
                  <h4 className="text-xs sm:text-sm font-black text-[#002559] leading-snug min-w-0">
                    {doc.title}
                  </h4>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {doc.canPreview && (
                    <a
                      href={doc.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold transition"
                      title="Abrir en una pestaña nueva"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-[#01ACAD]" />
                      <span>Ver</span>
                    </a>
                  )}
                  <a
                    href={doc.href}
                    download={doc.fileName}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#002559] hover:bg-[#001c47] text-white text-xs font-black transition shadow-xs active:scale-95"
                  >
                    {/* Ícono en blanco para mantener contraste uniforme con el texto del botón */}
                    <Download className="w-3.5 h-3.5 text-white" />
                    <span>Descargar</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
