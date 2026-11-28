import React, { useState, useEffect } from 'react';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export const Countdown: React.FC = () => {
  // Ora locale italiana (Europe/Rome) per adattarsi automaticamente sia all'ora solare (CET) che all'ora legale (CEST)
  const targetWallClockMs = Date.UTC(2027, 6, 2, 0, 0, 0);

  const getRomeWallClockMs = (date: Date): number => {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Europe/Rome',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).formatToParts(date);
    const get = (type: string) => Number(parts.find((p) => p.type === type)?.value || 0);
    const hour = get('hour') === 24 ? 0 : get('hour');
    return Date.UTC(get('year'), get('month') - 1, get('day'), hour, get('minute'), get('second'));
  };

  const calculateTimeLeft = (): TimeLeft => {
    const difference = targetWallClockMs - getRomeWallClockMs(new Date());
    if (difference <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    }

    return {
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / 1000 / 60) % 60),
      seconds: Math.floor((difference / 1000) % 60),
    };
  };

  const [timeLeft, setTimeLeft] = useState<TimeLeft>(calculateTimeLeft());

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const downloadIcs = () => {
    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Michele e Miriana//Matrimonio//IT',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      'UID:matrimonio-michele-miriana-20270702',
      'SUMMARY:Matrimonio di Michele & Miriana',
      'DESCRIPTION:Rito civile e ricevimento di nozze a Tenuta Tana di Volpe, Albanella (SA).',
      'LOCATION:Tenuta Tana di Volpe, Via S. Nicola, 84044 Albanella SA, Italia',
      'DTSTART:20270702T143000Z',
      'DTEND:20270702T233000Z',
      'STATUS:CONFIRMED',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute('download', 'matrimonio-michele-miriana.ics');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const googleCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
    'Matrimonio di Michele & Miriana'
  )}&dates=20270702T143000Z/20270702T233000Z&details=${encodeURIComponent(
    'Rito civile e ricevimento a Tenuta Tana di Volpe, Albanella (SA).'
  )}&location=${encodeURIComponent('Tenuta Tana di Volpe, Albanella SA')}`;

  const handleAddToCalendar = () => {
    const ua = navigator.userAgent || '';
    const isAppleDevice =
      /iPhone|iPad|iPod|Macintosh/i.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

    if (isAppleDevice) {
      downloadIcs();
    } else {
      window.open(googleCalendarUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const timeUnits = [
    { label: 'giorni', value: timeLeft.days },
    { label: 'ore', value: timeLeft.hours },
    { label: 'minuti', value: timeLeft.minutes },
    { label: 'secondi', value: timeLeft.seconds },
  ];

  return (
    <section className="pt-2 sm:pt-4 pb-2 sm:pb-4 px-4 max-w-4xl mx-auto text-center relative" aria-label="Conto alla rovescia al matrimonio">
      {/* Fiore acquerello a sinistra tra Scopri il Programma e Il Conto alla Rovescia */}
      <div className="mb-2 sm:mb-4 flex justify-start pointer-events-none select-none">
        <img
          src="./images/fiore_sinistra.png?v=2"
          alt="Peonia rosa e foglie ad acquerello"
          className="w-[8.5rem] sm:w-[10.5rem] md:w-[12rem] h-auto object-contain"
          loading="lazy"
        />
      </div>

      <div className="py-2 relative overflow-hidden">
        <p className="font-sans text-xs uppercase tracking-[0.35em] text-sage font-medium mb-3">
          Il Conto alla Rovescia
        </p>

        <h3 className="font-serif text-3xl sm:text-4xl text-espresso font-normal mb-8">
          Venerdì, <span className="italic font-medium text-burgundy">2 Luglio 2027</span>
        </h3>

        {/* 
          Countdown su UNA SOLA RIGA continua, fluido, senza riquadri rigidi
        */}
        <div className="max-w-xl mx-auto py-5 px-4 sm:px-8 mb-8 flex items-center justify-center gap-3 sm:gap-7 border-y border-champagne/40">
          {timeUnits.map((item, idx) => (
            <React.Fragment key={item.label}>
              <div className="flex flex-col items-center">
                <span className="font-serif text-4xl sm:text-5xl md:text-6xl font-light text-burgundy tracking-tight leading-none">
                  {String(item.value).padStart(2, '0')}
                </span>
                <span className="text-[0.625rem] sm:text-xs uppercase tracking-[0.18em] text-sage font-sans mt-1.5 font-medium">
                  {item.label}
                </span>
              </div>
              {idx < timeUnits.length - 1 && (
                <span className="text-champagne font-light text-xl sm:text-3xl mb-4 select-none">
                  :
                </span>
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Pulsante unico Aggiungi al Calendario adattivo per dispositivo */}
        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={handleAddToCalendar}
            className="btn-secondary text-xs uppercase tracking-wider py-2.5 px-6"
          >
            Aggiungi al Calendario
          </button>
        </div>
      </div>

      {/* Fiore scuro in basso a destra sotto Aggiungi al Calendario */}
      <div className="-mr-4 mt-4 sm:mt-6 flex justify-end pointer-events-none select-none">
        <img
          src="./images/fiore_destra_scuro.png"
          alt="Fiore borgogna e foglie ad acquerello"
          className="w-[8.5rem] sm:w-[10.5rem] md:w-[12rem] h-auto object-contain"
          loading="lazy"
        />
      </div>
    </section>
  );
};
