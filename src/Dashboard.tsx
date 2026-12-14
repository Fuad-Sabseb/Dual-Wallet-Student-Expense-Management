import { useState, FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { CATEGORIES, Tx, advise, balances, etb, route, useStore } from './ledger';

export default function Dashboard({ txs }: { txs: Tx[] }) {
  const add = useStore(s => s.add);
  const [type, setType] = useState<Tx['type']>('expense');
  const [category, setCategory] = useState('Food');
  const [value, setValue] = useState('');
  const [rating, setRating] = useState(0);
  const [note, setNote] = useState('');
  const b = balances(txs), sum = b.cost + b.family, share = sum ? (b.cost / sum) * 100 : 0;
  const amount = Math.round(Number(value) * 100);
  const r = route(txs, type, category, amount || 0);
  const expense = type === 'expense';
  const options = expense ? CATEGORIES : ['Cost-Share stipend', 'Family support'];
  const ready = amount > 0 && !r.short && (!expense || rating > 0);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!ready) return;
    add({ id: Date.now(), type, category, cost: r.cost, family: r.family, rating: expense ? rating : 0, at: new Date().toISOString(), note: note.trim() });
    setValue(''); setRating(0); setNote('');
  };
  const pick = (t: Tx['type']) => { setType(t); setCategory(t === 'income' ? 'Cost-Share stipend' : 'Food'); };

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="glass flex flex-col items-center gap-6">
        <motion.div className="grid h-64 w-64 place-items-center rounded-full p-4 shadow-[0_0_80px_#22d3ee40]"
          initial={{ rotate: -90, scale: .8 }} animate={{ rotate: 0, scale: 1 }}
          style={{ background: sum ? `conic-gradient(#5eead4 ${share}%, #a78bfa 0)` : '#1e2550' }}>
          <div className="grid h-full w-full place-items-center rounded-full bg-[#0c1130] text-center">
            <div><p className="text-sm text-slate-400">Total balance</p><p className="text-2xl font-bold">{etb(sum)}</p></div>
          </div>
        </motion.div>
        <div className="grid w-full grid-cols-2 gap-3 text-center">
          <div><p className="text-sm text-teal-300">Cost-Share (food)</p><p className="font-semibold">{etb(b.cost)}</p></div>
          <div><p className="text-sm text-violet-300">Family support</p><p className="font-semibold">{etb(b.family)}</p></div>
        </div>
      </section>

      <form onSubmit={submit} className="glass space-y-4">
        <div className="grid grid-cols-2 gap-2">
          {(['expense', 'income'] as const).map(t => (
            <button type="button" key={t} aria-pressed={type === t} onClick={() => pick(t)}
              className={`rounded-xl py-2 capitalize ${type === t ? 'bg-white/15' : 'text-slate-400'}`}>{t}</button>
          ))}
        </div>
        <input className="field text-3xl" type="number" min="0.01" step="0.01" aria-label="Amount in ETB" placeholder="ETB 0.00" value={value} onChange={e => setValue(e.target.value)} />
        <select className="field" aria-label="Category" value={category} onChange={e => setCategory(e.target.value)}>
          {options.map(o => <option key={o}>{o}</option>)}
        </select>
        {expense && (
          <fieldset><legend className="mb-2 text-sm text-slate-300">Necessity (1 low, 5 essential)</legend>
            <div className="grid grid-cols-5 gap-2">{[1, 2, 3, 4, 5].map(n => (
              <button type="button" key={n} aria-pressed={rating === n} onClick={() => setRating(n)}
                className={`rounded-lg border border-white/10 py-2 ${rating === n ? 'bg-cyan-300 text-slate-950' : ''}`}>{n}</button>))}
            </div></fieldset>
        )}
        <input className="field" maxLength={60} aria-label="Note" placeholder="Note (optional)" value={note} onChange={e => setNote(e.target.value)} />
        {amount > 0 && <p aria-live="polite" className={`text-sm ${r.short ? 'text-rose-300' : 'text-slate-300'}`}>
          {r.short ? `Not enough: you need ${etb(r.short)} more in family support.` : `${expense ? 'Paid from' : 'Adds to'}: Cost-Share ${etb(r.cost)}, Family ${etb(r.family)}`}</p>}
        <button className="btn w-full" disabled={!ready}>{expense ? 'Record expense' : 'Add income'}</button>
      </form>

      <section className="glass lg:col-span-2">
        <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold"><Sparkles className="text-cyan-300" />Smart advisor</h2>
        <ul className="grid gap-3 md:grid-cols-3">{advise(txs).map(t => <li key={t} className="rounded-2xl bg-white/5 p-4 text-sm">{t}</li>)}</ul>
      </section>
    </div>
  );
}
