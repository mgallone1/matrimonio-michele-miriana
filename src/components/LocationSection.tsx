import React from 'react';
import { ExternalLink, Navigation, MapPin } from 'lucide-react';

interface Photo {
  name: string;
  title: string;
  caption: string;
  position: string;
  alt: string;
}

// Foto della tenuta: didascalie coerenti con quanto descritto da Tenuta Tana di Volpe
const PHOTOS: Record<'casale' | 'viale' | 'fiori' | 'sala' | 'parco', Photo> = {
  casale: {
    name: 'casale',
    title: 'Il Casale',
    caption: 'L’antica residenza estiva, avvolta dall’edera',
    position: 'center 55%',
    alt: 'Il casale ricoperto di edera con il prato e le luci del giardino',
  },
  viale: {
    name: 'viale',
    title: 'Il Viale',
    caption: 'Il lungo viale alberato verso il cuore della tenuta',
    position: 'center 55%',
    alt: 'Il viale alberato tra i cipressi',
  },
  fiori: {
    name: 'fiori',
    title: 'Gli Angoli Fioriti',
    caption: 'Rose e rampicanti in ogni angolo dei giardini',
    position: 'center 45%',
    alt: 'Un arco di pietra avvolto da fiori rampicanti',
  },
  sala: {
    name: 'sala',
    title: 'La Sala Ricevimenti',
    caption: 'Travi a vista e pavimento in travertino locale',
    position: 'center 50%',
    alt: 'La sala del casale con le travi a vista',
  },
  parco: {
    name: 'parco',
    title: 'Il Parco',
    caption: 'Oltre quaranta ettari di verde, tra prati all’inglese e cipressi',
    position: 'center 70%',
    alt: 'Il parco con i cipressi e la piscina',
  },
};

const PhotoTile: React.FC<{ photo: Photo; className?: string }> = ({ photo, className = '' }) => (
  <figure className={`relative overflow-hidden rounded-3xl bg-champagne/20 shadow-sm ${className}`}>
    <picture>
      <source srcSet={`./images/tenuta/${photo.name}.webp`} type="image/webp" />
      <img
        src={`./images/tenuta/${photo.name}.jpg`}
        alt={photo.alt}
        className="absolute inset-0 w-full h-full object-cover"
        style={{ objectPosition: photo.position }}
        loading="lazy"
      />
    </picture>
    <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 via-black/25 to-transparent px-5 pt-12 pb-4 sm:px-6 sm:pb-5 text-white">
      <span className="block font-serif italic text-xl sm:text-2xl font-normal leading-tight">{photo.title}</span>
      <span className="block font-sans text-xs text-white/90 mt-1">{photo.caption}</span>
    </figcaption>
  </figure>
);

export const LocationSection: React.FC = () => {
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

      {/* Mosaico fotografico in proporzione aurea (61,8% / 38,2%) */}
      <div className="space-y-3 sm:space-y-4 mb-14 sm:mb-16">
        <div className="grid grid-cols-1 md:grid-cols-[1.618fr_1fr] gap-3 sm:gap-4">
          <PhotoTile photo={PHOTOS.casale} className="aspect-[3/2] md:aspect-auto md:min-h-[26rem]" />
          <div className="grid grid-cols-1 gap-3 sm:gap-4">
            <PhotoTile photo={PHOTOS.viale} className="aspect-[4/3] md:aspect-auto md:min-h-[12.5rem]" />
            <PhotoTile photo={PHOTOS.fiori} className="aspect-[4/3] md:aspect-auto md:min-h-[12.5rem]" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-[1fr_1.618fr] gap-3 sm:gap-4">
          <PhotoTile photo={PHOTOS.sala} className="aspect-[4/3] md:aspect-auto md:min-h-[16rem]" />
          <PhotoTile photo={PHOTOS.parco} className="aspect-[3/2] md:aspect-auto md:min-h-[16rem]" />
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
