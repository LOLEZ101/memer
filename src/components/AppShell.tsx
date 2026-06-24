'use client';

import { AuthModalProvider } from '@/context/AuthModalProvider';
import { TopNav } from '@/components/TopNav';

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <AuthModalProvider>
      <div className="app-shell">
        <TopNav />
        {children}
      </div>
    </AuthModalProvider>
  );
}
