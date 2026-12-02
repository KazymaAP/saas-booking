// app/blocked/page.tsx — заглушка: лицензия заблокирована вручную или срок поддержки истёк (ТЗ 4.0 §3.4 п.6, §14.4, §14.6).
// Middleware переписывает сюда при license_status=blocked. Страница статична, не ходит в БД и не раскрывает причину.
// Контакт поддержки: NEXT_PUBLIC_SUPPORT_EMAIL / NEXT_PUBLIC_SUPPORT_TELEGRAM, иначе адрес сервиса (lib/site.ts).
//
// Оформление 02.12.2026: раньше это был заголовок и список из одной ссылки-маркера посреди
// пустой страницы — выглядело как недоделанный HTML. Теперь карточка с иконкой, объяснением
// и кнопками связи; клиенту студии понятно, что делать, владельцу — куда писать.
import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Сайт временно недоступен',
  robots: { index: false, follow: false },
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TG_RE = /^[A-Za-z0-9_]{5,32}$/;
// example.com/net/org зарезервированы под документацию (RFC 2606): письмо туда не дойдёт.
// В .env.example стоят именно такие заглушки — на живой странице они выглядели как
// настоящий контакт поддержки. Такой адрес не показываем, работает фолбэк на домен сервиса.
const PLACEHOLDER_DOMAINS = ['example.com', 'example.net', 'example.org'];

function isPlaceholder(value: string): boolean {
  const domain = value.split('@')[1]?.trim().toLowerCase() ?? '';
  return PLACEHOLDER_DOMAINS.includes(domain);
}

type Contact = { href: string; label: string; kind: 'email' | 'telegram' | 'site' };

function supportContacts(): Contact[] {
  const out: Contact[] = [];
  const email = process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim();
  const tg = process.env.NEXT_PUBLIC_SUPPORT_TELEGRAM?.trim().replace(/^@/, '');
  if (email && EMAIL_RE.test(email) && !isPlaceholder(email)) {
    out.push({ href: `mailto:${email}?subject=${encodeURIComponent('Сайт недоступен')}`, label: email, kind: 'email' });
  }
  if (tg && TG_RE.test(tg)) {
    out.push({ href: `https://t.me/${tg}`, label: `Telegram @${tg}`, kind: 'telegram' });
  }
  if (out.length === 0) out.push({ href: SITE_URL, label: SITE_URL.replace(/^https?:\/\//, ''), kind: 'site' });
  return out;
}

function ContactIcon({ kind }: { readonly kind: Contact['kind'] }) {
  if (kind === 'telegram') {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M21.9 4.3 18.9 19c-.2 1-.8 1.2-1.7.8l-4.6-3.4-2.2 2.1c-.2.2-.4.4-.9.4l.3-4.6 8.4-7.6c.4-.3-.1-.5-.6-.2L7.2 12.6 2.7 11.2c-1-.3-1-1 .2-1.4l17.4-6.7c.8-.3 1.6.2 1.6 1.2Z" />
      </svg>
    );
  }
  if (kind === 'email') {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <rect x="3" y="5" width="18" height="14" rx="2.5" />
        <path d="m4 7 8 6 8-6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M3.5 12h17M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18Z" />
    </svg>
  );
}

export default function Blocked() {
  const contacts = supportContacts();
  return (
    <div className="legal-doc flex min-h-screen flex-col bg-[#f7f9fc]">
      <main id="blocked-page" className="flex flex-1 items-center justify-center px-4 py-14">
        <div className="w-full max-w-[540px]">
          <div className="rounded-3xl border border-[#e6ebf3] bg-white p-7 shadow-[0_32px_70px_-46px_rgba(15,23,42,0.5)] md:p-9">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eff6ff] text-[#2563eb]" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="12" cy="12" r="9" />
                <path d="M10 9v6M14 9v6" strokeLinecap="round" />
              </svg>
            </span>

            <h1 className="mt-5 text-[24px] font-semibold leading-tight tracking-[-0.01em] text-[#0f172a] md:text-[26px]">
              Сайт временно недоступен
            </h1>
            <p className="mt-2 text-[15px] leading-relaxed text-[#475569]">
              Онлайн-запись на этом сайте приостановлена. Если вы клиент студии — свяжитесь с ней по телефону:
              запись сейчас ведёт она, а не сайт.
            </p>

            <section aria-labelledby="support-title" className="mt-6 rounded-2xl border border-[#e6ebf3] bg-[#f8fafc] p-4">
              <h2 id="support-title" className="text-[14.5px] font-semibold text-[#0f172a]">Вы владелец сайта?</h2>
              <p className="mt-1 text-[13.5px] leading-relaxed text-[#64748b]">
                Напишите в поддержку — поможем восстановить работу и объясним причину остановки.
              </p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {contacts.map((c) => (
                  <li key={c.href}>
                    <a
                      href={c.href}
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#e2e8f0] bg-white px-4 text-[13.5px] font-medium text-[#1d4ed8] transition-colors hover:border-[#cbd5e1] hover:bg-[#f8fafc]"
                    >
                      <ContactIcon kind={c.kind} />
                      {c.label}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <p className="mt-5 text-center text-[12.5px] text-[#94a3b8]">
            Сервис «Запишись» — сайты с онлайн-записью
          </p>
        </div>
      </main>
    </div>
  );
}
