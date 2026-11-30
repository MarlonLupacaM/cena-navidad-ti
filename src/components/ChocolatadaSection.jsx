import React from 'react';
import {
  Download,
  ExternalLink,
  FileText,
  ClipboardCheck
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

const CONTESTS = [
  {
    title: 'Concurso de Tazas Navideñas',
    image: './chocolatada/1.jpg',
    bgColor: '#B9E2F5'
  },
  {
    title: 'Concurso de Trajes Navideños',
    image: './chocolatada/2.jpg',
    bgColor: '#FFEBD0'
  },
  {
    title: 'Concurso de Villancicos',
    image: './chocolatada/3.jpg',
    bgColor: '#E1C4FE'
  },
  {
    title: 'Decoración de Ambientes por Áreas',
    image: './chocolatada/4.jpg',
    bgColor: '#F0DEC6',
    softEdge: true
  }
];

export default function ChocolatadaSection() {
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
                {CONTESTS.map((contest) => (
                  <div
                    key={contest.title}
                    style={{ backgroundColor: contest.bgColor }}
                    className="relative overflow-hidden rounded-2xl border border-slate-200/80 h-24 sm:h-28 md:h-32 flex items-center group"
                  >
                    {/* Imagen centrada en su mitad izquierda */}
                    <div className="w-[38%] sm:w-[40%] h-full flex items-center justify-center p-1.5 sm:p-2 shrink-0 pointer-events-none">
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

                    {/* Nombre del concurso alineado a la izquierda dentro de su propio div */}
                    <div className="w-[62%] sm:w-[60%] min-w-0 pl-2 sm:pl-4 pr-4 sm:pr-6 py-3 flex items-center justify-start text-left">
                      <span className="text-xs sm:text-base md:text-lg font-black text-[#002559] leading-snug">
                        {contest.title}
                      </span>
                    </div>
                  </div>
                ))}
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
