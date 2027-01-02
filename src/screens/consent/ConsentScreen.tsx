'use client';

import { useState } from 'react';
import { Modal } from '@mantine/core';
import { Icon } from '@/components/commons/Icon';
import { consentFormSchema, type ConsentFormValues } from '@/libs/utils/consent';
import s from './ConsentScreen.module.css';

const items = [
  { name: 'terms', label: '[필수] 서비스 이용약관' },
  { name: 'privacy', label: '[필수] 개인정보 수집·이용' },
  { name: 'sensitiveInfo', label: '[필수] 민감정보(종교·건강 등) 처리' },
  { name: 'age', label: '[필수] 만 14세 이상이에요' },
] as const;

type Props = {
  values: ConsentFormValues;
  onChange: (values: ConsentFormValues) => void;
  onBack: () => void;
  onSubmit: (accepted: string[]) => void;
  busy: boolean;
  error: string;
};

export function ConsentScreen({ values, onChange, onBack, onSubmit, busy, error }: Props) {
  const [viewing, setViewing] = useState('');
  const all = consentFormSchema.safeParse(values).success;
  return (
    <main className={s.page}>
      <section className={s.frame}>
        <header className={s.nav}>
          <button
            type="button"
            className={s.backButton}
            disabled={busy}
            aria-label="기본정보로 돌아가기"
            onClick={onBack}
          >
            <Icon name="back" />
          </button>
          약관 동의
        </header>
        <form
          className={s.content}
          onSubmit={(event) => {
            event.preventDefault();
            if (all && !busy) onSubmit(items.map((item) => item.name));
          }}
        >
          <h1 className={s.title}>마지막으로 확인해 주세요</h1>
          <p className={s.description}>PRAYER 사용을 위한 약관을 확인하고 동의해 주세요.</p>
          <div className={s.checklist} role="group" aria-label="필수 약관 동의">
            <label className={s.row + ' ' + s.allRow}>
              <input
                type="checkbox"
                checked={all}
                disabled={busy}
                onChange={() => onChange({ terms: !all, privacy: !all, sensitiveInfo: !all, age: !all })}
              />
              <span className={s.checkmark} />
              <span className={s.allLabel}>모두 동의해요</span>
            </label>
            {items.map(({ name, label }) => (
              <div key={name} className={s.row}>
                <label className={s.itemControl}>
                  <input
                    type="checkbox"
                    checked={values[name]}
                    disabled={busy}
                    onChange={(event) => onChange({ ...values, [name]: event.target.checked })}
                  />
                  <span className={s.checkmark} />
                  <span className={s.itemLabel}>{label}</span>
                </label>
                <button
                  type="button"
                  className={s.viewButton}
                  aria-label={label + ' 보기'}
                  onClick={() => setViewing(label)}
                >
                  보기
                </button>
              </div>
            ))}
          </div>
          <footer className={s.footer}>
            {error && (
              <p role="alert" className={s.error}>
                {error}
              </p>
            )}
            <button type="submit" className={s.submitButton} disabled={!all || busy}>
              {busy ? '가입 중…' : '다음'}
            </button>
          </footer>
        </form>
      </section>
      <Modal
        opened={!!viewing}
        onClose={() => setViewing('')}
        title={viewing}
        centered
        size={340}
        radius={18}
      >
        <p className={s.modalDescription}>실제 서비스 약관은 확정 후 적용될 예정이에요.</p>
        <button type="button" className={s.modalClose} onClick={() => setViewing('')}>
          닫기
        </button>
      </Modal>
    </main>
  );
}
