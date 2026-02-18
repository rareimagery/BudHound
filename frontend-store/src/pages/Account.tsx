export default function Account() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Account</h1>
      <div className="card p-6 text-center text-gray-500">
        <p className="text-4xl mb-3">👤</p>
        <p>Sign in to view your orders, saved addresses, and ID verification status.</p>
        <button className="btn-primary mt-4">Sign In</button>
      </div>
    </div>
  );
}
