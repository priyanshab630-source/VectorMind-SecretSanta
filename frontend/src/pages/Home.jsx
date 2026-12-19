import { Link } from 'react-router-dom';
import AmazonLayout from '../components/common/AmazonLayout.jsx';
import PromoGrid from '../components/home/PromoGrid.jsx';
import SantaBanner from '../components/home/SantaBanner.jsx';
import SeasonRail from '../components/home/SeasonRail.jsx';
import RateOrderCard from '../components/home/RateOrderCard.jsx';
import useAuth from '../hooks/useAuth.js';

export default function Home() {
  const { user } = useAuth();

  return (
    <AmazonLayout>
      <div id="top" />

      <PromoGrid />
      <SantaBanner />
      <SeasonRail />

      <section className="az-card" style={{ background: '#fff', borderRadius: 12, padding: 16, boxShadow: 'var(--shadow-az)' }}>
        <h2 style={{ fontSize: '1.05rem', marginBottom: 6 }}>Secret Santa, sorted</h2>
        <p style={{ fontSize: '0.86rem', color: 'var(--az-muted)', marginBottom: 12 }}>
          Create a group, invite your people, add your preferences — and let the draw stay private.
        </p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link className="btn btn-yellow" to={user ? '/groups/new' : '/register'}>
            {user ? 'Create a group' : 'Start playing'}
          </Link>
          <Link className="btn btn-outline" to="/groups/join">
            Join with a code
          </Link>
        </div>
      </section>

      <RateOrderCard />
    </AmazonLayout>
  );
}
