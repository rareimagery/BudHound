import { useStore } from '../store/useStore';

export default function Account() {
  const { user, logout } = useStore();

  if (!user) return null;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Account</h1>

      {/* Profile */}
      <div className="card p-6 mb-6">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-14 h-14 bg-brand-100 rounded-full flex items-center justify-center text-2xl font-bold text-brand-700">
            {user.first_name[0]}{user.last_name[0]}
          </div>
          <div>
            <p className="font-semibold text-gray-900 text-lg">{user.first_name} {user.last_name}</p>
            <p className="text-gray-500">{user.email}</p>
          </div>
        </div>

        {/* ID Verification Status */}
        <div className={`rounded-xl p-3 text-sm font-medium ${
          user.id_verification_status === 'approved'
            ? 'bg-green-50 text-green-700'
            : user.id_verification_status === 'submitted'
            ? 'bg-amber-50 text-amber-700'
            : user.id_verification_status === 'rejected'
            ? 'bg-red-50 text-red-700'
            : 'bg-gray-50 text-gray-600'
        }`}>
          {user.id_verification_status === 'approved' && '✓ ID Verified'}
          {user.id_verification_status === 'submitted' && '⏳ ID Under Review'}
          {user.id_verification_status === 'rejected' && '✗ ID Rejected — Please resubmit'}
          {user.id_verification_status === 'pending' && '⚠ ID Verification Required to Order'}
        </div>
      </div>

      {/* Actions */}
      <div className="card divide-y divide-gray-50">
        <a href="/orders" className="flex items-center gap-3 p-4 hover:bg-gray-50 transition-colors">
          <span className="text-xl">📦</span>
          <span className="font-medium text-gray-700">Order History</span>
          <span className="ml-auto text-gray-400">›</span>
        </a>
        <a href="/account/addresses" className="flex items-center gap-3 p-4 hover:bg-gray-50 transition-colors">
          <span className="text-xl">📍</span>
          <span className="font-medium text-gray-700">Saved Addresses</span>
          <span className="ml-auto text-gray-400">›</span>
        </a>
        <a href="/account/id-verification" className="flex items-center gap-3 p-4 hover:bg-gray-50 transition-colors">
          <span className="text-xl">🪪</span>
          <span className="font-medium text-gray-700">ID Verification</span>
          <span className="ml-auto text-gray-400">›</span>
        </a>
      </div>

      <button
        onClick={logout}
        className="mt-6 w-full btn-secondary text-red-600 border-red-200 hover:bg-red-50"
      >
        Sign Out
      </button>

      <p className="text-xs text-gray-400 text-center mt-6">
        For use only by persons 21 years of age or older.
        Keep cannabis out of reach of children.
      </p>
    </div>
  );
}
