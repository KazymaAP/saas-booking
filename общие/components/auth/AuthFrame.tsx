// components/auth/AuthFrame.tsx — презентационная рамка страниц входа: логотип, карточка, подвал.
// Вынесена отдельно от AuthUi, потому что её использует и клиентский экран входа (/my/login):
// AuthUi тянет lib/auth-core с серверной криптографией, и импорт оттуда в клиентский компонент
// утащил бы её в браузерный бандл. Здесь только разметка и ссылки.
import type { ReactNode } from 'react';
import Link from 'next/link';
import { BrandMark } from '@/components/BrandMark';

type Props = {
  readonly title: string;
  readonly subtitle?: string;
  readonly children: ReactNode;
  // Строка под карточкой (например, «Нет аккаунта? Запишитесь»).
  readonly footer?: ReactNode;
};

export function AuthFrame({ title, subtitle, children, footer }: Props) {
  return (
    <main id="auth-main" className="auth-page panel-shell relative flex min-h-screen w-full flex-col items-center justify-center px-4 py-10">
      <div className="auth-glow" aria-hidden="true" />

      <div className="relative z-10 w-full max-w-[400px]">
        <div className="mb-6 flex justify-center">
          <BrandMark href={null} />
        </div>

        <div className="auth-card rounded-2xl border border-[#e6ebf3] bg-white p-6 shadow-[0_28px_64px_-36px_rgba(15,23,42,0.38)] md:p-7">
          <h1 className="text-[22px] font-semibold leading-tight tracking-[-0.01em] text-[#0f172a]">{title}</h1>
          {subtitle ? <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#64748b]">{subtitle}</p> : null}
          {children}
        </div>

        {footer ? <div className="mt-4 text-center text-[13px] text-[#64748b]">{footer}</div> : null}

        <nav
          aria-label="Ссылки сервиса"
          className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-[12.5px] text-[#64748b]"
        >
          <Link href="/" className="hover:text-[#1d4ed8] hover:underline">На главную</Link>
          <span aria-hidden="true" className="text-[#cbd5e1]">·</span>
          <Link href="/oferta" className="hover:text-[#1d4ed8] hover:underline">Оферта</Link>
          <span aria-hidden="true" className="text-[#cbd5e1]">·</span>
          <Link href="/privacy" className="hover:text-[#1d4ed8] hover:underline">Политика</Link>
          <span aria-hidden="true" className="text-[#cbd5e1]">·</span>
          <Link href="/data-request" className="hover:text-[#1d4ed8] hover:underline">Данные</Link>
        </nav>
      </div>
    </main>
  );
}
