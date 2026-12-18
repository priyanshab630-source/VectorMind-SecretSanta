
import { Link } from 'react-router-dom';

/**
 * Shared button component.
 *
 * variant: primary | secondary | ghost | danger
 * size: sm | md | lg
 *
 * Use `to` for navigation.
 * Use `loading` for async actions.
 */
export default function Button({
  children,
  variant = 'primary',
  size,
  to,
  loading = false,
  disabled = false,
  className = '',
  type = 'button',
  ...rest
}) {
  const classes = [
    'btn',
    `btn-${variant}`,
    size ? `btn-${size}` : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  // Navigation button
  if (to) {
    return (
      <Link
        to={to}
        className={classes}
        aria-disabled={disabled || loading}
        onClick={(event) => {
          if (disabled || loading) {
            event.preventDefault();
          }
        }}
        {...rest}
      >
        {children}
      </Link>
    );
  }

  // Regular action button
  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading}
      {...rest}
    >
      {loading && (
        <span className="btn-spinner" aria-hidden="true" />
      )}
      <span>{children}</span>
    </button>
  );
}
