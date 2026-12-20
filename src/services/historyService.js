import { supabase } from './supabaseClient';

const KEY = 'antiskam_history_v1';
const MAX_ITEMS = 50;

export function loadHistory() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function persist(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch (e) {
    console.warn('localStorage yozilmadi:', e);
  }
}

const makeId = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random());

export async function saveCheck(inputType, inputText, result) {
  const entry = {
    id: makeId(),
    created_at: new Date().toISOString(),
    input_type: inputType,
    input_text: inputText,
    result,
  };
  const list = [entry, ...loadHistory()].slice(0, MAX_ITEMS);
  persist(list);

  // Ixtiyoriy: Supabase'ga ham yozish (xato bo'lsa ilova to'xtamaydi)
  if (supabase) {
    try {
      const { error } = await supabase.from('checks').insert({
        input_type: inputType,
        input_text: inputText,
        risk_score: result.risk_score,
        summary: result.summary,
        result,
      });
      if (error) console.warn('Supabase xatosi:', error.message);
    } catch (e) {
      console.warn('Supabase xatosi:', e);
    }
  }
  return list;
}

export function deleteCheck(id) {
  const list = loadHistory().filter((i) => i.id !== id);
  persist(list);
  return list;
}

export function clearHistory() {
  persist([]);
  return [];
}
