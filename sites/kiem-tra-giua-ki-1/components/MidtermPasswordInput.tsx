"use client";
import { useEffect, useId, useState, type CSSProperties, type InputHTMLAttributes } from 'react';

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & { visibilityLabel?: string; purpose?: 'password' | 'access-code' | 'api-key' };
export default function MidtermPasswordInput({ visibilityLabel = 'mật khẩu', purpose = 'password', id, disabled, className = 'mt-input', value, autoComplete, style, ...props }: Props) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const [visible, setVisible] = useState(false);
  const credential = purpose === 'password';
  // Room codes and API keys must not be classified as saved login passwords.
  // Chromium can mask text fields without changing them into password fields.
  const inputStyle = { ...style, ...(!credential ? { WebkitTextSecurity: visible ? 'none' : 'disc' } : {}) } as CSSProperties;
  useEffect(() => { if (value === '') setVisible(false); }, [value]);
  return <span className="mt-password-field">
    <input {...props} id={inputId} className={className} value={value} disabled={disabled}
      type={credential && !visible ? 'password' : 'text'} style={inputStyle}
      autoComplete={purpose === 'access-code' ? 'one-time-code' : credential ? autoComplete : 'off'}
      autoCapitalize="none" autoCorrect="off" spellCheck={false}
      data-lpignore={!credential || undefined} data-1p-ignore={!credential || undefined} data-bwignore={!credential || undefined} />
    <button type="button" className="mt-password-toggle" disabled={disabled} aria-controls={inputId} aria-pressed={visible}
      aria-label={(visible ? 'Ẩn ' : 'Hiện ') + visibilityLabel}
      onMouseDown={event => event.preventDefault()} onClick={() => setVisible(shown => !shown)}>
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" />
        {visible && <path d="m3 3 18 18" />}
      </svg>
      {visible ? 'Ẩn' : 'Hiện'}
    </button>
  </span>;
}
