/** Quiet void base — selective BayerWash components provide dither atmosphere. */
export function DitherField() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 bg-void"
      aria-hidden
    />
  );
}
