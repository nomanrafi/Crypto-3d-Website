// Pill buttons: primary (accent + glow + shine + optional magnetic), secondary (white), ghost (glass).
import { useRef } from 'react';
import { reducedMotion } from '../../store';

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost';
  magnetic?: boolean;
  size?: 'sm' | 'md';
};

export function Button({ variant = 'primary', magnetic, size = 'md', className = '', children, ...rest }: Props) {
  const ref = useRef<HTMLButtonElement>(null);
  const onMove = (e: React.MouseEvent) => {
    if (!magnetic || reducedMotion || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const x = e.clientX - (r.left + r.width / 2);
    const y = e.clientY - (r.top + r.height / 2);
    ref.current.style.transform = `translate(${x * 0.18}px, ${y * 0.25 - 2}px)`;
  };
  const onLeave = () => {
    if (ref.current) ref.current.style.transform = '';
  };
  return (
    <button
      ref={ref}
      className={`btn btn--${variant} btn--${size} ${className}`}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      {...rest}
    >
      <span className="btn__label">{children}</span>
    </button>
  );
}
