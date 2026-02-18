import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function DriverLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080';
      const res = await axios.post(
        `${apiUrl}/oauth/token`,
        new URLSearchParams({
          grant_type: 'password',
          client_id: import.meta.env.VITE_DRUPAL_CLIENT_ID ?? '',
          client_secret: import.meta.env.VITE_DRUPAL_CLIENT_SECRET ?? '',
          username: email,
          password,
        }),
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } },
      );
      localStorage.setItem('driver_token', res.data.access_token);
      navigate('/deliveries');
    } catch {
      setError('Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-brand-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-8">
        <div className="text-center mb-8">
          <span className="text-5xl">🚗</span>
          <h1 className="text-2xl font-bold text-gray-900 mt-3">Driver App</h1>
          <p className="text-gray-400 text-sm">BudHound Delivery</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-4">
          <input
            type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
            placeholder="Email"
            className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
          <input
            type="password" value={password} onChange={(e) => setPassword(e.target.value)} required
            placeholder="Password"
            className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
