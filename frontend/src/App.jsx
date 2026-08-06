import './style.css';
import { useEffect, useState } from 'react';
import axios from 'axios';
import LoginForm from './LoginForm';
import UserDashboard from './UserDashboard';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5050';

function App() {
  const [user, setUser] = useState(null);
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');

    axios
      .get(`${API_BASE_URL}/api/health`)
      .then((res) => setHealth(res.data))
      .catch(() => setHealth({ status: 'offline' }));

    if (!token) {
      setLoading(false);
      return;
    }

    axios
      .get(`${API_BASE_URL}/api/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => {
        setUser(res.data.user);
      })
      .catch(() => {
        localStorage.removeItem('token');
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="app-container"><div className="hero-card">Loading your workspace...</div></div>;
  }

  return (
    <div className="app-container">
      {user ? (
        <UserDashboard user={user} onLogout={() => setUser(null)} />
      ) : (
        <>
          <section className="hero-card">
            <div className="hero-copy">
              <p className="eyebrow">MvcLead2Sale • Fresh start</p>
              <h1>Turn every lead into a confident next step.</h1>
              <p className="hero-text">
                Launch your sales workflow with a modern landing experience, a ready API, and MongoDB Atlas wiring.
              </p>
              <div className="hero-actions">
                <a className="primary-link" href="#login">Continue to sign in</a>
                <span className="status-pill">API: {health?.status || 'checking'}</span>
              </div>
            </div>

            <div className="hero-panel">
              <h2>System status</h2>
              <ul>
                <li><strong>Backend:</strong> {health?.status === 'ok' ? 'Online' : 'Starting'}</li>
                <li><strong>MongoDB:</strong> {health?.mongodb?.state || 'checking'}</li>
                <li><strong>React:</strong> Vite landing page ready</li>
              </ul>
            </div>
          </section>

          <div id="login" className="form-card">
            <LoginForm onLogin={(userData) => setUser(userData)} />
          </div>
        </>
      )}
    </div>
  );
}

export default App;
