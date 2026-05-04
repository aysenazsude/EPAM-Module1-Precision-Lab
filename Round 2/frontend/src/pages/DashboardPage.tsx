import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <main className="dashboard-page">
      <div className="dashboard-card">
        <div className="dashboard-header">
          <span className="dashboard-icon" aria-hidden="true">✅</span>
          <h1 className="dashboard-title">You're signed in!</h1>
        </div>

        <div className="dashboard-info">
          <p className="dashboard-greeting">
            Welcome, <strong>{user?.email}</strong>
          </p>
          <p className="dashboard-detail">
            <span className="badge">Authenticated</span> Your JWT token is stored and validated.
          </p>
        </div>

        <div className="dashboard-features">
          <h2 className="section-title">What's working</h2>
          <ul className="feature-list">
            <li>✅ Email-based registration &amp; login</li>
            <li>✅ Passwords hashed with bcrypt (cost factor 12)</li>
            <li>✅ JWT tokens returned &amp; validated per request</li>
            <li>✅ Password reset via email link</li>
            <li>✅ Protected routes — redirect if unauthenticated</li>
            <li>✅ All HTML forms use <code>method="post"</code></li>
          </ul>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleLogout}
        >
          Sign out
        </button>
      </div>
    </main>
  );
}
