
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import DashboardLayout from '../components/layout/DashboardLayout.jsx';
import Loader from '../components/common/Loader.jsx';
import Button from '../components/common/Button.jsx';
import GroupCard from '../components/dashboard/GroupCard';
import { formatDate } from '../utils/format.js';
import ActivityCard from '../components/dashboard/ActivityCard.jsx';

import useAuth from '../hooks/useAuth.js';
import { listExchanges } from '../services/groupService.js';

function buildFeed(exchanges) {
  const feed = [];

  exchanges.forEach((exchange) => {
    // Assignment activity appears only after the draw.
    if (
      exchange.status === 'DRAWN' ||
      exchange.status === 'IN_PROGRESS'
    ) {
      feed.push({
        icon: '🎁',
        title: `Track your gift for ${exchange.name}`,
        meta: 'View your assignment and update gift status.',
        to: `/groups/${exchange.id}/assignment`,
      });
    }

    // Show the exchange date as an upcoming event.
    if (exchange.exchangeDate) {
      const exchangeDate = new Date(exchange.exchangeDate);

      if (!Number.isNaN(exchangeDate.getTime())) {
        feed.push({
          icon: '📅',
          title: `${exchange.name} — exchange day`,
          meta: formatDate(exchange.exchangeDate),
          to: `/groups/${exchange.id}`,
        });
      }
    }
  });

  return feed.slice(0, 6);
}

export default function Dashboard() {
  const { user } = useAuth();

  const [exchanges, setExchanges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadExchanges = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const data = await listExchanges();
      setExchanges(data);
    } catch (err) {
      setError(
        err?.message || 'Unable to load your exchanges. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadExchanges();
  }, [loadExchanges]);

  const feed = useMemo(
    () => buildFeed(exchanges),
    [exchanges]
  );

  const firstName = (user?.name || '').trim().split(/\s+/)[0];

  return (
    <DashboardLayout
      title={firstName ? `Hi ${firstName}` : 'Your exchanges'}
      subtitle="Everything you organise or join lives here."
      actions={
        <>
          <Link className="btn btn-primary" to="/groups/new">
            New exchange
          </Link>

          <Link className="btn btn-ghost" to="/groups/join">
            Join with a code
          </Link>
        </>
      }
    >
      {loading ? (
        <Loader label="Loading your exchanges..." />
      ) : error && exchanges.length === 0 ? (
        <div className="alert alert-error" role="alert">
          <p>{error}</p>

          <Button
            variant="ghost"
            size="sm"
            onClick={loadExchanges}
          >
            Try again
          </Button>
        </div>
      ) : (
        <>
          {error && (
            <div className="alert alert-error" role="alert">
              <p>{error}</p>

              <Button
                variant="ghost"
                size="sm"
                onClick={loadExchanges}
              >
                Refresh
              </Button>
            </div>
          )}

          <div
            className="grid-2"
            style={{ alignItems: 'start' }}
          >
            <section>
              <h2 className="section-title">
                Your exchanges
              </h2>

              {exchanges.length === 0 ? (
                <div className="empty-state">
                  <h3>No exchanges yet</h3>

                  <p>
                    Create one for your friends, family or team,
                    or join an existing exchange using an invite code.
                  </p>

                  <div
                    className="row"
                    style={{ justifyContent: 'center' }}
                  >
                    <Link
                      className="btn btn-primary"
                      to="/groups/new"
                    >
                      Create an exchange
                    </Link>

                    <Link
                      className="btn btn-ghost"
                      to="/groups/join"
                    >
                      Join with a code
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="grid-2">
                  {exchanges.map((exchange) => (
                    <GroupCard
                      key={exchange.id}
                      group={exchange}
                    />
                  ))}
                </div>
              )}
            </section>

            <aside className="card card-tight">
              <h2 className="section-title">
                Up next
              </h2>

              {feed.length === 0 ? (
                <p className="muted small">
                  Nothing to show right now. Activity will
                  appear here as your exchanges progress.
                </p>
              ) : (
                feed.map((item) => (
                  <ActivityCard
                    key={`${item.to}-${item.title}`}
                    icon={item.icon}
                    title={item.title}
                    meta={item.meta}
                    to={item.to}
                  />
                ))
              )}
            </aside>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
