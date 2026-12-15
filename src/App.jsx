import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';

import {
  insertOrUpdateAngelVote,
  checkEmployeeHasVotedAngel,
  insertContestRegistration
} from './lib/supabase';
import Header from './components/Header';
import SnowEffect from './components/SnowEffect';
import ChristmasPlaylistAndComments from './components/ChristmasPlaylistAndComments';
import ChristmasAudioIntro from './components/ChristmasAudioIntro';
import SecretAngelSection from './components/SecretAngelSection';
import AngelVoteModal from './components/AngelVoteModal';
import ChocolatadaSection from './components/ChocolatadaSection';
import ContestRegistrationModal from './components/ContestRegistrationModal';
import GiftWishesSection from './components/GiftWishesSection';

export default function App() {
  // Pestaña activa por defecto: Chocolatada ('chocolatada' | 'angel' | 'deseos')
  const [activeTab, setActiveTab] = useState('chocolatada');
  const [registeringContest, setRegisteringContest] = useState(null);
  const [isAngelModalOpen, setIsAngelModalOpen] = useState(false);
  const [angelModalInitialChoice, setAngelModalInitialChoice] = useState('yes');
  const [voteToast, setVoteToast] = useState(null);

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

  useEffect(() => {
    if (userAngelVote) {
      localStorage.setItem('caja_navidad_user_angel_vote', JSON.stringify(userAngelVote));
    } else {
      localStorage.removeItem('caja_navidad_user_angel_vote');
    }
  }, [userAngelVote]);

  // Verificar persistencia del voto del Ángel en Supabase
  useEffect(() => {
    let isCancelled = false;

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
          setUserAngelVote(null);
          localStorage.removeItem('caja_navidad_user_angel_vote');
        } else if (checkRes && checkRes.found === true && checkRes.vote) {
          const dbVote = checkRes.vote;
          const isNotParticipating = dbVote.gift_suggestion === '[NO PARTICIPA]';
          setUserAngelVote((prev) => ({
            ...prev,
            giftSuggestion: isNotParticipating ? '[NO PARTICIPA]' : dbVote.gift_suggestion || '',
            willParticipate: !isNotParticipating,
            email: dbVote.email || parsed.email,
            employeeCode: dbVote.employee_code || parsed.employeeCode
          }));
        }
      } catch (err) {
        console.error('Error al verificar persistencia de voto del Ángel:', err);
      }
    };

    verifySavedAngelVote();
    window.addEventListener('focus', verifySavedAngelVote);
    return () => {
      isCancelled = true;
      window.removeEventListener('focus', verifySavedAngelVote);
    };
  }, []);

  const triggerConfetti = () => {
    confetti({
      particleCount: 110,
      spread: 75,
      origin: { y: 0.6 },
      colors: ['#002559', '#01ACAD', '#F59E0B', '#ffffff']
    });
  };

  const handleAngelVoteSubmit = async ({ email, employeeCode, giftSuggestion, willParticipate = true }) => {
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
      giftSuggestion: willParticipate ? giftSuggestion || '' : '[NO PARTICIPA]',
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

  const handleWishSubmitted = () => {
    triggerConfetti();
    setVoteToast('Tu deseo fue enviado y está pendiente de aprobación');
    setTimeout(() => setVoteToast(null), 4000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7FB] text-slate-800 relative selection:bg-[#01ACAD]/20 selection:text-[#002559]">
      {/* Falling snow animation */}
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
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-8 sm:space-y-10">
        {activeTab === 'chocolatada' ? (
          <ChocolatadaSection
            onRegisterClick={(contest) => setRegisteringContest(contest)}
          />
        ) : activeTab === 'deseos' ? (
          <GiftWishesSection onWishSubmitted={handleWishSubmitted} />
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

      {/* Footer */}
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
