import React, { useState, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import { Sparkles, CheckCircle2 } from 'lucide-react';

import { INITIAL_VENUES } from './data/venues';
import {
  getLiveVoteCounts,
  insertVote,
  checkEmployeeHasVoted,
  getLiveDishVoteCounts,
  insertDishVote,
  checkEmployeeHasVotedDish,
  getLiveAngelStats,
  insertOrUpdateAngelVote,
  checkEmployeeHasVotedAngel,
  insertContestRegistration
} from './lib/supabase';
import Header from './components/Header';
import VenueCard from './components/VenueCard';
import VenueModal from './components/VenueModal';
import VoteConfirmationModal from './components/VoteConfirmationModal';
import VotingStats from './components/VotingStats';
import ComparatorModal from './components/ComparatorModal';
import SnowEffect from './components/SnowEffect';
import ChristmasPlaylistAndComments from './components/ChristmasPlaylistAndComments';
import ChristmasAudioIntro from './components/ChristmasAudioIntro';
import DuplicateVoteModal from './components/DuplicateVoteModal';
import WinnerAndDishesSection from './components/WinnerAndDishesSection';
import DishVoteConfirmationModal from './components/DishVoteConfirmationModal';
import SecretAngelSection from './components/SecretAngelSection';
import AngelVoteModal from './components/AngelVoteModal';
import ChocolatadaSection from './components/ChocolatadaSection';
import ContestRegistrationModal from './components/ContestRegistrationModal';

export default function App() {
  const [duplicateVoteData, setDuplicateVoteData] = useState(null);
  const [venues, setVenues] = useState(() => {
    const saved = localStorage.getItem('caja_navidad_venues');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Merge with INITIAL_VENUES so new photos and proposals update automatically while keeping user votes
        return INITIAL_VENUES.map((v) => {
          const found = parsed.find((p) => p.id === v.id);
          return {
            ...v,
            votes: typeof found?.votes === 'number' ? found.votes : v.initialVotes
          };
        });
      } catch (e) {
        console.error(e);
      }
    }
    return INITIAL_VENUES.map((v) => ({ ...v, votes: v.initialVotes }));
  });

  const [userVote, setUserVote] = useState(() => {
    const saved = localStorage.getItem('caja_navidad_user_vote');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return null;
  });

  const [viewingVenue, setViewingVenue] = useState(null);
  const [votingForVenue, setVotingForVenue] = useState(null);
  const [showResultsModal, setShowResultsModal] = useState(false);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [comparedVenueIds, setComparedVenueIds] = useState(['cerro-juli', 'costa-del-sol']);
  const [voteToast, setVoteToast] = useState(null);

  // Estados para la Fase 2: Votación de Platos de Don Facu
  const [votingForDishPkg, setVotingForDishPkg] = useState(null);
  const [userDishVote, setUserDishVote] = useState(() => {
    const saved = localStorage.getItem('caja_navidad_user_dish_vote');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return null;
  });

  const [dishVotes, setDishVotes] = useState(() => {
    const saved = localStorage.getItem('caja_navidad_dish_votes');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return {
      'paquete-1': 14,
      'paquete-2': 38,
      'paquete-3': 52,
      'paquete-4': 26
    };
  });

  useEffect(() => {
    localStorage.setItem('caja_navidad_dish_votes', JSON.stringify(dishVotes));
  }, [dishVotes]);

  useEffect(() => {
    if (userDishVote) {
      localStorage.setItem('caja_navidad_user_dish_vote', JSON.stringify(userDishVote));
    } else {
      localStorage.removeItem('caja_navidad_user_dish_vote');
    }
  }, [userDishVote]);

  // Pestaña activa por defecto: Chocolatada
  const [activeTab, setActiveTab] = useState('chocolatada'); // 'cena' | 'angel' | 'chocolatada'
  const [registeringContest, setRegisteringContest] = useState(null);
  const [isAngelModalOpen, setIsAngelModalOpen] = useState(false);
  const [angelModalInitialChoice, setAngelModalInitialChoice] = useState('yes');
  const [userAngelVote, setUserAngelVote] = useState(() => {
    const saved = localStorage.getItem('caja_navidad_user_angel_vote');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return null;
  });

  const [angelStats, setAngelStats] = useState(() => {
    const saved = localStorage.getItem('caja_navidad_angel_stats');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return { yes: 48, no: 6 };
  });

  useEffect(() => {
    if (userAngelVote) {
      localStorage.setItem('caja_navidad_user_angel_vote', JSON.stringify(userAngelVote));
    } else {
      localStorage.removeItem('caja_navidad_user_angel_vote');
    }
  }, [userAngelVote]);

  useEffect(() => {
    localStorage.setItem('caja_navidad_angel_stats', JSON.stringify(angelStats));
  }, [angelStats]);

  // Al iniciar la app (y al reenfocar la pestaña), consultar a Supabase si el voto guardado aún existe.
  // Si fue eliminado manualmente en Supabase, se limpia el estado y localStorage para permitir votar de nuevo.
  useEffect(() => {
    let isCancelled = false;

    const verifySavedDishVote = async () => {
      const saved = localStorage.getItem('caja_navidad_user_dish_vote');
      if (!saved) return;

      try {
        const parsed = JSON.parse(saved);
        if (!parsed?.employeeCode) return;

        const checkRes = await checkEmployeeHasVotedDish(parsed.employeeCode);
        if (isCancelled) return;

        // Si Supabase respondió exitosamente que NO existe (found === false), fue eliminado en la base de datos
        if (checkRes && checkRes.found === false) {
          console.info('Voto de plato eliminado en Supabase. Desbloqueando colaborador...');
          setUserDishVote(null);
          localStorage.removeItem('caja_navidad_user_dish_vote');
        } else if (checkRes && checkRes.found === true && checkRes.vote) {
          // Si existe, mantener sincronizado el paquete
          const dbVote = checkRes.vote;
          if (dbVote.package_id && dbVote.package_id !== parsed.packageId) {
            setUserDishVote({
              ...parsed,
              packageId: dbVote.package_id,
              packageTitle: dbVote.package_title || parsed.packageTitle
            });
          }
        }
      } catch (err) {
        console.error('Error al verificar persistencia de voto:', err);
      }
    };

    const verifySavedAngelVote = async () => {
      const saved = localStorage.getItem('caja_navidad_user_angel_vote');
      if (!saved) return;

      try {
        const parsed = JSON.parse(saved);
        if (!parsed?.employeeCode && !parsed?.email) return;

        const checkRes = await checkEmployeeHasVotedAngel({
          employeeCode: parsed.employeeCode,
          email: parsed.email
        });
        if (isCancelled) return;

        if (checkRes && checkRes.found === false) {
          console.info('Voto del Ángel eliminado en Supabase. Desbloqueando colaborador...');
          setUserAngelVote(null);
          localStorage.removeItem('caja_navidad_user_angel_vote');
        } else if (checkRes && checkRes.found === true && checkRes.vote) {
          const dbVote = checkRes.vote;
          const isNotParticipating = dbVote.gift_suggestion === '[NO PARTICIPA]';
          setUserAngelVote((prev) => ({
            ...prev,
            giftSuggestion: isNotParticipating ? '[NO PARTICIPA]' : (dbVote.gift_suggestion || ''),
            willParticipate: !isNotParticipating,
            email: dbVote.email || parsed.email,
            employeeCode: dbVote.employee_code || parsed.employeeCode
          }));
        }
      } catch (err) {
        console.error('Error al verificar persistencia de voto del Ángel:', err);
      }
    };

    verifySavedDishVote();
    verifySavedAngelVote();

    window.addEventListener('focus', verifySavedDishVote);
    window.addEventListener('focus', verifySavedAngelVote);
    return () => {
      isCancelled = true;
      window.removeEventListener('focus', verifySavedDishVote);
      window.removeEventListener('focus', verifySavedAngelVote);
    };
  }, []);

  // Sincronización en tiempo real de estadísticas del Ángel desde Supabase
  useEffect(() => {
    let isMounted = true;
    const syncAngelStats = async () => {
      const live = await getLiveAngelStats();
      if (!isMounted || !live) return;
      setAngelStats((prev) => ({
        ...prev,
        yes: typeof live.yes === 'number' ? live.yes : prev.yes,
        no: typeof live.no === 'number' ? live.no : prev.no
      }));
    };
    syncAngelStats();
    const interval = setInterval(syncAngelStats, 10000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  // Sincronización de votos de platos desde Supabase
  useEffect(() => {
    let isMounted = true;
    const syncDishVotes = async () => {
      const live = await getLiveDishVoteCounts();
      if (!isMounted || !live) return;
      setDishVotes((prev) => {
        const next = { ...prev };
        live.forEach((item) => {
          if (item.package_id) {
            next[item.package_id] = Number(item.count);
          }
        });
        return next;
      });
    };
    syncDishVotes();
    const interval = setInterval(syncDishVotes, 8000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('caja_navidad_venues', JSON.stringify(venues));
  }, [venues]);

  // Sincronización en tiempo real de los votos acumulados desde Supabase
  useEffect(() => {
    let isMounted = true;

    const syncVotes = async () => {
      const liveCounts = await getLiveVoteCounts();
      if (!isMounted || !liveCounts) return;

      setVenues((prev) =>
        prev.map((v) => {
          const match = liveCounts.find((c) => c.venue_id === v.id);
          const additional = match ? Number(match.count) : 0;
          return {
            ...v,
            votes: v.initialVotes + additional
          };
        })
      );
    };

    syncVotes();
    const interval = setInterval(syncVotes, 6000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  // Precarga inteligente en segundo plano de todas las fotos de las sedes
  useEffect(() => {
    if (!venues || venues.length === 0) return;
    const allImages = venues.flatMap((v) => v.gallery || [v.image]);
    allImages.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, [venues]);

  useEffect(() => {
    if (userVote) {
      localStorage.setItem('caja_navidad_user_vote', JSON.stringify(userVote));
    } else {
      localStorage.removeItem('caja_navidad_user_vote');
    }
  }, [userVote]);

  // Si se eliminó el voto en Supabase desde la base de datos, desvincularlo localmente
  useEffect(() => {
    let isMounted = true;
    if (!userVote?.employeeCode) return;

    checkEmployeeHasVoted(userVote.employeeCode).then((dbVote) => {
      if (!isMounted) return;
      if (!dbVote) {
        // El voto ya no existe en la base de datos
        console.log('El voto fue eliminado de Supabase. Limpiando estado local.');
        localStorage.removeItem('caja_navidad_user_vote');
        setUserVote(null);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [userVote?.employeeCode]);

  const totalVotes = useMemo(() => {
    return venues.reduce((acc, curr) => acc + (curr.votes || 0), 0);
  }, [venues]);

  const leaderId = useMemo(() => {
    if (!venues.length) return null;
    const sorted = [...venues].sort((a, b) => b.votes - a.votes);
    return sorted[0].id;
  }, [venues]);

  // Don Facu siempre primero en la grilla de resultados
  const orderedVenues = useMemo(() => {
    return [...venues].sort((a, b) => {
      if (a.id === 'don-facu') return -1;
      if (b.id === 'don-facu') return 1;
      return 0;
    });
  }, [venues]);

  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#002559', '#01ACAD', '#FFB800', '#E30613', '#ffffff']
      });
    } catch (e) {
      console.log('Confetti effect');
    }
  };

  const handleVoteSubmit = async (voteData) => {
    if (userVote) {
      setVotingForVenue(null);
      setDuplicateVoteData({
        employeeCode: userVote.employeeCode,
        email: userVote.email
      });
      return;
    }

    // 1. Guardar en Supabase
    const res = await insertVote({
      employeeCode: voteData.employeeCode,
      email: voteData.email,
      preferredDate: voteData.preferredDate,
      venueId: voteData.venueId,
      venueName: voteData.venueName
    });

    if (res && !res.success && res.duplicate) {
      setVotingForVenue(null);
      setDuplicateVoteData({
        employeeCode: voteData.employeeCode,
        email: voteData.email
      });
      return;
    }

    // 2. Actualización optimista de UI
    setVenues((prev) =>
      prev.map((v) => {
        if (userVote && userVote.venueId === v.id && v.id !== voteData.venueId) {
          return { ...v, votes: Math.max(0, v.votes - 1) };
        }
        if (v.id === voteData.venueId) {
          if (userVote?.venueId === v.id) return v;
          return { ...v, votes: v.votes + 1 };
        }
        return v;
      })
    );

    setUserVote(voteData);
    setVotingForVenue(null);
    triggerConfetti();

    setVoteToast('¡Voto registrado!');
    setTimeout(() => setVoteToast(null), 3500);
  };

  const handleDishVoteSubmit = async ({
    email,
    employeeCode,
    packageId,
    packageTitle,
    selectedDish,
    selectedSide,
    selectedDrink,
    selectedOptions
  }) => {
    // 0. Pre-validación: consultar en Supabase si el código de trabajador o el correo ya votaron
    const existing = await checkEmployeeHasVotedDish({ employeeCode, email });
    if (existing && existing.found) {
      setVotingForDishPkg(null);
      setDuplicateVoteData({
        employeeCode: existing.vote?.employee_code || employeeCode,
        email: existing.vote?.email || email
      });
      return;
    }

    // 1. Guardar en Supabase (con columnas dedicadas y restricciones UNIQUE a nivel de BD)
    const res = await insertDishVote({
      email,
      employeeCode,
      packageId,
      packageTitle,
      selectedDish,
      selectedSide,
      selectedDrink,
      selectedOptions
    });

    if (res && !res.success && res.duplicate) {
      setVotingForDishPkg(null);
      setDuplicateVoteData({
        employeeCode,
        email
      });
      return;
    }

    // 2. Actualización optimista de UI
    setDishVotes((prev) => ({
      ...prev,
      [packageId]: (prev[packageId] || 0) + 1
    }));

    const voteInfo = {
      employeeCode,
      email,
      packageId,
      packageTitle,
      selectedDish,
      selectedSide,
      selectedDrink,
      selectedOptions
    };
    setUserDishVote(voteInfo);
    setVotingForDishPkg(null);
    triggerConfetti();

    setVoteToast('¡Voto de comida registrado exitosamente!');
    setTimeout(() => setVoteToast(null), 3500);
  };

  const handleAngelVoteSubmit = async ({ email, employeeCode, giftSuggestion, willParticipate = true }) => {
    // 1. Guardar o actualizar en Supabase (tabla angel_votes con persistencia y sin error de schema)
    try {
      insertOrUpdateAngelVote({
        email,
        employeeCode,
        giftSuggestion,
        willParticipate
      });
    } catch (err) {
      console.warn('Error guardando en Supabase, usando persistencia local:', err);
    }

    const voteRecord = {
      email,
      employeeCode,
      giftSuggestion: willParticipate ? (giftSuggestion || '') : '[NO PARTICIPA]',
      willParticipate: Boolean(willParticipate),
      votedAt: new Date().toISOString()
    };

    setUserAngelVote(voteRecord);
    setIsAngelModalOpen(false);

    if (willParticipate) {
      triggerConfetti();
      setVoteToast('Participación confirmada exitosamente');
    } else {
      setVoteToast('Respuesta guardada: No participarás en el Ángel');
    }
    setTimeout(() => setVoteToast(null), 3500);
  };

  const handleContestRegistrationSubmit = async (registrationData) => {
    const res = await insertContestRegistration(registrationData);
    if (res && !res.success) {
      throw new Error(res.error || 'Error al registrar');
    }
    setRegisteringContest(null);
    triggerConfetti();
    setVoteToast(`Inscripción registrada en ${registrationData.contestTitle}`);
    setTimeout(() => setVoteToast(null), 3500);
  };

  const handleToggleCompare = (venueId) => {
    setComparedVenueIds((prev) => {
      if (prev.includes(venueId)) {
        return prev.filter((id) => id !== venueId);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), venueId];
      }
      return [...prev, venueId];
    });
  };

  const handleResetDemoVotes = () => {
    if (window.confirm('¿Deseas reiniciar la simulación de votos a los valores iniciales?')) {
      const reset = INITIAL_VENUES.map((v) => ({ ...v, votes: v.initialVotes }));
      setVenues(reset);
      setUserVote(null);
      localStorage.removeItem('caja_navidad_user_vote');
      localStorage.removeItem('caja_navidad_venues');
      setVoteToast('Se han restablecido los votos para una nueva prueba.');
      setTimeout(() => setVoteToast(null), 4000);
    }
  };

  const selectedForCompare = useMemo(() => {
    return venues.filter((v) => comparedVenueIds.includes(v.id));
  }, [venues, comparedVenueIds]);

  return (
    <div
      className="min-h-screen text-slate-800 flex flex-col relative selection:bg-[#01ACAD] selection:text-[#002559]"
      style={{
        backgroundColor: '#F4F7FB',
        backgroundImage: "url('./Img/fondo.svg')",
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'top center',
        backgroundSize: 'cover',
        backgroundAttachment: 'fixed'
      }}
    >
      {/* Falling snow animation (always active) */}
      <SnowEffect />

      {/* Christmas Background Audio */}
      <ChristmasAudioIntro />

      {/* Floating Notification Toast */}
      {voteToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-white text-slate-900 border-2 border-emerald-500 px-5 py-3.5 rounded-2xl shadow-2xl text-xs sm:text-sm font-black animate-in fade-in slide-in-from-bottom-3 duration-200">
          {voteToast}
        </div>
      )}

      {/* Hero Header con Pestañas de Navegación */}
      <Header
        totalVotes={totalVotes}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-8 sm:space-y-10">
        {activeTab === 'cena' ? (
          <>
            {/* 🏆 SECCIÓN GANADOR DON FACU + VOTACIÓN DE PLATOS (FASE 2) */}
            <WinnerAndDishesSection
              dishVotes={dishVotes}
              userDishVote={userDishVote}
              onVoteDishClick={(pkg) => {
                if (userDishVote) {
                  setDuplicateVoteData({
                    employeeCode: userDishVote.employeeCode,
                    email: userDishVote.email
                  });
                  return;
                }
                setVotingForDishPkg(pkg);
              }}
              onViewDonFacuDetails={() => {
                const donFacuVenue = venues.find((v) => v.id === 'don-facu');
                if (donFacuVenue) setViewingVenue(donFacuVenue);
              }}
            />

            {/* Historial de Sedes Candidatas (Votación Concluida) */}
            <section className="space-y-3 sm:space-y-4 pt-4 border-t border-slate-200/80">
              <div className="flex justify-between items-center flex-wrap gap-2 sm:gap-3">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider text-slate-400">
                      Fase 1 Concluida
                    </span>
                    <span className="text-[10px] sm:text-xs font-extrabold bg-slate-200 text-slate-600 px-2.5 py-0.5 rounded-full whitespace-nowrap">
                      Cerrada el 10 nov
                    </span>
                  </div>
                  <h2 className="text-base sm:text-xl font-black text-slate-700 leading-snug">
                    Resultados de Sedes Candidatas
                  </h2>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {orderedVenues.map((venue) => (
                  <VenueCard
                    key={venue.id}
                    venue={venue}
                    totalVotes={totalVotes}
                    userVote={userVote}
                    onVoteClick={() => {
                      // Votación cerrada
                    }}
                    onDetailsClick={(v) => setViewingVenue(v)}
                    isLeader={venue.id === 'don-facu'}
                    isCompared={comparedVenueIds.includes(venue.id)}
                    onToggleCompare={handleToggleCompare}
                  />
                ))}
              </div>
            </section>
          </>
        ) : activeTab === 'chocolatada' ? (
          <ChocolatadaSection
            onRegisterClick={(contest) => setRegisteringContest(contest)}
          />
        ) : (
          <SecretAngelSection
            userAngelVote={userAngelVote}
            onOpenVoteModal={(choice = 'yes') => {
              setAngelModalInitialChoice(choice);
              setIsAngelModalOpen(true);
            }}
            onChangeVote={(choice = 'yes') => {
              setAngelModalInitialChoice(choice);
              setIsAngelModalOpen(true);
            }}
          />
        )}

        {/* Interactive DJ Song Requests & Messages Wall (Tablero de opiniones al final) */}
        <ChristmasPlaylistAndComments />
      </main>

      {/* Footer styled with white background and logo_CJ_blanco.png */}
      <footer className="mt-12 text-xs border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col items-center justify-center gap-3 text-center">
          <img
            src="./Img/logo_CJ_blanco.png"
            alt="Caja Arequipa"
            className="h-10 sm:h-12 w-auto object-contain"
          />
          <p className="text-[11px] font-black tracking-widest text-[#002559] uppercase">
            POWERED BY ATIN
          </p>
        </div>
      </footer>

      {/* Modals */}
      {viewingVenue && (
        <VenueModal
          venue={viewingVenue}
          onClose={() => setViewingVenue(null)}
          onVote={(v) => setVotingForVenue(v)}
          isVotedByMe={userVote?.venueId === viewingVenue.id}
        />
      )}

      {votingForVenue && (
        <VoteConfirmationModal
          venue={votingForVenue}
          onClose={() => setVotingForVenue(null)}
          onSubmitVote={handleVoteSubmit}
          existingVote={userVote?.venueId === votingForVenue.id ? userVote : null}
        />
      )}

      {showResultsModal && (
        <VotingStats
          venues={venues}
          totalVotes={totalVotes}
          onClose={() => setShowResultsModal(false)}
        />
      )}

      {showCompareModal && (
        <ComparatorModal
          selectedVenues={selectedForCompare}
          allVenues={venues}
          onClose={() => setShowCompareModal(false)}
          onVote={(v) => setVotingForVenue(v)}
          onToggleCompare={handleToggleCompare}
          userVote={userVote}
        />
      )}

      {/* Modal elegante para voto duplicado / ya emitido */}
      <DuplicateVoteModal
        isOpen={Boolean(duplicateVoteData)}
        onClose={() => setDuplicateVoteData(null)}
        data={duplicateVoteData}
      />

      {/* Modal para Votación de Paquetes Navideños de Don Facu (Fase 2) */}
      {votingForDishPkg && (
        <DishVoteConfirmationModal
          pkg={votingForDishPkg}
          onClose={() => setVotingForDishPkg(null)}
          onSubmitVote={handleDishVoteSubmit}
        />
      )}

      {/* Modal para Inscripción en el Juego del Ángel */}
      {isAngelModalOpen && (
        <AngelVoteModal
          existingVote={userAngelVote}
          initialChoice={angelModalInitialChoice}
          onClose={() => setIsAngelModalOpen(false)}
          onSubmitVote={handleAngelVoteSubmit}
        />
      )}

      {/* Modal para Inscripción a los Concursos de la Chocolatada */}
      {registeringContest && (
        <ContestRegistrationModal
          contest={registeringContest}
          onClose={() => setRegisteringContest(null)}
          onSubmitRegistration={handleContestRegistrationSubmit}
        />
      )}
    </div>
  );
}
