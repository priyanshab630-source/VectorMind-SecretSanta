import { Link } from 'react-router-dom';

export default function SantaBanner() {
  return (
    <section className="santa-banner">
      <div className="logo">
        Secret
        <br />
        Santa
      </div>

      <div style={{ minWidth: 0 }}>
        <h3>Let&apos;s play Secret Santa</h3>
        <p>Get ready for the Christmas cheer!</p>
      </div>

      <span className="spacer" />

      <Link className="btn btn-yellow btn-sm" to="/groups" style={{ flex: '0 0 auto' }}>
        Play
      </Link>
    </section>
  );
}
