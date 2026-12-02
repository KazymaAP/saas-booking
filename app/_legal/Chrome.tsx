// app/_legal/Chrome.tsx — общая рамка страниц-документов: шапка с логотипом и переходами,
// подвал со ссылками на связанные документы. Раньше документы открывались «голым» текстом
// без шапки и подвала: с любой страницы сайта переход в оферту выглядел как выход на чужой сайт.
import Link from 'next/link';
import { CookieSettingsButton } from '@/components/CookieSettingsButton';
import { BrandMark } from '@/components/BrandMark';
import { LEGAL_DOCS, type LegalDocKey } from '@/lib/legal';

// Порядок в меню — от главного документа к приложению, а не как объявлено в LEGAL_DOCS
// (там первым идёт политика, и меню начиналось с неё).
const ORDER: readonly LegalDocKey[] = ['oferta', 'privacy', 'dpa'];
const DOCS = ORDER.map((key) => LEGAL_DOCS[key]);

// Короткие подписи для шапки: полные названия («Договор поручения на обработку персональных
// данных») в строку навигации не влезают. В подвале используются полные.
const SHORT: Readonly<Record<LegalDocKey, string>> = {
  oferta: 'Оферта',
  privacy: 'Политика',
  dpa: 'Договор поручения',
};

export function DocHeader({ current }: { readonly current?: LegalDocKey }) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#e6ebf3] bg-white/85 backdrop-blur-md">
      {/* Сетка, а не flex justify-between: при трёх разной ширины блоках меню вставало
          не по центру страницы, а в промежуток между логотипом и кнопкой. Две равные
          колонки 1fr держат меню ровно по центру. Ссылка «На главную» прижата к третьей
          колонке явно: на телефоне меню скрыто, и без col-start она прыгнула бы к логотипу. */}
      <div className="mx-auto grid h-14 w-full max-w-[1120px] grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 md:px-8">
        <BrandMark suffix="документы" />

        {/* На узких экранах разделы документов не влезают в строку — там остаются логотип
            и кнопка «На главную», а между документами можно перейти из подвала. */}
        <nav aria-label="Документы" className="hidden items-center gap-1 md:flex md:justify-self-center">
          {DOCS.map((d) => {
            const active = d.key === current;
            return (
              <Link
                key={d.key}
                href={d.path}
                aria-current={active ? 'page' : undefined}
                className={`rounded-lg px-3 py-1.5 text-[13.5px] transition-colors ${
                  active ? 'bg-[#eff6ff] font-medium text-[#1d4ed8]' : 'text-[#475569] hover:bg-[#f1f5f9] hover:text-[#0f172a]'
                }`}
              >
                {SHORT[d.key] ?? d.title}
              </Link>
            );
          })}
        </nav>

        <Link
          href="/"
          className="col-start-3 inline-flex min-h-[36px] items-center gap-1.5 justify-self-end rounded-lg border border-[#e6ebf3] px-3 text-[13px] text-[#334155] transition-colors hover:border-[#cbd5e1] hover:bg-[#f8fafc]"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M19 12H5M11 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          На главную
        </Link>
      </div>
    </header>
  );
}

export function DocFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-16 border-t border-[#e6ebf3] bg-white">
      <div className="mx-auto grid w-full max-w-[1120px] gap-8 px-4 py-10 md:grid-cols-[1.2fr_1fr_1fr] md:px-8">
        <div>
          <BrandMark />
          <p className="mt-3 max-w-[280px] text-[13px] leading-relaxed text-[#64748b]">
            Готовый сайт с онлайн-записью для салонов, студий и сервисов. Документы сервиса.
          </p>
        </div>

        <nav aria-label="Документы" className="text-[13px]">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#94a3b8]">Документы</p>
          <ul className="grid gap-1.5">
            {DOCS.map((d) => (
              <li key={d.key}>
                <Link href={d.path} className="text-[#475569] hover:text-[#1d4ed8] hover:underline">{d.title}</Link>
              </li>
            ))}
            <li>
              <Link href="/data-request" className="text-[#475569] hover:text-[#1d4ed8] hover:underline">
                Запрос о персональных данных
              </Link>
            </li>
          </ul>
        </nav>

        <div className="text-[13px]">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#94a3b8]">Сервис</p>
          <ul className="grid gap-1.5">
            <li><Link href="/" className="text-[#475569] hover:text-[#1d4ed8] hover:underline">Главная страница</Link></li>
            <li><Link href="/#pricing" className="text-[#475569] hover:text-[#1d4ed8] hover:underline">Тарифы</Link></li>
            <li><CookieSettingsButton className="text-left text-[#475569] hover:text-[#1d4ed8] hover:underline" /></li>
          </ul>
          <p className="mt-4 text-[12px] text-[#94a3b8]">© {year} Сервис «Запишись»</p>
        </div>
      </div>
    </footer>
  );
}
