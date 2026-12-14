import { useState, FormEvent } from 'react';
import { motion } from 'framer-motion';
import { z } from 'zod';
import { useStore } from './ledger';

const schema = z.object({
  id: z.string().trim().toUpperCase().regex(/^RU\d{4}\/\d{2}$/, 'Use an ID like RU0820/17.'),
  pw: z.string().min(4, 'Password needs 4 or more characters.'),
});

export default function Landing() {
  const login = useStore(s => s.login);
  const [id, setId] = useState(''), [pw, setPw] = useState(''), [error, setError] = useState('');
  // Demo sign-in only: the backend must verify credentials.
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const result = schema.safeParse({ id, pw });
    if (!result.success) return setError(result.error.issues[0].message);
    login(result.data.id);
  };
  return (
    <main className="mx-auto grid min-h-screen max-w-6xl items-center gap-12 p-6 lg:grid-cols-2">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-5xl font-bold leading-tight md:text-7xl">Money that knows what it’s for.</h1>
        <p className="mt-6 max-w-md text-lg text-slate-300">Two smart wallets protect your food budget and show how long your money will last.</p>
      </motion.div>
      <form onSubmit={submit} className="glass space-y-4 shadow-2xl shadow-violet-500/20">
        <h2 className="text-2xl font-semibold">Sign in</h2>
        <input className="field" aria-label="Student ID" placeholder="Student ID (RU0820/17)" value={id} onChange={e => setId(e.target.value)} />
        <input className="field" aria-label="Password" placeholder="Password" type="password" value={pw} onChange={e => setPw(e.target.value)} />
        <p role="alert" className="text-sm text-rose-300">{error}</p>
        <button className="btn w-full">Open my ledger</button>
      </form>
    </main>
  );
}
