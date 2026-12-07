import React, { useRef } from 'react';
import gsap from 'gsap';

interface InvitationCardModalProps {
  isOpen: boolean;
  onOpen: () => void;
}

export const InvitationCardModal: React.FC<InvitationCardModalProps> = ({ isOpen, onOpen }) => {
  const overlayRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  const handleReveal = () => {
    if (!overlayRef.current || !cardRef.current) {
      onOpen();
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        onOpen();
      },
    });

    tl.to(cardRef.current, {
      scale: 0.96,
      y: -20,
      opacity: 0,
      duration: 0.7,
      ease: 'power3.inOut',
    }).to(
      overlayRef.current,
      {
        opacity: 0,
        duration: 0.5,
        ease: 'power2.out',
      },
      '-=0.3'
    );
  };

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#1a120e]/75 backdrop-blur-md overflow-y-auto"
      aria-modal="true"
      role="dialog"
    >
      <div
        ref={cardRef}
        className="relative w-full max-w-lg bg-white rounded-3xl p-8 sm:p-12 border border-champagne shadow-2xl text-center overflow-hidden flex flex-col items-center justify-center my-auto"
      >
        {/* Contenuto dell'invito con z-10 */}
        <div className="relative z-10 w-full flex flex-col items-center">
          {/* 
            Tatuaggio acquerellato Michele & Miriana con fedi nuziali
          */}
          <div className="flex justify-center mb-4 sm:mb-5 pointer-events-none select-none">
            <img
              src="./images/tatuaggio_acquerello_invito.png"
              alt="Iniziali e fedi nuziali ad acquerello"
              className="w-36 h-36 sm:w-44 sm:h-44 md:w-48 md:h-48 object-contain transition-transform hover:scale-105 duration-300"
              loading="eager"
            />
          </div>

          {/* 
            NOMI SU UNA SOLA RIGA con font calligrafico ed e commerciale normale
          */}
          <h1 className="font-script text-4xl sm:text-5xl md:text-[54px] text-burgundy font-normal select-none drop-shadow-sm mb-4 sm:mb-5 tracking-wide w-full whitespace-nowrap">
            Michele &amp; Miriana
          </h1>

          {/* Frase richiesta: 'Hanno il piacere di invitarvi al loro matrimonio' */}
          <p className="font-serif italic text-[#2c2c2c] text-base sm:text-lg max-w-xs sm:max-w-sm mx-auto mb-6 sm:mb-8 font-light leading-relaxed">
            Hanno il piacere di invitarvi al loro matrimonio
          </p>


          {/* Pulsante Entra neutro, sofisticato ed elegante (non bordeaux) */}
          <button type="button" onClick={handleReveal} className="btn-primary text-xs uppercase tracking-[0.18em] w-full max-w-xs">
            Entra nell’Invito
          </button>
        </div>
      </div>
    </div>
  );
};
