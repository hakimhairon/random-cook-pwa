import type { ButtonHTMLAttributes, ReactNode, CSSProperties } from 'react';
import { Link } from 'react-router-dom';

type Variant = 'primary' | 'accent' | 'danger' | 'ghost' | 'default';

function variantClass(v: Variant): string {
  switch (v) {
    case 'primary': return 'btn-primary';
    case 'accent': return 'btn-accent';
    case 'danger': return 'btn-danger';
    case 'ghost': return 'btn-ghost';
    default: return '';
  }
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  block?: boolean;
}

export function Button({ variant = 'default', block, className = '', ...rest }: ButtonProps) {
  return (
    <button
      className={`btn ${variantClass(variant)} ${block ? 'btn-block' : ''} ${className}`}
      {...rest}
    />
  );
}

export function LinkButton({
  to,
  variant = 'default',
  block,
  children,
  className = '',
}: {
  to: string;
  variant?: Variant;
  block?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link className={`btn ${variantClass(variant)} ${block ? 'btn-block' : ''} ${className}`} to={to}>
      {children}
    </Link>
  );
}

export function Card({ children, raised, className = '', style }: { children: ReactNode; raised?: boolean; className?: string; style?: CSSProperties }) {
  return <div className={`card ${raised ? 'card-raised' : ''} ${className}`} style={style}>{children}</div>;
}

export function Chip({
  label,
  pressed,
  onToggle,
  disabled,
}: {
  label: string;
  pressed?: boolean;
  onToggle?: () => void;
  disabled?: boolean;
}) {
  if (!onToggle) {
    return <span className="chip chip-static">{label}</span>;
  }
  return (
    <button type="button" className="chip" aria-pressed={pressed} onClick={onToggle} disabled={disabled}>
      {label}
    </button>
  );
}

export function ProgressBar({ value, max, label }: { value: number; max: number; label: string }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div
      className="progress"
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-label={label}
    >
      <span style={{ width: `${pct}%` }} />
    </div>
  );
}

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="card text-center stack" style={{ alignItems: 'center' }}>
      <h2>{title}</h2>
      <p className="muted">{body}</p>
      {action}
    </div>
  );
}

export function Badge({ children, warn }: { children: ReactNode; warn?: boolean }) {
  return <span className={`badge ${warn ? 'badge-warn' : ''}`}>{children}</span>;
}
