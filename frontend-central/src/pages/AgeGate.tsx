import { useStore } from '../store/useStore';

export default function AgeGate() {
  const setAgeConfirmed = useStore((s) => s.setAgeConfirmed);

  return (
    <div className="min-h-screen bg-brand-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 text-center">
        {/* Logo */}
        <div className="mb-6">
          <div className="w-20 h-20 bg-brand-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-4xl">🐾</span>
          </div>
          <h1 className="text-3xl font-bold text-brand-900">BudHound</h1>
          <p className="text-gray-500 mt-1">Lompoc's Cannabis Marketplace</p>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
          <p className="text-amber-800 font-semibold text-lg">Age Verification Required</p>
          <p className="text-amber-700 text-sm mt-2">
            You must be <strong>21 years or older</strong> to enter this site.
            By clicking below, you confirm you are of legal age to purchase cannabis
            in California.
          </p>
        </div>

        <button
          onClick={setAgeConfirmed}
          className="btn-primary w-full text-lg mb-3"
        >
          I am 21 or older — Enter
        </button>

        <a
          href="https://google.com"
          className="text-gray-400 text-sm hover:text-gray-600 underline"
        >
          I am under 21 — Exit
        </a>

        <p className="text-xs text-gray-400 mt-6">
          Cannabis products are for use only by persons 21 years of age and older.
          Keep out of reach of children. For use only in California.
        </p>
      </div>
    </div>
  );
}
