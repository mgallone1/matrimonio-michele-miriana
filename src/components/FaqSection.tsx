import React, { useState } from 'react';
import { ChevronDown, Hotel } from 'lucide-react';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FaqSection: React.FC = () => {
  const [openId, setOpenId] = useState<string | null>('faq-1');

  const faqs: FaqItem[] = [
    {
      id: 'faq-1',
      question: 'Entro quale data dobbiamo dare conferma della nostra presenza?',
      answer:
        'Vi preghiamo gentilmente di inviare la vostra conferma entro e non oltre il 30 Aprile 2027 attraverso l’apposito modulo RSVP presente su questo sito, indicando anche eventuali accompagnatori e intolleranze.',
    },
    {
      id: 'faq-2',
      question: 'C’è un parcheggio disponibile all’interno della Tenuta?',
      answer:
        'Sì! Tenuta Tana di Volpe dispone di un ampio parcheggio interno privato e gratuito a disposizione di tutti gli invitati, con personale per l’accoglienza all’arrivo.',
    },
    {
      id: 'faq-3',
      question: 'L’evento si svolgerà all’aperto o al chiuso? Cosa succede in caso di pioggia?',
      answer:
        'Tutta la giornata si svolgerà all’aperto, nei giardini della tenuta: dal rito civile all’aperitivo, fino alla cena e alla festa. In caso di condizioni meteo avverse o temperature estive elevate, la tenuta dispone di sale climatizzate e di ampi porticati storici coperti che garantiscono totale serenità e comfort.',
    },
    {
      id: 'faq-4',
      question: 'Qual è il dress code consigliato e che scarpe scegliere?',
      answer:
        'Dress Code: Elegante Estivo. Ispiratevi ai toni della natura, del blush e dell’estate cilentana. Per le signore: la giornata si svolgerà all’aperto, in parte sui prati all’inglese, consigliamo scarpe con tacco comodo, plateau o zeppa.',
    },
    {
      id: 'faq-5',
      question: 'Possiamo portare i bambini? Ci sarà un menu speciale per loro?',
      answer:
        'Assolutamente sì! I bambini sono i benvenuti e avranno a disposizione un menu baby dedicato e spazi all’aperto per giocare in sicurezza. Ricordatevi di indicarli nel modulo RSVP.',
    },
    {
      id: 'faq-6',
      question: 'Come posso segnalare allergie, celiachia o diete particolari?',
      answer:
        'Nel modulo RSVP troverete campi dedicati a intolleranze alimentari, allergie, celiachia o scelte vegetariane/vegane per voi e per ciascun accompagnatore. Lo chef preparerà portate dedicate.',
    },
  ];

  const accommodations = [
    {
      name: 'Bed and Breakfast e Agriturismi Tenuta Tana di Volpe',
      zone: 'Albanella (a 2-5 min dalla Tenuta)',
      note: 'Strutture convenzionate per le nozze',
    },
    {
      name: 'Hotel e Resort Zona Paestum Templi',
      zone: 'Capaccio Paestum (12-15 min)',
      note: 'Strutture 4 stelle vicine al Parco Archeologico e al mare',
    },
  ];

  const toggleFaq = (id: string) => {
    setOpenId(openId === id ? null : id);
  };

  return (
    <section id="faq" className="pt-14 sm:pt-20 pb-2 px-4 max-w-5xl mx-auto scroll-mt-10 bg-white">
      <div className="text-center mb-6 sm:mb-8">
        <p className="font-sans text-xs uppercase tracking-[0.35em] text-sage font-medium mb-3">
          Domande Frequenti e Info
        </p>
        <h2 className="font-serif text-3xl sm:text-5xl text-[#1a1a1a] font-normal">
          Dettagli e Consigli Utili
        </h2>
        <img
          src="./images/cuore_linea.png?v=1"
          alt=""
          className="w-full max-w-xs sm:max-w-sm h-auto mx-auto mt-3 select-none pointer-events-none"
          loading="lazy"
        />
      </div>

      <div className="space-y-10 sm:space-y-12">
        <div className="max-w-3xl mx-auto space-y-3">
          {faqs.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div
                key={faq.id}
                className="border-b border-champagne/40 bg-white transition-all"
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(faq.id)}
                  className="w-full py-5 text-left flex items-center justify-between gap-3 text-[#1a1a1a] hover:text-burgundy transition-colors"
                >
                  <span className="font-serif italic text-xl font-normal">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-sage shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-burgundy' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="pb-6 text-sm text-[#333333] font-serif leading-relaxed pt-1">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="max-w-3xl mx-auto py-6 space-y-4 text-center border-t border-champagne/40">
          <div className="flex items-center justify-center gap-2.5 text-[#1a1a1a] font-serif italic text-2xl font-normal pb-1">
            <Hotel className="w-5 h-5 text-sage" />
            <span>Dove Soggiornare</span>
          </div>

          <p className="text-xs text-[#444444] font-sans leading-relaxed max-w-xl mx-auto">
            Per chi desidera pernottare nei dintorni della tenuta, ecco alcune zone consigliate nelle immediate vicinanze:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1 pt-2 max-w-xl mx-auto text-center">
            {accommodations.map((acc, idx) => (
              <div key={idx} className="py-2.5 border-b sm:border-b-0 border-champagne/30 text-xs">
                <strong className="block font-medium text-[#1a1a1a] font-serif text-sm">
                  {acc.name}
                </strong>
                <span className="text-sage block mt-0.5 font-sans">{acc.zone}</span>
                <span className="text-[#666666] block mt-1 font-sans text-[0.6875rem]">{acc.note}</span>
              </div>
            ))}
          </div>

          <p className="text-[0.6875rem] text-[#666666] font-sans pt-3">
            Per suggerimenti personalizzati o supporto con le prenotazioni, scriveteci nel modulo RSVP.
          </p>

          <img
            src="./images/mappa_cuore.png?v=1"
            alt=""
            aria-hidden="true"
            className="w-28 sm:w-36 h-auto mx-auto mt-8"
          />
        </div>
      </div>
    </section>
  );
};
