// components/BrandMark.tsx — знак и словесный логотип сервиса для служебных страниц
// (документы, входы, заглушки). Рисуется инлайновым SVG: без сетевого запроса, работает
// при отключённых картинках и в письмах-превью. Цвета совпадают с иконкой сайта (app/icon.svg).
import Link from 'next/link';

type Props = {
  // Куда ведёт логотип. На страницах входа ссылка на главную может быть не нужна — тогда null.
  readonly href?: string | null;
  // Подпись справа от знака: на документах «документы», на входах — пусто.
  readonly suffix?: string;
  readonly size?: 'sm' | 'md';
};

export function BrandMark({ href = '/', suffix, size = 'md' }: Props) {
  const box = size === 'sm' ? 'h-7 w-7' : 'h-8 w-8';
  const text = size === 'sm' ? 'text-[14px]' : 'text-[15px]';

  const inner = (
    <span className="inline-flex items-center gap-2.5">
      <svg className={box} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
        <rect width="64" height="64" rx="16" fill="#111114" />
        <rect x="14" y="18" width="36" height="32" rx="7" fill="none" stroke="#3b82f6" strokeWidth="4" />
        <path d="M14 30h36" stroke="#3b82f6" strokeWidth="4" strokeLinecap="round" />
        <path d="M24 13v8M40 13v8" stroke="#3b82f6" strokeWidth="4" strokeLinecap="round" />
        <circle cx="32" cy="41" r="4" fill="#60a5fa" />
      </svg>
      <span className={`${text} font-semibold tracking-[-0.01em] text-[#0f172a]`}>Запишись</span>
      {/* Подпись-суффикс на узких экранах прячется: рядом с кнопкой «На главную» она
          переносилась на вторую строку и ломала высоту шапки. */}
      {suffix ? <span className="hidden whitespace-nowrap text-[13px] font-normal text-[#94a3b8] sm:inline">· {suffix}</span> : null}
    </span>
  );

  if (!href) return inner;
  return (
    <Link href={href} className="inline-flex rounded-lg outline-offset-4" aria-label="Запишись — на главную">
      {inner}
    </Link>
  );
}
