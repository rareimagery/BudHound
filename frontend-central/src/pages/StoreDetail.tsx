import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getStore, getStoreProducts } from '../services/api';
import type { Store, Product } from '../types';
import ProductCard from '../components/ProductCard';

const CATEGORIES = ['flower', 'edibles', 'vapes', 'concentrates', 'tinctures', 'topicals', 'accessories'];

export default function StoreDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [store, setStore] = useState<Store | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    getStore(slug)
      .then((s) => {
        setStore(s);
        return getStoreProducts(slug);
      })
      .then(setProducts)
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (!slug) return;
    if (activeCategory) {
      getStoreProducts(slug, activeCategory).then(setProducts);
    } else {
      getStoreProducts(slug).then(setProducts);
    }
  }, [slug, activeCategory]);

  const filtered = products;

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 text-center">
        <div className="animate-spin w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full mx-auto" />
      </div>
    );
  }

  if (!store) return <div className="p-8 text-red-500">Store not found.</div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Store Header */}
      <div
        className="rounded-2xl p-8 mb-8 text-white"
        style={{ backgroundColor: store.primary_color }}
      >
        <div className="flex items-center gap-4">
          {store.logo_url && (
            <img src={store.logo_url} alt={store.name} className="w-16 h-16 rounded-full bg-white object-cover" />
          )}
          <div>
            <h1 className="text-3xl font-bold">{store.name}</h1>
            <p className="opacity-90">{store.address_line1}, {store.city}</p>
            <p className="text-sm opacity-75 mt-1">
              Delivery: ${(store.delivery_fee_cents / 100).toFixed(2)} • Min order: ${(store.minimum_order_cents / 100).toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
        <button
          onClick={() => setActiveCategory(null)}
          className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
            activeCategory === null
              ? 'bg-brand-600 text-white'
              : 'bg-white text-gray-600 border border-gray-200 hover:border-brand-400'
          }`}
        >
          All
        </button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap capitalize transition-colors ${
              activeCategory === cat
                ? 'bg-brand-600 text-white'
                : 'bg-white text-gray-600 border border-gray-200 hover:border-brand-400'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-5xl mb-4">🌿</p>
          <p>No products available in this category.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} storeId={store.id} />
          ))}
        </div>
      )}
    </div>
  );
}
