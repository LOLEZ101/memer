'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { AuthModal } from '@/components/AuthModal';
import { db } from '@/lib/db';
import { useAuthModal } from '@/hooks/useAuthModal';

export function TopNav() {
  const pathname = usePathname();
  const { openAuthModal } = useAuthModal();
  const { isLoading, user } = db.useAuth();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <header className="top-nav">
      <nav className="top-nav-links" aria-label="Main">
        <Link
          href="/"
          className={`top-nav-link ${mounted && pathname === '/' ? 'top-nav-link--active' : ''}`}
        >
          Feed
        </Link>
        <Link
          href="/create"
          className={`top-nav-link ${mounted && pathname === '/create' ? 'top-nav-link--active' : ''}`}
        >
          Create
        </Link>
      </nav>

      <div className="top-nav-auth">
        {!mounted || isLoading ? (
          <span className="top-nav-muted">…</span>
        ) : user ? (
          <>
            <span className="top-nav-email">{user.email}</span>
            <button type="button" className="top-nav-btn" onClick={() => db.auth.signOut()}>
              Sign out
            </button>
          </>
        ) : (
          <button type="button" className="top-nav-btn top-nav-btn--accent" onClick={openAuthModal}>
            Sign in
          </button>
        )}
      </div>

      <AuthModal />
    </header>
  );
}
