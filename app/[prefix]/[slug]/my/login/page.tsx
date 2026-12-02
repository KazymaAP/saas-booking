// app/[prefix]/[slug]/my/login/page.tsx — вход клиента в кабинет /my (NEW-5, 2026-11-12).
// ВРЕМЕННАЯ форма: будет заменена на единый /{prefix}/{slug}/login в NEW-6 (объединённый вход
// клиента, владельца и сотрудника). Логика входа — server actions из ./actions.ts.
'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  customerPasswordLoginAction,
  requestCustomerCodeAction,
  verifyCustomerCodeAction,
  type CustomerActionResult,
} from '../actions';
import { AuthFrame } from '@/components/auth/AuthFrame';

type Mode = 'otp' | 'password';

export default function CustomerLoginPage({ params }: { params: { prefix: string; slug: string } }) {
  const router = useRouter();
  const { prefix, slug } = params;
  const base = `/${prefix}/${slug}/my`;

  const [mode, setMode] = useState<Mode>('otp');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [codeSent, setCodeSent] = useState(false);

  async function run(fn: () => Promise<CustomerActionResult>): Promise<boolean> {
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fn();
      if (!res.ok) {
        setError(res.error);
        return false;
      }
      if (res.message) setMessage(res.message);
      return true;
    } catch {
      setError('Не удалось выполнить запрос. Попробуйте ещё раз.');
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function onSubmitOtp(e: React.FormEvent) {
    e.preventDefault();
    if (codeSent) {
      const ok = await run(() => verifyCustomerCodeAction({ prefix, slug, email, code }));
      if (ok) router.push(base);
    } else {
      const ok = await run(() => requestCustomerCodeAction({ prefix, slug, email }));
      if (ok) setCodeSent(true);
    }
  }

  async function onSubmitPassword(e: React.FormEvent) {
    e.preventDefault();
    const ok = await run(() => customerPasswordLoginAction({ prefix, slug, email, password }));
    if (ok) router.push(base);
  }

  // Оболочка .panel-shell, как у остальных входов: без неё у <button> остаётся
  // браузерная рамка (preflight отключён), и переключатель способа входа выглядел
  // как две кнопки из 1998 года. Утилиты цвета помечены ! — правило
  // `.panel-shell button:not([type=submit])` специфичнее обычного класса.
  const tab = (active: boolean) =>
    `min-h-[38px] flex-1 rounded-full border px-3 text-[13px] font-medium transition-colors ${
      active
        ? '!border-[#2563eb] !bg-[#2563eb] !text-white'
        : '!border-[#e2e8f0] !bg-white !text-[#475569] hover:!border-[#cbd5e1] hover:!bg-[#f8fafc]'
    }`;
  const input = 'input w-full';
  const submit =
    'btn-primary min-h-[46px] w-full !rounded-xl !border-[#2563eb] !bg-[#2563eb] !text-[15px] !font-semibold !text-white shadow-[0_10px_24px_-12px_rgba(37,99,235,0.9)] transition-colors hover:!bg-[#1d4ed8]';
  const label = 'text-[13.5px] font-medium text-[#0f172a]';

  return (
    <AuthFrame
      title="Вход в кабинет"
      subtitle="Войдите по коду из письма или по паролю, если задали его при записи."
      footer={(
        <>
          Ещё не записывались?{' '}
          <a href={`/${prefix}/${slug}`} className="font-medium text-[#1d4ed8] hover:underline">Выбрать услугу и время</a>
        </>
      )}
    >
      <div className="mt-5 flex gap-2" role="tablist" aria-label="Способ входа">
        <button type="button" role="tab" aria-selected={mode === 'otp'} onClick={() => setMode('otp')} className={tab(mode === 'otp')}>
          По коду из email
        </button>
        <button type="button" role="tab" aria-selected={mode === 'password'} onClick={() => setMode('password')} className={tab(mode === 'password')}>
          По паролю
        </button>
      </div>

      {mode === 'otp' ? (
        <form onSubmit={onSubmitOtp} className="mt-5 grid gap-4">
          <div className="grid gap-1.5">
            <label htmlFor="my-login-email" className={label}>Email, указанный при записи</label>
            <input
              id="my-login-email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.ru"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={input}
              disabled={codeSent}
            />
          </div>
          {codeSent && (
            <div className="grid gap-1.5">
              <label htmlFor="my-login-code" className={label}>Код из письма</label>
              <input
                id="my-login-code"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                placeholder="6 цифр"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className={input}
              />
              <p className="text-[12.5px] text-[#64748b]">Письмо приходит с адреса сервиса. Если его нет — проверьте «Спам».</p>
            </div>
          )}
          <button type="submit" disabled={busy} className={submit}>
            {busy ? 'Отправляем…' : codeSent ? 'Войти' : 'Получить код'}
          </button>
        </form>
      ) : (
        <form onSubmit={onSubmitPassword} className="mt-5 grid gap-4">
          <div className="grid gap-1.5">
            <label htmlFor="my-login-email-pw" className={label}>Email</label>
            <input
              id="my-login-email-pw"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.ru"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={input}
            />
          </div>
          <div className="grid gap-1.5">
            <label htmlFor="my-login-password" className={label}>Пароль</label>
            <input
              id="my-login-password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="Пароль"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={input}
            />
          </div>
          <button type="submit" disabled={busy} className={submit}>
            {busy ? 'Входим…' : 'Войти'}
          </button>
        </form>
      )}

      {error && (
        <p className="mt-4 rounded-xl border border-[#fecaca] bg-[#fef2f2] p-3 text-[13.5px] leading-relaxed text-[#b91c1c]" role="alert">
          {error}
        </p>
      )}
      {message && (
        <p className="mt-4 rounded-xl border border-[#bbf7d0] bg-[#f0fdf4] p-3 text-[13.5px] leading-relaxed text-[#15803d]" role="status">
          {message}
        </p>
      )}
    </AuthFrame>
  );
}
