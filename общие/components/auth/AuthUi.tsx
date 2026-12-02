// components/auth/AuthUi.tsx — разметка auth-страниц (вход, magic-link, приглашение, сброс пароля).
// Server Components: формы работают и без JavaScript. A11y: у каждого поля <label>, ошибка формы —
// role="alert" и связана с полями через aria-describedby, поле с ошибкой получает aria-invalid и autoFocus.
import type { ReactNode } from 'react';
import { FIELD_MAX } from '@/lib/auth-forms';
import { PASSWORD_MIN_LENGTH } from '@/lib/auth-core';
import { redirectHref } from '@/lib/copy-mode';
import { AuthFrame } from './AuthFrame';
import { SubmitButton } from './SubmitButton';

const ERROR_ID = 'auth-form-error';
const NOTICE_ID = 'auth-form-notice';

export function AuthShell({ title, subtitle, children, footer }: {
  readonly title: string;
  readonly subtitle?: string;
  readonly children: ReactNode;
  readonly footer?: ReactNode;
}) {
  // Раньше здесь была голая форма на белом фоне: заголовок, поля и всё. Без логотипа и рамки
  // страница входа выглядела как обрезанная — ни бренда, ни выхода на сайт. Теперь общая
  // рамка AuthFrame: логотип, карточка, ссылки на документы и главную.
  return (
    <AuthFrame title={title} subtitle={subtitle} footer={footer}>
      {children}
    </AuthFrame>
  );
}

// Сообщения над формой: ошибка (assertive, role=alert) и нейтральное уведомление (polite, role=status).
// Плашки вместо строки текста: ошибку нужно заметить, а не вычитать.
export function AuthMessages({ error, notice }: { readonly error: string | null; readonly notice?: string | null }) {
  return (
    <>
      {error && (
        <p id={ERROR_ID} role="alert" className="mt-4 flex gap-2.5 rounded-xl border border-[#fecaca] bg-[#fef2f2] p-3 text-[13.5px] leading-relaxed text-[#b91c1c]">
          <svg className="mt-0.5 h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v6M12 16h.01" strokeLinecap="round" />
          </svg>
          <span>{error}</span>
        </p>
      )}
      {notice && (
        <p id={NOTICE_ID} role="status" className="mt-4 flex gap-2.5 rounded-xl border border-[#bbf7d0] bg-[#f0fdf4] p-3 text-[13.5px] leading-relaxed text-[#15803d]">
          <svg className="mt-0.5 h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M8.5 12.5l2.5 2.5 4.5-5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>{notice}</span>
        </p>
      )}
    </>
  );
}

type FieldProps = {
  readonly name: 'email' | 'password' | 'confirm';
  readonly label: string;
  readonly type: 'email' | 'password' | 'text';
  readonly autoComplete: 'username' | 'email' | 'current-password' | 'new-password';
  readonly invalid?: boolean;
  readonly focus?: boolean;
  readonly hint?: string;
  readonly defaultValue?: string;
  readonly readOnly?: boolean;
  readonly minLength?: number;
};

export function AuthField(props: FieldProps) {
  const id = `auth-${props.name}`;
  const hintId = props.hint ? `${id}-hint` : null;
  const describedBy = [props.invalid ? ERROR_ID : null, hintId].filter(Boolean).join(' ') || undefined;
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-[13.5px] font-medium text-[#0f172a]">{props.label}</label>
      <input
        id={id}
        name={props.name}
        type={props.type}
        className="input w-full"
        required
        autoComplete={props.autoComplete}
        aria-invalid={props.invalid ? true : undefined}
        aria-describedby={describedBy}
        autoFocus={props.focus}
        defaultValue={props.defaultValue}
        readOnly={props.readOnly}
        minLength={props.minLength}
        maxLength={FIELD_MAX[props.name]}
        spellCheck={false}
        autoCapitalize="none"
      />
      {props.hint && <p id={hintId ?? undefined} className="text-[12.5px] leading-relaxed text-[#64748b]">{props.hint}</p>}
    </div>
  );
}

export function AuthForm({ action, children, submit, pending }: {
  readonly action: (form: FormData) => Promise<void>;
  readonly children: ReactNode;
  readonly submit: string;
  readonly pending: string;
}) {
  return (
    <form action={action} className="mt-5 grid gap-4" noValidate={false}>
      {children}
      <SubmitButton label={submit} pendingLabel={pending} />
    </form>
  );
}

export function HiddenField({ name, value }: { readonly name: 'next' | 'token'; readonly value: string | null }) {
  return value ? <input type="hidden" name={name} value={value} /> : null;
}

export function AuthLinks({ links }: { readonly links: ReadonlyArray<{ readonly href: string; readonly label: string }> }) {
  return (
    <nav aria-label="Другие способы входа" className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-[#f1f5f9] pt-4 text-[13px]">
      {/* Цвет задаём явно: глобальный `a { color: inherit }` делает ссылку неотличимой
          от подписи, а без hover-состояния она вообще не читается как ссылка.
          redirectHref оставляет переход внутри /test/ful/sts, когда страница открыта как копия. */}
      {links.map((l) => (
        <a key={l.href} href={redirectHref(l.href)} className="text-[#1d4ed8] hover:underline">
          {l.label}
        </a>
      ))}
    </nav>
  );
}

export const PASSWORD_HINT = `Не меньше ${PASSWORD_MIN_LENGTH} символов.`;
