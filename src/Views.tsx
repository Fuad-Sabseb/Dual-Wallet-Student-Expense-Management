import { useState } from 'react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CATEGORIES, Tx, etb, thisMonth, total } from './ledger';

export function Insights({ txs }: { txs: Tx[] }) {
  const month = thisMonth(txs), spent = total(month);
  const data = CATEGORIES.map(c => ({ name: c.split(' ')[0], etb: total(month.filter(t => t.category === c)) / 100 }));
  const stats = [['Spent this month', spent], ['Average per expense', month.length ? Math.round(spent / month.length) : 0], ['Low-need spending', total(month.filter(t => t.rating <= 2))]] as const;
  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-3">{stats.map(([label, v]) => <div key={label} className="glass"><p className="text-sm text-slate-400">{label}</p><p className="mt-2 text-2xl font-bold">{etb(v)}</p></div>)}</div>
      <div className="glass h-80">
        <ResponsiveContainer><BarChart data={data}>
          <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} /><YAxis stroke="#94a3b8" fontSize={12} />
          <Tooltip cursor={{ fill: '#ffffff10' }} contentStyle={{ background: '#11173a', border: 0, borderRadius: 12 }} />
          <Bar dataKey="etb" name="ETB" fill="#67e8f9" radius={[8, 8, 0, 0]} />
        </BarChart></ResponsiveContainer>
      </div>
    </div>
  );
}

function downloadCsv(txs: Tx[]) {
  const safe = (v: unknown) => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
  const rows = [['Date', 'Type', 'Category', 'Cost-Share', 'Family', 'Necessity', 'Note'],
    ...txs.map(t => [t.at, t.type, t.category, t.cost / 100, t.family / 100, t.rating || '', t.note ?? ''])];
  const url = URL.createObjectURL(new Blob([rows.map(r => r.map(safe).join(',')).join('\n')], { type: 'text/csv' }));
  Object.assign(document.createElement('a'), { href: url, download: 'student-ledger.csv' }).click();
  URL.revokeObjectURL(url);
}

export function History({ txs }: { txs: Tx[] }) {
  const [filter, setFilter] = useState('');
  const rows = [...txs].reverse().filter(t => !filter || t.type === filter || t.category === filter);
  return (
    <section className="glass">
      <div className="mb-4 flex flex-wrap gap-3">
        <h2 className="mr-auto text-xl font-semibold">History</h2>
        <select className="field !w-auto" aria-label="Filter" value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="">All</option><option value="income">Income</option><option value="expense">Expenses</option>{CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
        <button className="btn" onClick={() => downloadCsv(txs)}>Download CSV</button>
        <button className="btn" onClick={() => print()}>Print or save PDF</button>
      </div>
      <ul className="divide-y divide-white/10">
        {rows.map(t => <li key={t.id} className="flex justify-between gap-3 py-3">
          <div>{t.category}<p className="text-xs text-slate-400">{new Date(t.at).toLocaleString()}{t.rating ? `, necessity ${t.rating}/5` : ''}{t.note ? `, ${t.note}` : ''}</p></div>
          <b className={t.type === 'income' ? 'text-teal-300' : ''}>{t.type === 'income' ? '+' : '−'}{etb(t.cost + t.family)}</b>
        </li>)}
        {!rows.length && <li className="py-3 text-slate-400">No transactions to show yet.</li>}
      </ul>
    </section>
  );
}
