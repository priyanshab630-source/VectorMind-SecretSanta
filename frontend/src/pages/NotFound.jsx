import { Link } from 'react-router-dom';
import AmazonLayout from '../components/common/AmazonLayout.jsx';

export default function NotFound() {
  return (
    <AmazonLayout>
      <div className="empty" style={{ marginTop: 20 }}>
        <h1 style={{ fontSize: '1.5rem' }}>Page not found</h1>
        <p>The link may be old, or the group may have been deleted.</p>
        <Link className="btn btn-yellow" to="/">Back to home</Link>
      </div>
    </AmazonLayout>
  );
}
