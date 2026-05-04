import { useState } from 'react';
import LoginForm from './components/auth/LoginForm';
import RegisterForm from './components/auth/RegisterForm';
import ResetPasswordForm from './components/auth/ResetPasswordForm';
import { tokenStorage } from './services/authService';
import './App.css';

type Page = 'login' | 'register' | 'reset' | 'dashboard';

export default function App() {
  const [page, setPage] = useState<Page>(() => {
    // If there's a reset token in URL, go to reset page
    const params = new URLSearchParams(window.location.search);
    if (params.get('token')) return 'reset';
    // If already logged in, go to dashboard
    if (tokenStorage.get()) return 'dashboard';
    return 'login';
  });

  const handleAuthSuccess = () => setPage('dashboard');

  const handleLogout = () => {
    tokenStorage.remove();
    setPage('login');
  };

  if (page === 'dashboard') {
    return (
      <div className="page">
        <div className="dashboard">
          <div className="dashIcon">🎉</div>
          <h1>You're logged in!</h1>
          <p>Authentication is working correctly.</p>
          <button className="logoutBtn" onClick={handleLogout}>Sign Out</button>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      {page === 'login' && (
        <LoginForm onSuccess={handleAuthSuccess} onNavigate={setPage} />
      )}
      {page === 'register' && (
        <RegisterForm onSuccess={handleAuthSuccess} onNavigate={setPage} />
      )}
      {page === 'reset' && (
        <ResetPasswordForm onNavigate={setPage} />
      )}
    </div>
  );
}
