interface Props { storeName: string; }

export default function AgeGate({ storeName }: Props) {
  function confirm() {
    sessionStorage.setItem('age_confirmed', 'true');
    window.location.reload();
  }

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-1">{storeName}</h1>
        <p className="text-gray-400 mb-6">Lompoc, CA Licensed Dispensary</p>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
          <p className="text-amber-800 font-semibold">Age Verification Required</p>
          <p className="text-amber-700 text-sm mt-1">
            You must be <strong>21 or older</strong> to enter.
          </p>
        </div>

        <button onClick={confirm} className="btn-primary w-full text-lg mb-3">
          I am 21 or older — Enter
        </button>
        <a href="https://google.com" className="text-gray-400 text-sm underline">
          I am under 21 — Exit
        </a>

        <p className="text-xs text-gray-400 mt-6">
          For use only by persons 21 years of age or older. Keep out of reach of children.
        </p>
      </div>
    </div>
  );
}
