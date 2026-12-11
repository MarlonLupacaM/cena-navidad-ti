import React, { useState, useEffect } from 'react';
import {
  Mail,
  CreditCard,
  User,
  Users,
  Building2,
  AlertCircle,
  X,
  CheckCircle2,
  Info
} from 'lucide-react';

export default function ContestRegistrationModal({
  contest,
  onClose,
  onSubmitRegistration
}) {
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  const isGroup = contest?.modality === 'grupal';
  const requiresMinMembers = contest?.id === 'villancicos';

  const [participantName, setParticipantName] = useState('');
  const [employeeCode, setEmployeeCode] = useState('');
  const [email, setEmail] = useState('');
  const [area, setArea] = useState('');
  const [teamMembers, setTeamMembers] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!contest) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!participantName.trim() || !employeeCode.trim() || !email.trim()) {
      setError('Por favor completa todos los campos obligatorios.');
      return;
    }

    if (isGroup && !area.trim()) {
      setError('Ingresa el nombre del área o equipo participante.');
      return;
    }

    if (requiresMinMembers && !teamMembers.trim()) {
      setError('Ingresa los nombres de los integrantes del equipo (mínimo 3 según las bases).');
      return;
    }

    if (!email.includes('@')) {
      setError('Ingresa un correo institucional válido (ej: nombre@cajaarequipa.pe)');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmitRegistration({
        contestId: contest.id,
        contestTitle: contest.title,
        modality: contest.modality,
        participantName: participantName.trim(),
        employeeCode: employeeCode.trim(),
        email: email.trim().toLowerCase(),
        area: area.trim(),
        teamMembers: isGroup ? teamMembers.trim() : '',
        notes: notes.trim()
      });
    } catch (err) {
      setError('Ocurrió un error al registrar la inscripción.');
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/70 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200"
      onClick={onClose}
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
            onClick={onClose}
            className="absolute top-3 right-3 sm:top-4 sm:right-4 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/80 hover:bg-white text-slate-600 flex items-center justify-center transition shadow-xs border border-slate-200/80 cursor-pointer"
            title="Cerrar"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="space-y-1.5">
            <h2 className="text-sm sm:text-lg font-black text-[#002559] leading-tight">
              {contest.title}
            </h2>
            <div>
              <span
                className={`inline-block text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                  isGroup
                    ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                }`}
              >
                Modalidad: {isGroup ? 'Grupal' : 'Individual'}
              </span>
            </div>
          </div>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="p-3.5 sm:p-5 space-y-3 sm:space-y-3.5">
          {/* Resumen breve según las bases */}
          {contest.ruleSummary && (
            <div className="p-2.5 sm:p-3 rounded-xl bg-[#F4F7FB] border border-slate-200/80 text-[11px] sm:text-xs text-slate-600 flex items-start gap-2 leading-relaxed">
              <Info className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#01ACAD] shrink-0 mt-0.5" />
              <span className="font-medium">{contest.ruleSummary}</span>
            </div>
          )}

          {/* Error Alert */}
          {error && (
            <div className="p-2.5 sm:p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
              <span>{error}</span>
            </div>
          )}

          {/* Si es Grupal: Área / Nombre del Equipo primero */}
          {isGroup && (
            <div>
              <label className="block text-[10px] sm:text-xs font-black text-slate-700 mb-1 uppercase tracking-wide">
                Área o Nombre del Equipo <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Building2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={area}
                  onChange={(e) => {
                    setError('');
                    setArea(e.target.value);
                  }}
                  placeholder="Ej. Gerencia de TI / Arquitectura"
                  className="w-full pl-9 sm:pl-10 pr-3 sm:pr-4 py-2 sm:py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#01ACAD] focus:bg-white text-slate-800 transition"
                />
              </div>
            </div>
          )}

          {/* Nombre del participante o responsable */}
          <div>
            <label className="block text-[10px] sm:text-xs font-black text-slate-700 mb-1 uppercase tracking-wide">
              {isGroup ? 'Responsable del Equipo' : 'Nombre Completo'}{' '}
              <span className="text-rose-500">*</span>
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

          {/* Código y Correo en 2 columnas en desktop/tablet */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] sm:text-xs font-black text-slate-700 mb-1 uppercase tracking-wide">
                Código de Colaborador <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <CreditCard className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={employeeCode}
                  onChange={(e) => {
                    setError('');
                    setEmployeeCode(e.target.value);
                  }}
                  placeholder="Ej. C12345"
                  className="w-full pl-9 sm:pl-10 pr-3 py-2 sm:py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#01ACAD] focus:bg-white text-slate-800 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] sm:text-xs font-black text-slate-700 mb-1 uppercase tracking-wide">
                Correo Institucional <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setError('');
                    setEmail(e.target.value);
                  }}
                  placeholder="nombre@cajaarequipa.pe"
                  className="w-full pl-9 sm:pl-10 pr-3 py-2 sm:py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#01ACAD] focus:bg-white text-slate-800 transition"
                />
              </div>
            </div>
          </div>

          {/* Si es Individual: Área opcional */}
          {!isGroup && (
            <div>
              <div className="flex items-center justify-between mb-1 gap-2">
                <label className="block text-[10px] sm:text-xs font-black text-slate-700 uppercase tracking-wide">
                  Área / Gerencia
                </label>
                <span className="text-[10px] font-bold text-[#01ACAD] uppercase tracking-wider">
                  Opcional
                </span>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Building2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
                <input
                  type="text"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="Ej. Gerencia de TI"
                  className="w-full pl-9 sm:pl-10 pr-3 sm:pr-4 py-2 sm:py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#01ACAD] focus:bg-white text-slate-800 transition"
                />
              </div>
            </div>
          )}

          {/* Si es Grupal: Integrantes del Equipo */}
          {isGroup && (
            <div>
              <div className="flex items-center justify-between mb-1 gap-2">
                <label className="block text-[10px] sm:text-xs font-black text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-[#01ACAD]" />
                  <span>
                    Integrantes del Equipo{' '}
                    {requiresMinMembers && <span className="text-rose-500">*</span>}
                  </span>
                </label>
                <span className="text-[10px] font-bold text-[#01ACAD] uppercase tracking-wider">
                  {requiresMinMembers ? 'Mín. 3 personas' : 'Opcional'}
                </span>
              </div>
              <textarea
                rows={2}
                required={requiresMinMembers}
                value={teamMembers}
                onChange={(e) => {
                  setError('');
                  setTeamMembers(e.target.value);
                }}
                placeholder="Ej. Juan López, Ana Torres, Carlos Díaz..."
                className="w-full px-3 sm:px-4 py-2 sm:py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#01ACAD] focus:bg-white text-slate-800 transition resize-none leading-relaxed"
              />
            </div>
          )}

          {/* Detalle adicional opcional */}
          <div>
            <div className="flex items-center justify-between mb-1 gap-2">
              <label className="block text-[10px] sm:text-xs font-black text-slate-700 uppercase tracking-wide">
                {contest.notesLabel || 'Detalle adicional'}
              </label>
              <span className="text-[10px] font-bold text-[#01ACAD] uppercase tracking-wider">
                Opcional
              </span>
            </div>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={contest.notesPlaceholder || 'Información adicional'}
              className="w-full px-3 sm:px-4 py-2 sm:py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#01ACAD] focus:bg-white text-slate-800 transition"
            />
          </div>

          {/* Botones de acción */}
          <div className="pt-1.5 flex items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={onClose}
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
                <span>Registrando...</span>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span>Confirmar Registro</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
