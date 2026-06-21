import { InputHTMLAttributes } from 'react';

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className="flex h-10 w-full rounded-md border border-border bg-card px-3 py-2 text-sm outline-none ring-primary focus:ring-2"
      {...props}
    />
  );
}
