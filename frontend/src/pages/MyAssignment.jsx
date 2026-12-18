
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import DashboardLayout from '../components/layout/DashboardLayout.jsx';
import Loader from '../components/common/Loader.jsx';
import AssignmentReveal from '../components/group/AssignmentReveal.jsx';

import { getExchange } from '../services/groupService.js';

export default function MyAssignment() {
  const { groupId } = useParams();

  const [exchangeName, setExchangeName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadExchange = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const exchange = await getExchange(groupId);
      setExchangeName(exchange.name || '');
    } catch (err) {
      setError(
        err?.message || 'Unable to load exchange details.'
      );
    } finally {
      setLoading(false);
    }
  }, [groupId]);

  useEffect(() => {
    loadExchange();
  }, [loadExchange]);

  return (
    <DashboardLayout
      title="My assignment"
      subtitle={
        exchangeName
          ? `Your Secret Santa assignment for ${exchangeName}.`
          : 'Your private Secret Santa assignment.'
      }
      actions={
        <Link
          className="btn btn-ghost"
          to={`/groups/${groupId}`}
        >
          Back to exchange
        </Link>
      }
    >
      <div className="stack">
        {loading ? (
          <Loader label="Loading exchange details..." />
        ) : (
          <>
            {error && (
              <div className="alert alert-error" role="alert">
                {error}
              </div>
            )}

            <AssignmentReveal
              exchangeId={groupId}
              exchangeName={exchangeName}
            />
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
