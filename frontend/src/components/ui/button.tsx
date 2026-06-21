import { ButtonHTMLAttributes } from 'react';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'ghost';
};

export function Button({ variant = 'primary', className = '', ...props }: ButtonProps) {
  const base =
    'inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition disabled:opacity-50';
  const variants = {
    primary: 'bg-primary text-primary-foreground hover:opacity-90',
    ghost: 'bg-transparent text-foreground hover:bg-muted',
  };

  return <button className={`${base} ${variants[variant]} ${className}`} {...props} />;
}
