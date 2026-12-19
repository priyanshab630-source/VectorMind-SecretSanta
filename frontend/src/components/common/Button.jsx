/**
 * variant: yellow (Amazon primary) | orange | outline | santa (Christmas red)
 *          | cream-outline (Christmas secondary)
 */
export default function Button({
  children,
  variant = 'yellow',
  size,
  loading = false,
  className = '',
  disabled = false,
  type = 'button',
  block = false,
  ...rest
}) {
  const variantClass = {
    yellow: 'btn-yellow',
    orange: 'btn-orange',
    outline: 'btn-outline',
    santa: 'btn-santa',
    'cream-outline': 'btn-cream-outline',
  }[variant] || 'btn-yellow';

  const isSanta = variant === 'santa' || variant === 'cream-outline';
  const classes = [
    isSanta ? '' : 'btn',
    variantClass,
    size === 'sm' ? 'btn-sm' : '',
    block ? 'btn-block' : '',
    className,
  ].filter(Boolean).join(' ');

  return (
    <button type={type} className={classes} disabled={disabled || loading} {...rest}>
      {loading ? <span className="spinner" aria-hidden="true" /> : null}
      <span>{children}</span>
    </button>
  );
}
