import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';

const controlClass =
  'w-full border border-mist/30 bg-[#090812] px-3 py-2 text-sm text-ink placeholder:text-white/35 outline-none transition-colors focus:border-mist';

export function AdminLabel({
  children,
  htmlFor,
}: {
  children: React.ReactNode;
  htmlFor?: string;
}) {
  return (
    <label htmlFor={htmlFor} className="font-micro mb-1.5 block text-mist">
      {children}
    </label>
  );
}

export function AdminInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${controlClass} ${props.className ?? ''}`} />;
}

export function AdminTextarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`${controlClass} resize-y ${props.className ?? ''}`} />;
}

export function AdminSelect(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`${controlClass} ${props.className ?? ''}`} />;
}

export function AdminCheckbox({
  label,
  className = '',
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-ink">
      <input type="checkbox" {...props} className={`admin-check ${className}`} />
      <span className="text-white/75">{label}</span>
    </label>
  );
}

export function AdminFileInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      type="file"
      {...props}
      className={`w-full border border-mist/30 bg-[#090812] px-3 py-2 text-sm text-ink file:mr-3 file:border file:border-mist/40 file:bg-void file:px-3 file:py-1 file:text-mist ${props.className ?? ''}`}
    />
  );
}
