export default function Loader({
  label = 'Loading...',
  fullPage = false,
}) {
  return (
    <div
      className={fullPage ? 'loader loader-full' : 'loader'}
      role="status"
      aria-live="polite"
    >
      <span className="loader-spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
