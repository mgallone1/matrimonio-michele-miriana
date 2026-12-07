import React, { useState } from 'react';
import { ExternalLink, Navigation, MapPin } from 'lucide-react';

interface Photo {
  name: string;
  title: string;
  caption: string;
  position: string;
  alt: string;
}

// Foto della tenuta: didascalie coerenti con quanto descritto da Tenuta Tana di Volpe
const PHOTOS: Record<'casale' | 'giardino' | 'portico' | 'sala', Photo> = {
  casale: {
    name: 'casale',
    title: 'Il Casale',
    caption: 'L’antica residenza estiva, avvolta dall’edera',
    position: 'center 55%',
    alt: 'Il casale ricoperto di edera con il prato e le luci del giardino',
  },
  giardino: {
    name: 'giardino',
    title: 'Il Giardino',
    caption: 'Edera, luci sospese e tavoli all’aperto',
    position: 'center 85%',
    alt: 'Un angolo del giardino con tavolo e sedie bianche davanti al casale coperto di edera',
  },
  portico: {
    name: 'portico',
    title: 'Il Portico',
    caption: 'Pietra, luci sospese e verde tutt’intorno',
    position: 'center 76%',
    alt: 'Il portico con il pavimento in pietra, le luci sospese e i cipressi',
  },
  sala: {
    name: 'sala',
    title: 'La Sala Ricevimenti',
    caption: 'Travi a vista e pavimento in travertino locale',
    position: 'center 50%',
    alt: 'La sala del casale con le travi a vista',
  },
};

const PHOTO_LIST: Photo[] = [PHOTOS.casale, PHOTOS.giardino, PHOTOS.portico, PHOTOS.sala];

export const LocationSection: React.FC = () => {
  const [activePhoto, setActivePhoto] = useState<number>(0);
  const current = PHOTO_LIST[activePhoto];

  const fullAddress = 'Via Provinciale, 19, 84044 Matinella di Albanella SA';
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Via Provinciale, 19, Matinella, 84044 Albanella SA')}`;

  return (
    <section id="location" className="py-12 sm:py-16 px-4 max-w-5xl mx-auto scroll-mt-8 bg-white">
      <div className="text-center mb-8 sm:mb-10">
        <p className="font-sans text-xs uppercase tracking-[0.35em] text-sage font-medium mb-2">
          La Cornice delle Nozze
        </p>
        <h2 className="font-serif text-3xl sm:text-5xl text-[#1a1a1a] font-normal">
          Tenuta Tana di Volpe
        </h2>
        <p className="font-sans text-xs uppercase tracking-[0.25em] text-sage font-medium mt-2 flex items-center justify-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-burgundy" />
          <span>Via Provinciale, 19 • Matinella di Albanella (SA)</span>
        </p>
      </div>

      {/* Galleria con foto grande e miniature selezionabili */}
      <div className="mb-14 sm:mb-16">
        <div className="relative rounded-3xl overflow-hidden aspect-[16/10] sm:aspect-[21/9] mb-4 bg-espresso/5 shadow-sm">
          <picture>
            <source srcSet={`./images/tenuta/${current.name}.webp`} type="image/webp" />
            <img
              key={current.name}
              src={`./images/tenuta/${current.name}.jpg`}
              alt={current.alt}
              className="absolute inset-0 w-full h-full object-cover transition-all duration-500"
              style={{ objectPosition: current.position }}
            />
          </picture>
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex items-end p-6 sm:p-8">
            <div className="text-white">
              <h3 className="font-serif text-2xl sm:text-3xl font-normal drop-shadow-sm">{current.title}</h3>
              <p className="text-xs sm:text-sm text-white/90 font-sans mt-1">{current.caption}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2 sm:gap-4">
          {PHOTO_LIST.map((photo, idx) => (
            <button
              key={photo.name}
              type="button"
              onClick={() => setActivePhoto(idx)}
              aria-label={photo.title}
              aria-pressed={activePhoto === idx}
              className={`relative rounded-xl overflow-hidden aspect-[4/3] border-2 transition-all duration-200 ${
                activePhoto === idx
                  ? 'border-burgundy ring-2 ring-burgundy/25 scale-95'
                  : 'border-transparent opacity-75 hover:opacity-100'
              }`}
              title={photo.title}
            >
              <picture>
                <source srcSet={`./images/tenuta/${photo.name}.webp`} type="image/webp" />
                <img
                  src={`./images/tenuta/${photo.name}.jpg`}
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover"
                  style={{ objectPosition: photo.position }}
                  loading="lazy"
                />
              </picture>
            </button>
          ))}
        </div>
      </div>

      {/* Indirizzo e indicazioni: composizione centrata */}
      <div className="max-w-2xl mx-auto text-center">
        <p className="font-sans text-xs uppercase tracking-[0.3em] text-burgundy font-medium mb-3">
          Dove Ci Troviamo
        </p>

        <h4 className="font-serif italic text-3xl sm:text-4xl font-normal text-[#1a1a1a] mb-3">
          Tenuta Tana di Volpe
        </h4>

        <p className="font-sans text-sm font-semibold text-[#1a1a1a] mb-4">{fullAddress}</p>

        <p className="text-[#444444] text-base leading-relaxed mb-8 font-serif max-w-xl mx-auto">
          La tenuta è situata nella frazione Matinella di Albanella, facilmente raggiungibile a 15 minuti dagli scavi di Paestum e dalla costa.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 text-xs text-[#555555] font-sans border-y border-champagne/40 py-6 mb-8 text-center">
          <p className="leading-relaxed">
            <strong className="block uppercase tracking-[0.2em] text-[#1a1a1a] mb-1.5">Come arrivare</strong>
            Dalla SS18 Tirrena Inferiore prendere l'uscita per Matinella / Albanella e proseguire lungo la Via Provinciale fino al numero 19.
          </p>
          <p className="leading-relaxed">
            <strong className="block uppercase tracking-[0.2em] text-[#1a1a1a] mb-1.5">Parcheggio</strong>
            Area sosta interna privata, gratuita e custodita direttamente all'ingresso della villa.
          </p>
        </div>

        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary text-xs py-2 px-5 inline-flex items-center justify-center gap-1.5 whitespace-nowrap shadow-sm"
        >
          <Navigation className="w-3.5 h-3.5 text-white shrink-0" />
          <span>Google Maps</span>
          <ExternalLink className="w-3 h-3 shrink-0 opacity-80" />
        </a>
      </div>

      {/* Mappa a larghezza piena, centrata sotto il testo */}
      <div className="mt-10 sm:mt-12 rounded-3xl overflow-hidden bg-white relative shadow-sm aspect-[4/3] sm:aspect-[1.618/1]">
        <iframe
          title="Mappa Posizione Esatta: Via Provinciale 19, Matinella di Albanella"
          src="https://maps.google.com/maps?q=Via%20Provinciale%2C%2019%2C%20Matinella%2C%2084044%20Albanella%20SA&t=&z=16&ie=UTF8&iwloc=&output=embed"
          width="100%"
          height="100%"
          className="absolute inset-0 w-full h-full border-0"
          allowFullScreen={false}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
        <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm border border-champagne py-1.5 px-3 rounded-full shadow-md flex items-center gap-1.5 text-xs font-sans font-medium text-espresso pointer-events-none">
          <MapPin className="w-3.5 h-3.5 text-burgundy" />
          <span>Via Provinciale 19, Matinella (SA)</span>
        </div>
      </div>
    </section>
  );
};
