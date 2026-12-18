
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import DashboardLayout from '../components/layout/DashboardLayout.jsx';
import Loader from '../components/common/Loader.jsx';
import WishlistForm from '../components/group/WishlistForm.jsx';

import { getExchange } from '../services/groupService.js';
import {
  emptyWishlist,
  getMyWishlist,
  saveMyWishlist,
} from '../services/wishlistService.js';

export default function Wishlist() {
  const { groupId } = useParams();

  const [exchangeName, setExchangeName] = useState('');
  const [wishlist, setWishlist] = useState(() => emptyWishlist());

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    setNotice('');

    try {
      const [exchangeResult, savedWishlist] = await Promise.all([
        getExchange(groupId).catch(() => null),
        getMyWishlist(groupId),
      ]);

      setExchangeName(exchangeResult?.name || '');
      setWishlist(savedWishlist || emptyWishlist());
    } catch (err) {
      setError(err?.message || 'Unable to load your wishlist.');
    } finally {
      setLoading(false);
    }
  }, [groupId]);

  useEffect(() => {
    let active = true;

    async function fetchData() {
      setLoading(true);
      setError('');
      setNotice('');

      try {
        const [exchangeResult, savedWishlist] = await Promise.all([
          getExchange(groupId).catch(() => null),
          getMyWishlist(groupId),
        ]);

        if (!active) return;

        setExchangeName(exchangeResult?.name || '');
        setWishlist(savedWishlist || emptyWishlist());
      } catch (err) {
        if (active) {
          setError(err?.message || 'Unable to load your wishlist.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchData();

    return () => {
      active = false;
    };
  }, [groupId]);

  async function handleSave(value) {
    setSaving(true);
    setError('');
    setNotice('');

    try {
      const saved = await saveMyWishlist(groupId, value);

      setWishlist({
        ...value,
        ...(saved || {}),
      });

      setNotice('Your wishlist has been saved successfully.');
    } catch (err) {
      setError(err?.message || 'Unable to save your wishlist.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardLayout
      title="My wishlist"
      subtitle={
        exchangeName
          ? `Gift ideas for ${exchangeName}.`
          : 'Gift ideas and delivery details for this exchange.'
      }
      actions={
        <Link className="btn btn-ghost" to={`/groups/${groupId}`}>
          Back to exchange
        </Link>
      }
    >
      {loading ? (
        <Loader label="Loading your wishlist..." />
      ) : (
        <div className="card">
          {error && !wishlist && (
            <div className="stack">
              <div className="alert alert-error" role="alert">
                {error}
              </div>
              <button type="button" className="btn btn-secondary" onClick={load}>
                Try again
              </button>
            </div>
          )}

          <WishlistForm
            wishlist={wishlist}
            onChange={setWishlist}
            onSave={handleSave}
            saving={saving}
            error={error}
            notice={notice}
          />
        </div>
      )}
    </DashboardLayout>
  );
}
