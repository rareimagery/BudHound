import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { searchProducts } from '../services/api';
import type { Product } from '../types';
import ProductCard from '../components/ProductCard';

export default function CrossStoreSearch() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [input, setInput] = useState(query);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query) return;
    setLoading(true);
    searchProducts(query)
      .then(setProducts)
      .finally(() => setLoading(false));
  }, [query]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (input.trim()) setSearchParams({ q: input.trim() });
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Search All Dispensaries</h1>

      <form onSubmit={handleSearch} className="flex gap-2 mb-8">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Search products across all stores…"
          className="flex-1 border border-gray-300 rounded-xl px-5 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-brand-400"
        />
        <button type="submit" className="btn-primary">Search</button>
      </form>

      {loading && (
        <div className="text-center py-12">
          <div className="animate-spin w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full mx-auto" />
        </div>
      )}

      {!loading && query && products.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-4">🔍</p>
          <p>No products found for "{query}"</p>
        </div>
      )}

      {!loading && products.length > 0 && (
        <>
          <p className="text-gray-500 mb-4">{products.length} results for "{query}"</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} storeId="" showStore />
            ))}
          </div>
        </>
      )}

      {!query && (
        <div className="text-center py-16 text-gray-300">
          <p className="text-5xl mb-4">🌿</p>
          <p className="text-xl">Search for cannabis products across all Lompoc dispensaries</p>
        </div>
      )}
    </div>
  );
}
