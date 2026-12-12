import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const CATEGORIES = ['Food', 'Coffee / Buna', 'Ceremony / Social', 'Health', 'Soap & Hygiene', 'Other'];
export type Tx = { id: number; type: 'income' | 'expense'; category: string; cost: number; family: number; rating: number; at: string; note?: string };
// All money is in cents.
export const etb = (c: number) => 'ETB ' + (c / 100).toLocaleString('en-US', { minimumFractionDigits: 2 });
export const total = (l: Tx[]) => l.reduce((s, t) => s + t.cost + t.family, 0);
export const balances = (l: Tx[]) => l.reduce((b, t) => {
  const s = t.type === 'income' ? 1 : -1;
  return { cost: b.cost + s * t.cost, family: b.family + s * t.family };
}, { cost: 0, family: 0 });

/** Food uses Cost-Share first and Family covers the rest. Other expenses use Family. */
export function route(l: Tx[], type: Tx['type'], category: string, amount: number) {
  if (type === 'income') {
    const cost = category === 'Cost-Share stipend' ? amount : 0;
    return { cost, family: amount - cost, short: 0 };
  }
  const b = balances(l);
  const cost = category === 'Food' ? Math.min(amount, b.cost) : 0;
  return { cost, family: amount - cost, short: Math.max(0, amount - cost - b.family) };
}

export function thisMonth(l: Tx[]) {
  const key = (d: Date) => `${d.getFullYear()}-${d.getMonth()}`;
  return l.filter(t => t.type === 'expense' && key(new Date(t.at)) === key(new Date()));
}

/** On-device rules, not a language model. Replace with a backend AI call later. */
export function advise(l: Tx[]): string[] {
  const b = balances(l), m = thisMonth(l), spent = total(m), tips: string[] = [];
  if (!l.length) return ['Add your Cost-Share or family income and I will start tracking.'];
  if (b.cost + b.family < 5000) tips.push('Critical: less than ETB 50 remains. Spend on essentials only.');
  else if (b.family < 20000) tips.push('Family support is below ETB 200. Hold back on social spending.');
  if (spent) {
    const days = Math.floor((b.cost + b.family) / (spent / new Date().getDate()));
    tips.push(`At this month's pace, your money lasts about ${days} more days.`);
    const low = total(m.filter(t => t.rating <= 2));
    if (low) tips.push(`${etb(low)} went to low-need items. Halving that saves ${etb(Math.round(low / 2))}.`);
  }
  return tips.length ? tips : ['Balances look healthy. Keep recording each purchase.'];
}

type State = { user: string | null; data: Record<string, Tx[]>; login: (id: string) => void; logout: () => void; add: (t: Tx) => void };
// Swap these actions for API calls when the backend is ready.
export const useStore = create<State>()(persist(set => ({
  user: null, data: {},
  login: user => set({ user }),
  logout: () => set({ user: null }),
  add: t => set(s => ({ data: { ...s.data, [s.user!]: [...(s.data[s.user!] ?? []), t] } })),
}), { name: 'student-ledger-ai' }));
