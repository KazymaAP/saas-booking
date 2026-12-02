// app/_legal/LegalDocument.tsx — общий каркас юридических документов (/oferta, /privacy, /dogovor-porucheniya):
// шапка сайта, заголовок с реквизитами редакции, оглавление (сбоку на десктопе, раскрывашкой на телефоне),
// разделы с нумерацией, блок реквизитов, подвал со связанными документами.
// Server Component: без состояния и клиентского JS. Лежит в app/_legal (приватная папка, не маршрут).
//
// Почему переписано 02.12.2026: документы открывались как «голый» текст на белом фоне — без шапки,
// без навигации, с плотной колонкой на 800 px и браузерной рамкой вокруг оглавления. Со страницы
// сайта переход в оферту выглядел как выход на чужой сайт. Теперь общая рамка с лендингом:
// тот же логотип, тот же синий акцент (#2563eb), те же скругления.
import Link from 'next/link';
import { CookieSettingsButton } from '@/components/CookieSettingsButton';
import type { ReactNode } from 'react';
import { LEGAL_DOCS, formatLegalDate, formatRequisites, type LegalDocKey, type Requisites } from '@/lib/legal';
import { DocFooter, DocHeader } from './Chrome';

export type LegalSection = { id: string; title: string; body: ReactNode };

type Props = {
  doc: LegalDocKey;
  lead: ReactNode;
  sections: LegalSection[];
  requisites: Requisites;
  // Текст, введённый владельцем в /admin/settings: показывается отдельным разделом как простой текст (без HTML).
  extra_text?: string | null;
};

export function LegalDocument({ doc, lead, sections, requisites, extra_text }: Props) {
  const meta = LEGAL_DOCS[doc];
  const related = Object.values(LEGAL_DOCS).filter((d) => d.key !== doc);
  const all_sections: LegalSection[] = [
    ...sections,
    ...(extra_text ? [{ id: 'extra', title: 'Дополнительные условия', body: <ExtraText text={extra_text} /> }] : []),
    { id: 'requisites', title: 'Реквизиты', body: <RequisitesBlock requisites={requisites} /> },
  ];

  return (
    <div className="legal-doc min-h-screen bg-[#f7f9fc]">
      <DocHeader current={doc} />

      <main id="main-content" className="mx-auto w-full max-w-[1120px] px-4 pb-4 pt-10 md:px-8 md:pt-14">
        {/* items-start здесь стоять не должен: он сжимает колонку до высоты оглавления,
            и sticky внутри неё лишается хода — оглавление уезжало под шапку вместе со
            страницей. По умолчанию колонка растянута на всю высоту статьи, и sticky работает. */}
        <div className="lg:grid lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-12">
          {/* Оглавление на десктопе: липнет под шапкой, пока читатель идёт по документу. */}
          <aside className="hidden lg:block">
            <div className="sticky top-20">
              <Toc sections={all_sections} />
              <div className="mt-4 rounded-xl border border-[#e6ebf3] bg-white p-4">
                <p className="text-[12.5px] leading-relaxed text-[#64748b]">
                  Нужен договор или счёт для бухгалтерии? Напишите через форму заявки на главной —
                  ответим в рабочий день.
                </p>
                <Link href="/#lead" className="mt-2 inline-flex text-[13px] font-medium text-[#1d4ed8] hover:underline">
                  Оставить заявку
                </Link>
              </div>
            </div>
          </aside>

          <article aria-labelledby="legal-title" className="min-w-0">
            <header>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2563eb]">Документ сервиса</p>
              <h1
                id="legal-title"
                className="mt-2 text-[28px] font-semibold leading-[1.15] tracking-[-0.02em] text-[#0f172a] md:text-[36px]"
              >
                {meta.title}
              </h1>

              <dl className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px]">
                <div className="flex items-center gap-2">
                  <dt className="text-[#94a3b8]">Редакция</dt>
                  <dd className="font-medium text-[#334155]"><time dateTime={meta.version}>{meta.version}</time></dd>
                </div>
                <div className="flex items-center gap-2">
                  <dt className="text-[#94a3b8]">Действует с</dt>
                  <dd className="font-medium text-[#334155]">
                    <time dateTime={meta.effective_from}>{formatLegalDate(meta.effective_from)}</time>
                  </dd>
                </div>
              </dl>

              {!requisites.is_complete && (
                <div
                  role="note"
                  className="mt-6 flex gap-3 rounded-2xl border border-[#dbeafe] bg-[#eff6ff] p-4 text-[14px] leading-relaxed text-[#1e3a8a]"
                >
                  <svg className="mt-0.5 h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 8h.01M11 12h1v5h1" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <p>
                    Реквизиты исполнителя заполняются. Пока их нет, связаться можно через форму заявки
                    на главной странице.
                  </p>
                </div>
              )}

              <div className="legal-lead mt-6 grid gap-3 text-[15.5px] leading-[1.7] text-[#3f4a5a]">{lead}</div>
            </header>

            {/* На телефоне оглавление — раскрывашка: в свёрнутом виде не отнимает первый экран. */}
            <details className="mt-8 rounded-2xl border border-[#e6ebf3] bg-white lg:hidden">
              <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between gap-3 px-4 text-[14px] font-medium text-[#0f172a]">
                Содержание · {all_sections.length} разделов
                <svg className="h-4 w-4 text-[#94a3b8]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </summary>
              <div className="px-4 pb-4">
                <Toc sections={all_sections} plain />
              </div>
            </details>

            {all_sections.map((s, index) => (
              <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="mt-10 scroll-mt-20 border-t border-[#e6ebf3] pt-8 first-of-type:border-0 first-of-type:pt-0">
                <h2 id={`${s.id}-title`} className="flex items-baseline gap-3 text-[20px] font-semibold leading-snug text-[#0f172a] md:text-[22px]">
                  <span className="inline-flex h-[26px] min-w-[26px] items-center justify-center rounded-lg bg-[#eff6ff] px-1.5 text-[13px] font-semibold text-[#2563eb]">
                    {index + 1}
                  </span>
                  <span>{s.title}</span>
                </h2>
                <div className="mt-4 grid gap-3 text-[15px] leading-[1.75] text-[#3f4a5a]">{s.body}</div>
              </section>
            ))}

            <footer className="mt-12 rounded-2xl border border-[#e6ebf3] bg-white p-5">
              <h2 className="text-[15px] font-semibold text-[#0f172a]">Связанные документы</h2>
              <ul className="mt-3 grid gap-2 text-[14px]">
                {related.map((d) => (
                  <li key={d.key} className="flex flex-wrap items-baseline gap-x-2">
                    <Link href={d.path} className="font-medium text-[#1d4ed8] hover:underline">{d.title}</Link>
                    <span className="text-[13px] text-[#94a3b8]">редакция {d.version}</span>
                  </li>
                ))}
                <li>
                  <Link href="/data-request" className="font-medium text-[#1d4ed8] hover:underline">
                    Запрос субъекта персональных данных
                  </Link>
                  <span className="ml-2 text-[13px] text-[#94a3b8]">узнать, исправить или удалить данные</span>
                </li>
              </ul>
              <div className="mt-4 border-t border-[#f1f5f9] pt-3">
                <CookieSettingsButton className="min-h-[44px] text-[13.5px] text-[#475569] underline underline-offset-4 hover:text-[#1d4ed8]" />
              </div>
            </footer>
          </article>
        </div>
      </main>

      <DocFooter />
    </div>
  );
}

