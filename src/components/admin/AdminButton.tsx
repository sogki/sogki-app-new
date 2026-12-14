import { forwardRef, type ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';

const variantClass: Record<Variant, string> = {
  primary: 'border-mist bg-[#7c3aed] text-ink hover:bg-[#6d28d9] disabled:opacity-50',
  secondary: 'border-mist/40 bg-void text-ink hover:border-mist disabled:opacity-50',
  danger: 'border-rose-400/40 bg-void text-rose-200 hover:border-rose-300 disabled:opacity-50',
  ghost: 'border-transparent bg-transparent text-white/60 hover:border-mist/30 hover:text-ink disabled:opacity-50',
};

type AdminButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: 'sm' | 'md';
};

const AdminButton = forwardRef<HTMLButtonElement, AdminButtonProps>(function AdminButton(
  { variant = 'secondary', size = 'md', className = '', type = 'button', children, ...props },
  ref
) {
  const sizeClass = size === 'sm' ? 'px-2.5 py-1.5 text-xs gap-1.5' : 'px-3.5 py-2 text-sm gap-2';
  return (
    <button
      ref={ref}
      type={type}
      className={`inline-flex items-center justify-center border font-medium transition-colors ${sizeClass} ${variantClass[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
});

export default AdminButton;
