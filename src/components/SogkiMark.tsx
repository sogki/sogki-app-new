type SogkiMarkProps = {
  size?: number;
  className?: string;
  title?: string;
};

/** Crop-mark S. Top stroke drops on the left, bottom stroke rises on the right. */
export function SogkiMark({ size = 32, className, title }: SogkiMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      className={className}
      role={title ? 'img' : 'presentation'}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <rect width="32" height="32" fill="#07060c" />
      <path fill="#f4f0ff" d="M7 6h18v5H14v7H7V6z" />
      <path fill="#f4f0ff" d="M18 14h7v12H8v-5h10V14z" />
      <rect x="12" y="12" width="8" height="8" fill="#7c3aed" />
    </svg>
  );
}
