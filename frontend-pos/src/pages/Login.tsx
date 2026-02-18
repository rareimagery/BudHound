import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePOSStore } from '../store/usePOSStore';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

interface OAuthTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token?: string;
}

interface POSUserProfile {
  id: string;
  first_name: string;
  last_name: string;
  store_id: string;
  pos_role: string;
}

async function fetchPOSUser(token: string): Promise<POSUserProfile> {
  const res = await axios.get(`${API_URL}/api/v1/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
  });

  const user = res.data?.data;
  if (!user) throw new Error('User not found');

  return {
    id: user.id ?? user.drupal_uid?.toString() ?? '',
    first_name: user.first_name ?? '',
    last_name: user.last_name ?? '',
    store_id: user.store_id ?? '',
    pos_role: user.pos_role ?? '',
  };
}

export default function POSLogin() {
  const navigate = useNavigate();
  const setEmployee = usePOSStore((s) => s.setEmployee);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const tokenRes = await axios.post<OAuthTokenResponse>(
        `${API_URL}/oauth/token`,
        new URLSearchParams({
          grant_type: 'password',
          client_id: import.meta.env.VITE_DRUPAL_CLIENT_ID ?? '',
          client_secret: import.meta.env.VITE_DRUPAL_CLIENT_SECRET ?? '',
          username: email,
          password,
        }),
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } },
      );

      const { access_token } = tokenRes.data;
      const user = await fetchPOSUser(access_token);

      if (!['budtender', 'admin'].includes(user.pos_role)) {
        setError('You do not have POS access. Contact your manager.');
        return;
      }

      setEmployee(user.id, `${user.first_name} ${user.last_name}`, user.store_id, access_token);
      navigate('/active-sale');
    } catch {
      setError('Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-8">
        <div className="text-center mb-8">
          <span className="text-5xl">🐾</span>
          <h1 className="text-2xl font-bold text-gray-900 mt-2">BudHound POS</h1>
          <p className="text-gray-400 text-sm">Employee Login</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-400"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-400"
            />
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
