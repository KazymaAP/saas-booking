// app/data-request/page.tsx — запрос субъекта ПД: доступ, исправление, удаление, отзыв согласия, отказ от писем
// (ТЗ 4.0 §15.4; ст. 9 ч. 2, ст. 14, 20, 21 ФЗ-152). Server Component; интерактивна только форма.
import type { Metadata } from 'next';
import Link from 'next/link';
import { DATA_REQUEST_ANSWER_DAYS, DATA_REQUEST_EXTENSION_DAYS, getRequisites, operatorName } from '@/lib/legal';
import { DocFooter, DocHeader } from '@/app/_legal/Chrome';
import { DataRequestForm } from './DataRequestForm';

// Реквизиты в шапке кэшируются на 24 часа, как и в документах.
export const revalidate = 86400;

// Служебная страница: в поиске не нужна (в ней нет содержания, а форма притягивает спам).
export const metadata: Metadata = {
  title: 'Запрос о персональных данных',
  description: 'Узнать, исправить или удалить свои персональные данные, отозвать согласие, отказаться от писем.',
  robots: { index: false, follow: true },
};

export default async function DataRequestPage() {
  const requisites = await getRequisites();
  return (
    <div className="legal-doc min-h-screen bg-[#f7f9fc]">
      <DocHeader />
      <main id="main-content" className="mx-auto w-full max-w-[760px] px-4 pb-8 pt-10 md:px-8 md:pt-14">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2563eb]">Персональные данные</p>
        <h1 className="mt-2 text-[28px] font-semibold leading-[1.15] tracking-[-0.02em] text-[#0f172a] md:text-[34px]">
          Запрос о персональных данных
        </h1>
        <div className="mt-4 grid gap-3 text-[15px] leading-[1.7] text-[#3f4a5a]">
          <p>
            Через эту форму можно узнать, какие ваши данные обрабатываются, исправить или удалить их, отозвать согласие
            или отказаться от писем.{' '}
            {/* operatorName() при пустых реквизитах возвращает «Исполнитель (ФИО не указано)» —
                на живой странице это выглядело как незаполненный шаблон. Пока ФИО нет, пишем нейтрально. */}
            {requisites.fio ? `Запрос рассматривает ${operatorName(requisites)}.` : 'Запрос рассматривает оператор сервиса.'}
          </p>
          <p>
            Ответим в течение {DATA_REQUEST_ANSWER_DAYS} рабочих дней. Если потребуется больше времени, предупредим
            и продлим срок не более чем на {DATA_REQUEST_EXTENSION_DAYS} рабочих дней (ст. 14, 20 ФЗ-152).
            Если вы записывались к конкретному бизнесу, он — оператор ваших данных; мы передадим ему запрос и поможем ответить.
          </p>
        </div>

        <div className="mt-8 rounded-2xl border border-[#e6ebf3] bg-white p-5 shadow-[0_24px_60px_-48px_rgba(15,23,42,0.45)] md:p-7">
          <DataRequestForm />
        </div>

        <section aria-labelledby="dr-contacts" className="mt-6 rounded-2xl border border-[#e6ebf3] bg-white p-5">
          <h2 id="dr-contacts" className="text-[15px] font-semibold text-[#0f172a]">Контакты</h2>
          <p className="mt-2 text-[14px] leading-relaxed text-[#475569]">
            Запрос можно отправить и письмом:{' '}
            {requisites.email
              ? <a href={`mailto:${requisites.email}`} className="text-[#1d4ed8] hover:underline">{requisites.email}</a>
              : 'адрес будет опубликован в разделе «Реквизиты» политики'}
            . Подробнее — в <Link href="/privacy#rights" className="text-[#1d4ed8] hover:underline">Политике обработки персональных данных</Link>.
          </p>
        </section>
      </main>
      <DocFooter />
    </div>
  );
}
