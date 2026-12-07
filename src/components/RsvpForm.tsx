import React, { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { CheckCircle2, AlertCircle, Loader2, X } from 'lucide-react';
import { RsvpSubmission, Companion } from '../types/wedding';
import { saveRsvp } from '../lib/supabase';
import { sanitizeText, isValidPhone } from '../lib/security';

type Attendance = 'attending' | 'declined';

const newSubmissionId = () => `rsvp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

const commonDietaryTags = [
  'Senza Glutine (Celiachia)',
  'Vegetariano',
  'Vegano',
  'Senza Lattosio',
  'No Frutti di Mare/Crostacei',
  'Nessuna limitazione',
];

const inputClass =
  'w-full px-4 py-3.5 rounded-xl border border-champagne focus:border-burgundy focus:ring-2 focus:ring-burgundy/15 bg-white text-espresso placeholder:text-espresso/35 text-sm font-sans';
const labelClass = 'block text-xs uppercase tracking-[0.2em] font-medium text-espresso/80 font-sans mb-2';

export const RsvpForm: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    attendance: 'attending' as Attendance,
    adultsCount: 1,
    childrenCount: 0,
    dietaryNotes: '',
  });

  const [companions, setCompanions] = useState<Companion[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');
  // Id stabile per invio: un nuovo tentativo dopo un errore non crea duplicati
  const submissionId = useRef(newSubmissionId());

  const isAttending = formData.attendance === 'attending';

  const resetForm = () => {
    setStatus('idle');
    setErrorMessage('');
    setFormData({ fullName: '', phone: '', attendance: 'attending', adultsCount: 1, childrenCount: 0, dietaryNotes: '' });
    setCompanions([]);
    setSelectedTags([]);
    submissionId.current = newSubmissionId();
  };

  const openModal = (attendance: Attendance) => {
    if (status === 'success') resetForm();
    setStatus('idle');
    setErrorMessage('');
    setFormData((prev) => ({ ...prev, attendance }));
    setIsOpen(true);
  };

  const closeModal = () => {
    setIsOpen(false);
    if (status === 'success') resetForm();
  };

  // Blocca lo scorrimento della pagina e chiude con il tasto Esc
  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, status]);

  const adjustCompanions = (adults: number, children: number) => {
    setCompanions((prev) => {
      const next: Companion[] = [];
      const additionalAdults = Math.max(0, adults - 1);
      const prevAdults = prev.filter((c) => !c.isChild);
      const prevChildren = prev.filter((c) => c.isChild);

      for (let i = 0; i < additionalAdults; i++) {
        next.push(
          prevAdults[i] || { id: `comp_adult_${i + 1}`, fullName: '', isChild: false, dietaryTags: [], dietaryNotes: '' }
        );
      }
      for (let j = 0; j < children; j++) {
        next.push(
          prevChildren[j] || { id: `comp_child_${j + 1}`, fullName: '', isChild: true, dietaryTags: [], dietaryNotes: '' }
        );
      }
      return next;
    });
  };

  const handleAdultsChange = (num: number) => {
    setFormData((prev) => ({ ...prev, adultsCount: num }));
    adjustCompanions(num, formData.childrenCount);
  };

  const handleChildrenChange = (num: number) => {
    setFormData((prev) => ({ ...prev, childrenCount: num }));
    adjustCompanions(formData.adultsCount, num);
  };

  const updateCompanion = (index: number, field: keyof Companion, value: string) => {
    setCompanions((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  const handleTagToggle = (tag: string) => {
    if (tag === 'Nessuna limitazione') {
      setSelectedTags(['Nessuna limitazione']);
      return;
    }
    const withoutNone = selectedTags.filter((t) => t !== 'Nessuna limitazione');
    setSelectedTags(selectedTags.includes(tag) ? withoutNone.filter((t) => t !== tag) : [...withoutNone, tag]);
  };

  const triggerConfetti = () => {
    confetti({
      particleCount: 70,
      spread: 60,
      origin: { y: 0.7 },
      colors: ['#530c1e', '#bf9d9b', '#4f523f', '#dacdbd', '#FFFFFF'],
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.fullName.trim()) {
      setStatus('error');
      setErrorMessage('Per favore, inserisci nome e cognome per confermare.');
      return;
    }

    if (formData.phone && !isValidPhone(formData.phone)) {
      setStatus('error');
      setErrorMessage('Il numero di telefono inserito non sembra corretto.');
      return;
    }

    setStatus('loading');
    setErrorMessage('');

    const submission: RsvpSubmission = {
      id: submissionId.current,
      fullName: sanitizeText(formData.fullName, 100),
      phone: sanitizeText(formData.phone, 30),
      attendance: formData.attendance,
      adultsCount: isAttending ? Number(formData.adultsCount) : 1,
      childrenCount: isAttending ? Number(formData.childrenCount) : 0,
      companions: (isAttending ? companions : []).map((c) => ({
        id: c.id,
        fullName: sanitizeText(c.fullName, 100),
        isChild: Boolean(c.isChild),
        dietaryTags: c.dietaryTags || [],
        dietaryNotes: sanitizeText(c.dietaryNotes || '', 200),
      })),
      dietaryNotes: isAttending ? sanitizeText(formData.dietaryNotes, 300) : '',
      dietaryTags: isAttending ? selectedTags : [],
      createdAt: new Date().toISOString(),
    };

    try {
      const result = await saveRsvp(submission);
      if (result.success) {
        setStatus('success');
        if (isAttending) triggerConfetti();
      } else {
        setStatus('error');
        setErrorMessage(result.error || 'Errore durante l’invio. Riprova tra poco.');
      }
    } catch {
      setStatus('error');
      setErrorMessage('Impossibile completare la richiesta. Verifica la connessione.');
    }
  };

  const choiceClass =
    'p-6 rounded-2xl border text-left transition-all border-burgundy bg-white hover:bg-burgundy/5';

  const firstName = formData.fullName.trim().split(/\s+/)[0] || '';

  return (
    <section id="rsvp" className="pt-phi-5 sm:pt-phi-6 pb-phi-5 px-4 max-w-3xl mx-auto scroll-mt-10 bg-white">
      <div className="text-center mb-phi-4">
        <p className="font-sans text-xs uppercase tracking-[0.35em] text-burgundy font-medium mb-3">
          Conferma di Presenza
        </p>
        <h2 className="font-serif text-3xl sm:text-5xl text-espresso font-normal">RSVP e Partecipazione</h2>
        <p className="font-sans text-xs uppercase tracking-[0.25em] text-sage font-medium mt-2">
          Gradita gentile conferma entro il 30 Aprile 2027
        </p>
      </div>

      <img
        src="./images/wedding_day.png?v=1"
        alt="Wedding day"
        className="w-full max-w-xs sm:max-w-sm h-auto mx-auto mb-phi-4 select-none pointer-events-none"
        loading="lazy"
      />

      {/* Solo le due scelte: il resto del modulo si apre in un popup */}
      <div className="max-w-2xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button type="button" onClick={() => openModal('attending')} className={choiceClass}>
          <p className="font-serif text-xl font-medium text-espresso mb-1">Sì, sarò presente!</p>
          <p className="text-xs text-espresso/60 font-sans">Festeggeremo insieme</p>
        </button>
        <button type="button" onClick={() => openModal('declined')} className={choiceClass}>
          <p className="font-serif text-xl font-medium text-espresso mb-1">Non potrò esserci</p>
          <p className="text-xs text-espresso/60 font-sans">Vi sarò vicino con il pensiero</p>
        </button>
      </div>

      {isOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-black/45 p-0 sm:p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="rsvp-title"
            className="relative bg-white w-full sm:max-w-xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl shadow-2xl px-5 sm:px-8 py-8"
          >
            <button
              type="button"
              onClick={closeModal}
              className="absolute top-4 right-4 p-2 rounded-full text-espresso/70 hover:text-espresso hover:bg-champagne/30 transition-colors"
              aria-label="Chiudi"
            >
              <X className="w-5 h-5" />
            </button>

            {status === 'success' ? (
              <div className="py-8 text-center">
                <div className="w-16 h-16 rounded-full bg-sage/10 text-sage mx-auto flex items-center justify-center mb-4">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 id="rsvp-title" className="font-serif text-3xl font-normal text-espresso mb-3">
                  Grazie di cuore{firstName ? `, ${firstName}` : ''}!
                </h3>
                <p className="text-espresso/70 text-base max-w-md mx-auto mb-8 font-serif leading-relaxed">
                  {isAttending
                    ? 'Abbiamo registrato con gioia la tua risposta: ti aspettiamo il 2 Luglio 2027 a Tana di Volpe.'
                    : 'Abbiamo registrato la tua risposta. Ci dispiace che non potrai esserci, ma ti sentiremo vicino quel giorno.'}
                </p>
                <button type="button" onClick={closeModal} className="btn-secondary text-xs">
                  Chiudi
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div className="text-center px-6 mb-2">
                  <h3 id="rsvp-title" className="font-serif text-2xl sm:text-3xl font-normal text-espresso mb-2">
                    {isAttending ? 'Che gioia, ci sarai!' : 'Ci mancherai!'}
                  </h3>
                  <p className="text-sm text-espresso/70 font-serif leading-relaxed">
                    {isAttending
                      ? 'Lasciaci qualche dettaglio per organizzare al meglio la giornata.'
                      : 'Ci dispiace non averti con noi. Lasciaci il tuo nome così sappiamo che ci hai pensato.'}
                  </p>
                </div>

                <div>
                  <label htmlFor="fullName" className={labelClass}>
                    Nome e Cognome <span className="text-burgundy">*</span>
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    required
                    maxLength={100}
                    placeholder="Es. Mario Rossi"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="phone" className={labelClass}>
                    Telefono / WhatsApp <span className="text-espresso/50 font-normal lowercase">(facoltativo)</span>
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    placeholder="Es. 333 1234567"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className={inputClass}
                  />
                </div>

                {isAttending && (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-5 rounded-2xl bg-white border border-champagne">
                      <div>
                        <label htmlFor="adultsCount" className={labelClass}>
                          Numero Adulti
                        </label>
                        <select
                          id="adultsCount"
                          value={formData.adultsCount}
                          onChange={(e) => handleAdultsChange(Number(e.target.value))}
                          className="w-full px-4 py-3 rounded-xl border border-champagne focus:border-burgundy bg-white text-espresso text-sm font-sans"
                        >
                          {[1, 2, 3, 4, 5, 6].map((num) => (
                            <option key={num} value={num}>
                              {num} {num === 1 ? 'Adulto' : 'Adulti'}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label htmlFor="childrenCount" className={labelClass}>
                          Bambini (Menù Baby)
                        </label>
                        <select
                          id="childrenCount"
                          value={formData.childrenCount}
                          onChange={(e) => handleChildrenChange(Number(e.target.value))}
                          className="w-full px-4 py-3 rounded-xl border border-champagne focus:border-burgundy bg-white text-espresso text-sm font-sans"
                        >
                          {[0, 1, 2, 3, 4].map((num) => (
                            <option key={num} value={num}>
                              {num === 0 ? 'Nessun bambino' : num === 1 ? '1 Bambino' : `${num} Bambini`}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {companions.length > 0 && (
                      <div className="p-5 rounded-2xl bg-white border border-champagne shadow-sm space-y-3">
                        <p className="text-xs uppercase tracking-[0.2em] font-semibold text-espresso font-sans">
                          Dettaglio Accompagnatori ({companions.length})
                        </p>
                        <div className="space-y-3">
                          {companions.map((comp, idx) => (
                            <div key={comp.id || idx} className="p-3.5 rounded-xl bg-white border border-champagne/80 text-xs">
                              <div className="flex items-center justify-between mb-2">
                                <span className="font-medium text-espresso text-sm font-serif">
                                  {comp.isChild ? `Bambino ${idx + 1}` : `Accompagnatore Adulto ${idx + 1}`}
                                </span>
                                <span className="text-[0.625rem] uppercase tracking-wider text-sage font-medium font-sans">
                                  {comp.isChild ? 'Menù Baby' : 'Ospite'}
                                </span>
                              </div>
                              <input
                                type="text"
                                placeholder={comp.isChild ? 'Nome del bambino ed età' : 'Nome e Cognome accompagnatore'}
                                maxLength={80}
                                value={comp.fullName}
                                onChange={(e) => updateCompanion(idx, 'fullName', e.target.value)}
                                className="w-full px-3 py-2 rounded-lg border border-champagne bg-white text-espresso text-xs mb-2 font-sans"
                              />
                              <input
                                type="text"
                                placeholder="Eventuali intolleranze o allergie alimentari"
                                maxLength={150}
                                value={comp.dietaryNotes || ''}
                                onChange={(e) => updateCompanion(idx, 'dietaryNotes', e.target.value)}
                                className="w-full px-3 py-2 rounded-lg border border-champagne bg-white text-espresso text-xs font-sans"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div>
                      <label className={`${labelClass} mb-2.5`}>Allergie, Intolleranze o Preferenze Alimentari</label>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {commonDietaryTags.map((tag) => {
                          const isSelected = selectedTags.includes(tag);
                          return (
                            <button
                              key={tag}
                              type="button"
                              onClick={() => handleTagToggle(tag)}
                              className={`text-xs px-3.5 py-2 rounded-full border transition-all font-sans ${
                                isSelected
                                  ? 'bg-sage text-white border-sage shadow-sm font-medium'
                                  : 'bg-white text-espresso/80 border-champagne hover:border-burgundy'
                              }`}
                            >
                              {tag}
                            </button>
                          );
                        })}
                      </div>
                      <input
                        type="text"
                        placeholder="Note aggiuntive per la cucina..."
                        maxLength={300}
                        value={formData.dietaryNotes}
                        onChange={(e) => setFormData({ ...formData, dietaryNotes: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-champagne focus:border-burgundy bg-white text-espresso placeholder:text-espresso/35 text-sm font-sans"
                      />
                    </div>
                  </>
                )}

                {status === 'error' && (
                  <div className="p-4 rounded-xl bg-burgundy/10 border border-burgundy/30 text-burgundy text-xs flex items-center gap-2 font-sans">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div className="pt-2">
                  <button type="submit" disabled={status === 'loading'} className="btn-primary w-full text-sm py-4 shadow-lg">
                    {status === 'loading' ? (
                      <span className="flex items-center justify-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Invio in corso...</span>
                      </span>
                    ) : (
                      <span>{isAttending ? 'Conferma Partecipazione' : 'Invia la Risposta'}</span>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
