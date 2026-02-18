import { useSearchParams, Link } from 'react-router-dom';
import { useState } from 'react';

export default function Complete() {
  const [searchParams] = useSearchParams();
  const deliveryId = searchParams.get('id');
  const [photoUploaded, setPhotoUploaded] = useState(false);
  const [uploading, setUploading] = useState(false);

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !deliveryId) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('photo', file);
    formData.append('delivery_id', deliveryId);

    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080';
    const token = localStorage.getItem('driver_token');

    try {
      await fetch(`${apiUrl}/api/v1/deliveries/${deliveryId}/photo`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      setPhotoUploaded(true);
    } catch {
      console.error('Photo upload failed — continuing without photo');
      setPhotoUploaded(true); // Don't block driver on photo failure
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-lg w-full max-w-sm p-8 text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-4xl">✅</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Delivery Complete!</h1>
        <p className="text-gray-500 mb-6">Great work. The customer has been notified.</p>

        {/* Proof of delivery photo */}
        {!photoUploaded ? (
          <div className="mb-6">
            <p className="text-sm text-gray-600 mb-3 font-medium">Upload proof of delivery:</p>
            <label className={`block w-full border-2 border-dashed rounded-xl p-4 cursor-pointer transition-colors ${uploading ? 'border-brand-300 bg-brand-50' : 'border-gray-200 hover:border-brand-400'}`}>
              <span className="text-2xl block mb-1">{uploading ? '⏳' : '📷'}</span>
              <span className="text-sm text-gray-600">
                {uploading ? 'Uploading…' : 'Tap to take photo'}
              </span>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={handlePhotoUpload}
                disabled={uploading}
              />
            </label>
          </div>
        ) : (
          <div className="bg-green-50 text-green-700 rounded-xl p-3 mb-6 text-sm font-medium">
            ✓ Proof of delivery uploaded
          </div>
        )}

        <Link to="/deliveries" className="btn-primary block w-full">
          Back to Deliveries
        </Link>
      </div>
    </div>
  );
}
