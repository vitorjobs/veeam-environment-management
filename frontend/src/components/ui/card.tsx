import { ReactNode } from 'react';

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-md border border-border bg-card p-6 shadow-sm ${className}`}>
      {children}
    </div>
  );
}
