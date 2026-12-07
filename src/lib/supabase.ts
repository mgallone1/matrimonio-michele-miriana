import { createClient } from '@supabase/supabase-js';
import { RsvpSubmission } from '../types/wedding';

// Check for environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

const LOCAL_STORAGE_KEY = 'michele_miriana_rsvp_submissions_v1';

export async function saveRsvp(submission: RsvpSubmission): Promise<{ success: boolean; error?: string }> {
  const submissionWithId: RsvpSubmission = {
    ...submission,
    id: submission.id || `rsvp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    createdAt: submission.createdAt || new Date().toISOString()
  };

  // Always save locally as immediate safety backup
  try {
    const existing = getLocalRsvps();
    const deduped = existing.filter((r) => r.id !== submissionWithId.id);
    deduped.unshift(submissionWithId);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(deduped));
  } catch (err) {
    console.warn('Local storage backup error:', err);
  }

  // If Supabase is connected, persist to remote database
  if (supabase) {
    try {
      const { error } = await supabase.from('rsvp_submissions').insert([
        {
          id: submissionWithId.id,
          full_name: submissionWithId.fullName,
          email: submissionWithId.email || null,
          phone: submissionWithId.phone || null,
          attendance: submissionWithId.attendance,
          adults_count: submissionWithId.adultsCount,
          children_count: submissionWithId.childrenCount,
          dietary_notes: submissionWithId.dietaryNotes,
          dietary_tags: submissionWithId.dietaryTags,
          companions: submissionWithId.companions || null,
          created_at: submissionWithId.createdAt
        }
      ]);

      if (error) {
        console.error('Supabase insert error:', error);
        return { success: false, error: 'Non siamo riusciti a registrare la risposta. Riprova tra poco.' };
      }
      return { success: true };
    } catch (dbErr) {
      console.warn('Network error during Supabase sync:', dbErr);
      return { success: false, error: 'Connessione assente: la risposta non è stata inviata. Riprova.' };
    }
  }

  return { success: true };
}

export async function adminSignIn(email: string, password: string): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: 'Database non configurato.' };
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  return error ? { ok: false, error: 'Email o password non corretti.' } : { ok: true };
}

export async function adminSignOut(): Promise<void> {
  if (supabase) await supabase.auth.signOut();
}

export async function hasAdminSession(): Promise<boolean> {
  if (!supabase) return false;
  const { data } = await supabase.auth.getSession();
  return Boolean(data.session);
}

export async function getAllRsvps(): Promise<RsvpSubmission[]> {
  // Con Supabase configurato le risposte arrivano solo dal database (lettura riservata all'admin)
  if (!supabase) return getLocalRsvps();

  const { data, error } = await supabase
    .from('rsvp_submissions')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);

  return (data || []).map((item) => ({
    id: item.id,
    fullName: item.full_name,
    email: item.email,
    phone: item.phone,
    attendance: item.attendance,
    adultsCount: item.adults_count,
    childrenCount: item.children_count,
    dietaryNotes: item.dietary_notes,
    dietaryTags: item.dietary_tags || [],
    companions: item.companions || [],
    createdAt: item.created_at
  }));
}

export async function deleteRsvp(id: string): Promise<void> {
  if (supabase) {
    const { data, error } = await supabase.from('rsvp_submissions').delete().eq('id', id).select('id');
    if (error) throw new Error(error.message);
    // Senza il permesso di cancellazione nel database la richiesta non da errore ma non toglie nulla
    if (!data || data.length === 0) {
      throw new Error('Cancellazione non consentita dal database: serve la policy "Admin: cancellazione RSVP".');
    }
  }
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      const list = (JSON.parse(raw) as RsvpSubmission[]).filter((r) => r.id !== id);
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(list));
    }
  } catch {
    /* backup locale non disponibile */
  }
}

export function getLocalRsvps(): RsvpSubmission[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
