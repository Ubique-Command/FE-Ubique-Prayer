'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import { Icon } from '@/components/commons/Icon';
import { getApiErrorMessage } from '@/libs/apis';
import { usePray } from '@/libs/queries/prayers';
import { useBoard } from '@/stores/prayer-posts';
import type { ApiPost } from '@/types/prayerApi';
import s from './Board.module.css';

export function Overlay({
  title,
  onClose,
  children,
  sheet = false,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  sheet?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    dialog.querySelector('h2')?.focus({ preventScroll: true });
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={sheet ? s.sheet : s.dialog}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section>
        <h2 tabIndex={-1}>{title}</h2>
        {children}
      </section>
    </dialog>
  );
}
export function Confirm({
  title,
  children,
  cancel = '취소',
  confirm,
  onClose,
  onConfirm,
  busy = false,
}: {
  title: string;
  children?: ReactNode;
  cancel?: string;
  confirm: string;
  onClose: () => void;
  onConfirm: () => void;
  busy?: boolean;
}) {
  return (
    <Overlay
      title={title}
      onClose={() => {
        if (!busy) onClose();
      }}
    >
      {children}
      <div className={s.actions}>
        <button type="button" disabled={busy} className={s.outline} onClick={onClose}>
          {cancel}
        </button>
        <button type="button" disabled={busy} className={s.primary} onClick={onConfirm}>
          {busy ? '처리 중…' : confirm}
        </button>
      </div>
    </Overlay>
  );
}
export function Toggle({
  label,
  checked,
  onChange,
  disabled = false,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      className={s.toggle}
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={onChange}
    >
      {label}
      <span />
    </button>
  );
}
export function PrayerButton({ post }: { post: ApiPost }) {
  const action = usePray();
  const done = post.prayedToday;
  const notify = useBoard((a) => a.notify);
  return (
    <button
      type="button"
      className={s.pray}
      aria-pressed={done}
      disabled={done || action.isPending}
      onClick={() =>
        action.mutate(String(post.id), {
          onSuccess: () => notify('기도했어요.'),
          onError: (e) => notify(getApiErrorMessage(e)),
        })
      }
    >
      <Icon name={done ? 'pray-done' : 'pray'} />
      {done ? '기도했어요' : '기도하기'}
    </button>
  );
}
export function Toast() {
  const message = useBoard((a) => a.toast);
  const notify = useBoard((a) => a.notify);
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => notify(''), 2500);
    return () => clearTimeout(t);
  }, [message, notify]);
  return message ? (
    <div role="status" className={s.toast}>
      {message}
    </div>
  ) : null;
}
export function ErrorBlock({ error, retry }: { error: unknown; retry?: () => void }) {
  return (
    <div role="alert" className={s.empty}>
      <p>{getApiErrorMessage(error)}</p>
      {retry && (
        <button type="button" className={s.outline} onClick={retry}>
          다시 시도
        </button>
      )}
    </div>
  );
}
