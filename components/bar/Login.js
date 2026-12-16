'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BarHeader, btn, cx, display, input, label, navBtn } from './ui';

const Login = () => {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/bar/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        router.refresh();
        return;
      }
      const body = await res.json().catch(() => ({}));
      setError(body.error ?? 'Não foi possível entrar.');
    } catch {
      setError('Sem conexão. Tente de novo.');
    }
    setBusy(false);
  };

  return (
    <>
      <BarHeader>
        <Link className={navBtn(false)} href="/bar">
          Ver o bar
        </Link>
      </BarHeader>
      <main className="mx-auto max-w-[26rem] px-4 pt-12 pb-20 sm:px-6">
        <form onSubmit={submit} className="flex flex-col gap-5">
          <h2 className={cx(display, 'm-0 text-[2.125rem]')}>Admin</h2>
          <div className="flex flex-col gap-1.5">
            <label className={label} htmlFor="senha">
              Senha
            </label>
            <input
              id="senha"
              className={input}
              type="password"
              autoComplete="current-password"
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {error && (
            <p role="alert" className="m-0 text-sm text-bar-alert">
              {error}
            </p>
          )}
          <button
            type="submit"
            className={btn({ variant: 'primary' })}
            disabled={busy || !password}
          >
            {busy ? 'Entrando…' : 'Entrar'}
          </button>
        </form>
      </main>
    </>
  );
};

export default Login;
