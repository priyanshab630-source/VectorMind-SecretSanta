
import { Link } from 'react-router-dom';

import Navbar from '../components/common/Navbar.jsx';
import Footer from '../components/common/Footer.jsx';
import useAuth from '../hooks/useAuth.js';

const FEATURES = [
  {
    icon: '🗂️',
    title: 'Easy organising',
    body: 'Create multiple exchanges, set a budget and dates, choose your gifting mode, and invite everyone with one code.',
  },
  {
    icon: '🎯',
    title: 'Fair assignments',
    body: 'Generate Secret Santa assignments while respecting participant exclusions and preventing self-assignment.',
  },
  {
    icon: '🔒',
    title: 'Private assignments',
    body: 'Participants can view their own assignments. Organiser access to assignment information is restricted.',
  },
  {
    icon: '📦',
    title: 'Gift tracking',
    body: 'Track gift progress from purchase to dispatch and delivery, helping everyone stay updated.',
  },
];

const STEPS = [
  [
    'Create the exchange',
    'Choose a name, budget, currency, gifting mode and dates.',
  ],
  [
    'Invite your friends',
    'Share the invite code or link. Everyone joins using their own account.',
  ],
  [
    'Add wishlists',
    'Share gift ideas, interests, sizes and relevant delivery details.',
  ],
  [
    'Draw the names',
    'The organiser starts the draw and the system generates assignments.',
  ],
  [
    'Gift privately',
    'View your recipient and keep track of your gift.',
  ],
  [
    'Wrap up the exchange',
    'Update delivery status and reveal identities when the exchange is ready.',
  ],
];

export default function Landing() {
  const { user } = useAuth();

  const primaryTo = user ? '/dashboard' : '/register';

  return (
    <div className="app-shell">
      <Navbar />

      <main className="app-main">
        {/* Hero */}
        <section className="hero">
          <span className="badge badge-open">
            Your all-in-one gift exchange platform
          </span>

          <h1>Secret Santa, Sorted.</h1>

          <p className="lede">
            Bring your friends, family or teammates together for a
            memorable gift exchange. Organise groups, generate fair
            assignments, manage wishlists and track gifts — all in one place.
          </p>

          <div className="hero-actions">
            <Link className="btn btn-primary" to={primaryTo}>
              {user ? 'Go to dashboard' : 'Start an exchange'}
            </Link>

            <Link className="btn btn-ghost" to="/groups/join">
              Join with a code
            </Link>
          </div>

          <p className="hero-note">
            No app to install · Multiple exchanges · Simple invitations
          </p>
        </section>

        {/* Features */}
        <section
          className="grid-2"
          aria-label="Platform features"
        >
          {FEATURES.map((feature) => (
            <article
              className="card feature"
              key={feature.title}
            >
              <h3>
                <span aria-hidden="true">
                  {feature.icon}
                </span>{' '}
                {feature.title}
              </h3>

              <p
                className="muted"
                style={{ margin: 0 }}
              >
                {feature.body}
              </p>
            </article>
          ))}
        </section>

        {/* How it works */}
        <section style={{ marginTop: 32 }}>
          <h2>How it works</h2>

          <ol className="steps">
            {STEPS.map(([title, body]) => (
              <li key={title}>
                <strong>{title}</strong>

                <span className="muted small">
                  {body}
                </span>
              </li>
            ))}
          </ol>
        </section>

        {/* Final CTA */}
        <section
          className="card center"
          style={{ marginTop: 32 }}
        >
          <h2>Ready to make gifting memorable?</h2>

          <p className="muted">
            Create your exchange, invite your people and let the surprises begin.
          </p>

          <Link
            className="btn btn-primary"
            to={primaryTo}
          >
            {user
              ? 'Open my dashboard'
              : 'Create your first exchange'}
          </Link>
        </section>
      </main>

      <Footer />
    </div>
  );
}
