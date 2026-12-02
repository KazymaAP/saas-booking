'use client';
// components/auth/SubmitButton.tsx — кнопка отправки auth-форм: блокируется на время запроса
// (нет двойной отправки), состояние объявляется скринридеру через aria-busy и текст кнопки.
import { useFormStatus } from 'react-dom';

export function SubmitButton({ label, pendingLabel }: { readonly label: string; readonly pendingLabel: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      // Синий акцент бренда (#2563eb) вместо чёрного: кнопка входа — главное действие на
      // экране, и она должна читаться как действие, а не как ещё один блок текста.
      // ! важны: .btn-primary задаёт фон через var(--brand-color) = #111111.
      className="btn-primary !mt-1 !min-h-[46px] !w-full !rounded-xl !border-[#2563eb] !bg-[#2563eb] !text-[15px] !font-semibold !text-white shadow-[0_10px_24px_-12px_rgba(37,99,235,0.9)] transition-colors hover:!bg-[#1d4ed8]"
      disabled={pending}
      aria-busy={pending}
    >
      {pending ? pendingLabel : label}
    </button>
  );
}
