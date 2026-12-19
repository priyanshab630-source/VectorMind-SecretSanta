import AmazonHeader from './AmazonHeader.jsx';
import BottomNav from './BottomNav.jsx';

const VERSION = import.meta.env.VITE_APP_VERSION || '0.1.0';
const BUILD = '2026-12-19';

const FOOTER_LINKS = [
  { title: 'Get to know us', items: ['About Amazon Santa', 'How the draw works', 'Privacy promise'] },
  { title: 'Play with us', items: ['Create a group', 'Join with a code', 'Gift ideas'] },
  { title: 'Let us help you', items: ['Your account', 'Your addresses', 'Gift tracking'] },
];

/** Desktop web shell: header, wide content column, Amazon-style footer. */
export default function AmazonLayout({ children, headerLocation, showNav = true }) {
  return (
    <div className="az-app">
      <AmazonHeader location={headerLocation} />
      <main className="az-main">{children}</main>

      <footer className="az-footer">
        <button
          type="button"
          className="az-backtop"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          Back to top
        </button>

        <div className="az-footer-cols">
          {FOOTER_LINKS.map((column) => (
            <div key={column.title}>
              <h4>{column.title}</h4>
              <ul>
                {column.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="az-footer-inner">
          <span>Amazon Santa — play Secret Santa with your people.</span>
          <span className="build-stamp">v{VERSION} · build {BUILD}</span>
        </div>
      </footer>

      {showNav ? <BottomNav /> : null}
    </div>
  );
}
