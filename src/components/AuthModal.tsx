'use client';

import { useRef, useState } from 'react';
import { db } from '@/lib/db';
import { useAuthModal } from '@/hooks/useAuthModal';

export function AuthModal() {
  const { isOpen, closeAuthModal } = useAuthModal();
  const [sentEmail, setSentEmail] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleClose = () => {
    setSentEmail('');
    setError('');
    closeAuthModal();
  };

  return (
    <div className="modal-overlay" onClick={handleClose} role="presentation">
      <div
        className="modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
      >
        <button type="button" className="modal-close" onClick={handleClose} aria-label="Close">
          ×
        </button>

        {!sentEmail ? (
          <EmailStep
            onSendEmail={setSentEmail}
            onError={setError}
            error={error}
          />
        ) : (
          <CodeStep
            sentEmail={sentEmail}
            onBack={() => {
              setSentEmail('');
              setError('');
            }}
            onSuccess={handleClose}
            onError={setError}
            error={error}
          />
        )}
      </div>
    </div>
  );
}

function EmailStep({
  onSendEmail,
  onError,
  error,
}: {
  onSendEmail: (email: string) => void;
  onError: (msg: string) => void;
  error: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = inputRef.current?.value.trim();
    if (!email) return;

    onError('');
    onSendEmail(email);
    db.auth.sendMagicCode({ email }).catch((err) => {
      onSendEmail('');
      onError(err.body?.message ?? 'Failed to send code');
    });
  };

  return (
    <form onSubmit={handleSubmit} className="auth-form">
      <h2 id="auth-modal-title" className="auth-title">
        Sign in
      </h2>
      <p className="auth-desc">
        Enter your email and we&apos;ll send you a verification code.
      </p>
      <input
        ref={inputRef}
        type="email"
        className="auth-input"
        placeholder="you@example.com"
        required
        autoFocus
      />
      {error && <p className="auth-error">{error}</p>}
      <button type="submit" className="auth-submit">
        Send code
      </button>
    </form>
  );
}

function CodeStep({
  sentEmail,
  onBack,
  onSuccess,
  onError,
  error,
}: {
  sentEmail: string;
  onBack: () => void;
  onSuccess: () => void;
  onError: (msg: string) => void;
  error: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const code = inputRef.current?.value.trim();
    if (!code) return;

    onError('');
    db.auth
      .signInWithMagicCode({ email: sentEmail, code })
      .then(() => onSuccess())
      .catch((err) => {
        if (inputRef.current) inputRef.current.value = '';
        onError(err.body?.message ?? 'Invalid code');
      });
  };

  return (
    <form onSubmit={handleSubmit} className="auth-form">
      <h2 id="auth-modal-title" className="auth-title">
        Enter code
      </h2>
      <p className="auth-desc">
        We sent a code to <strong>{sentEmail}</strong>.
      </p>
      <input
        ref={inputRef}
        type="text"
        className="auth-input"
        placeholder="123456"
        inputMode="numeric"
        autoComplete="one-time-code"
        required
        autoFocus
      />
      {error && <p className="auth-error">{error}</p>}
      <button type="submit" className="auth-submit">
        Verify
      </button>
      <button type="button" className="auth-back" onClick={onBack}>
        Use a different email
      </button>
    </form>
  );
}
