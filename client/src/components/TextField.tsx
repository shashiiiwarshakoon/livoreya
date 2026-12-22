import { useId, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { EyeIcon, EyeOffIcon } from './Icons';

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  label: string;
  icon: ReactNode;
  error?: string;
  hint?: string;
}

/**
 * A labelled input with an icon, an optional hint and an error message that screen readers announce.
 * Password fields get a show/hide button.
 */
export function TextField({ label, icon, error, hint, type = 'text', ...input }: Props) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const isPassword = type === 'password';
  // The hint is replaced by the error when there is one, so point at whichever is on screen.
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div className="lbl">
      <label htmlFor={id}>{label}</label>
      <span className="fi">
        {icon}
        <input
          id={id}
          type={isPassword && visible ? 'text' : type}
          className={`inp ${isPassword ? 'has-action' : ''}`}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          {...input}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Hide password' : 'Show password'}
            aria-pressed={visible}
            className="absolute top-1/2 right-3 grid size-9 -translate-y-1/2 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-[#ECEAFF] hover:bg-white/10"
          >
            {visible ? <EyeOffIcon /> : <EyeIcon />}
          </button>
        )}
      </span>
      {hint && !error && (
        <span id={`${id}-hint`} className="text-[13px] font-normal text-ink-muted">
          {hint}
        </span>
      )}
      {error && (
        <span id={`${id}-error`} className="field-error">
          {error}
        </span>
      )}
    </div>
  );
}
