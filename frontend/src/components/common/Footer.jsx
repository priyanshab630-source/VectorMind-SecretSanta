const VERSION = import.meta.env.VITE_APP_VERSION || '0.1.0';
const BUILD_STAMP = '2026-12-18';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-info">
          <span className="footer-brand">
            Secret Santa, Sorted
          </span>

          <span className="footer-tagline">
            Organise, match, gift, track.
          </span>

          <span className="footer-privacy">
            Your assignment stays private. You only see your own person.
          </span>
        </div>

        <span className="build-stamp">
          v{VERSION} · build {BUILD_STAMP}
        </span>
      </div>
    </footer>
  );
}
