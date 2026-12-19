export default function Loader({ label = 'Loading…', full = false, dark = false }) {
  const classes = ['loader', full ? 'full' : '', dark ? 'dark' : ''].filter(Boolean).join(' ');
  return (
    <div className={classes} role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
