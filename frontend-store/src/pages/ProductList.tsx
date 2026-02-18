import { useEffect, useState } from 'react';
import { storeConfig } from '../config/store-config';
import axios from 'axios';

interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  thc_percentage: number | null;
  price_cents: number;
  image_url: string | null;
  strain_type: string | null;
}

export default function ProductList() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<string | null>(null);

  useEffect(() => {
    axios.get(`${storeConfig.apiUrl}/api/v1/products`, {
      params: { store_id: storeConfig.storeId, category },
    })
      .then((r) => setProducts(r.data.data ?? []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [category]);

  const categories = ['flower', 'edibles', 'vapes', 'concentrates', 'tinctures', 'accessories'];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Our Products</h1>

      {/* Category Filter */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
        <button
          onClick={() => setCategory(null)}
          className="px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors"
          style={category === null ? { backgroundColor: storeConfig.primaryColor, color: '#fff' } : { backgroundColor: '#f3f4f6', color: '#374151' }}
        >
          All
        </button>
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className="px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap capitalize transition-colors"
            style={category === c ? { backgroundColor: storeConfig.primaryColor, color: '#fff' } : { backgroundColor: '#f3f4f6', color: '#374151' }}
          >
            {c}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin w-8 h-8 border-4 border-t-transparent rounded-full mx-auto" style={{ borderColor: storeConfig.primaryColor, borderTopColor: 'transparent' }} />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {products.map((p) => (
            <div key={p.id} className="card flex flex-col hover:shadow-md transition-shadow">
              <div className="h-40 bg-gray-100 flex items-center justify-center text-5xl">
                {p.image_url ? <img src={p.image_url} alt={p.name} className="h-full w-full object-cover" /> : '🌿'}
              </div>
              <div className="p-3 flex flex-col flex-1">
                <h3 className="font-bold text-gray-900 mb-1">{p.name}</h3>
                <div className="flex gap-1.5 mb-3 flex-wrap">
                  {p.thc_percentage !== null && (
                    <span className="bg-gray-100 text-gray-700 text-xs px-2 py-0.5 rounded-full">THC {p.thc_percentage}%</span>
                  )}
                  {p.strain_type && (
                    <span className="bg-gray-50 text-gray-600 text-xs px-2 py-0.5 rounded-full capitalize">{p.strain_type}</span>
                  )}
                </div>
                <div className="flex items-center justify-between mt-auto">
                  <span className="font-bold text-lg text-gray-900">${(p.price_cents / 100).toFixed(2)}</span>
                  <button
                    className="text-sm px-3 py-1.5 rounded-lg font-medium text-white transition-opacity hover:opacity-90"
                    style={{ backgroundColor: storeConfig.primaryColor }}
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