function Toc({ sections, plain = false }: { readonly sections: LegalSection[]; readonly plain?: boolean }) {
  return (
    <nav
      aria-label="Содержание документа"
      className={plain ? undefined : 'rounded-xl border border-[#e6ebf3] bg-white p-4'}
    >
      {!plain && <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#94a3b8]">Содержание</p>}
      {/* list-none обязателен: preflight выключен, и у <ol> остаются браузерные номера —
          они дублировали наши собственные («1. 1 Предмет договора»). */}
      <ol className="mt-2 grid list-none gap-0.5 pl-0 text-[13.5px]">
        {sections.map((s, i) => (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              className="flex gap-2 rounded-lg px-2 py-1.5 leading-snug text-[#475569] transition-colors hover:bg-[#f1f5f9] hover:text-[#0f172a]"
            >
              <span className="w-4 shrink-0 text-right text-[12px] text-[#94a3b8]">{i + 1}</span>
              <span>{s.title}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

// Текст из настроек — недоверенный ввод: только текстовые узлы, абзацы по пустой строке. React экранирует HTML.
function ExtraText({ text }: { text: string }) {
  const paragraphs = text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  return (
    <>
      {paragraphs.map((p, i) => <p key={i} className="whitespace-pre-line">{p}</p>)}
    </>
  );
}

export function RequisitesBlock({ requisites }: { requisites: Requisites }) {
  return (
    <dl className="grid gap-x-6 gap-y-3 rounded-2xl border border-[#e6ebf3] bg-white p-5 text-[14.5px] sm:grid-cols-[190px_minmax(0,1fr)]">
      {formatRequisites(requisites).map((line) => (
        <div key={line.label} className="contents">
          <dt className="text-[#94a3b8]">{line.label}</dt>
          <dd className={line.missing ? 'italic text-[#94a3b8]' : 'text-[#0f172a]'}>
            {line.label === 'Email' && !line.missing ? (
              <a href={`mailto:${line.value}`} className="text-[#1d4ed8] hover:underline">{line.value}</a>
            ) : (
              line.value
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

// Нумерованный список пунктов документа. Ключ — индекс: список статичен.
export function Clauses({ items }: { items: ReactNode[] }) {
  return (
    <ol className="grid list-decimal gap-2.5 pl-6 marker:text-[13px] marker:font-medium marker:text-[#94a3b8]">
      {items.map((item, i) => <li key={i} className="pl-1">{item}</li>)}
    </ol>
  );
}
