import { Link } from 'react-router-dom';
import { storeConfig } from '../config/store-config';

export default function Home() {
  return (
    <div>
      {/* Hero */}
      <div
        className="py-20 px-4 text-white text-center"
        style={{ backgroundColor: storeConfig.primaryColor }}
      >
        <h1 className="text-4xl font-bold mb-3">{storeConfig.storeName}</h1>
        <p className="text-lg opacity-90 mb-8">
          Premium cannabis — delivered to your door in Lompoc, CA
        </p>
        <Link to="/products" className="bg-white font-bold px-8 py-3 rounded-xl text-lg inline-block transition-opacity hover:opacity-90" style={{ color: storeConfig.primaryColor }}>
          Shop Now
        </Link>
      </div>

      {/* Features */}
      <div className="max-w-4xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { icon: '🚗', title: 'Fast Delivery', desc: 'Same-day delivery to Lompoc and surrounding areas' },
          { icon: '✅', title: 'Lab Tested', desc: 'All products third-party tested for purity and potency' },
          { icon: '🔒', title: 'Secure & Discreet', desc: 'Plain packaging and secure payment options' },
        ].map((f) => (
          <div key={f.title} className="card p-6 text-center">
            <div className="text-4xl mb-3">{f.icon}</div>
            <h3 className="font-bold text-gray-900 mb-1">{f.title}</h3>
            <p className="text-gray-500 text-sm">{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
