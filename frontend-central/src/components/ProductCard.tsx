import { useStore } from '../store/useStore';
import type { Product } from '../types';

interface Props {
  product: Product;
  storeId: string;
  showStore?: boolean;
}

const STRAIN_COLORS = {
  indica: 'bg-purple-50 text-purple-700',
  sativa: 'bg-amber-50 text-amber-700',
  hybrid: 'bg-green-50 text-green-700',
};

export default function ProductCard({ product, storeId, showStore = false }: Props) {
  const addToCart = useStore((s) => s.addToCart);
  const isAuthenticated = useStore((s) => s.isAuthenticated);

  function handleAddToCart() {
    if (!isAuthenticated) {
      alert('Please sign in to add items to your cart.');
      return;
    }
    addToCart(product, storeId);
  }

  return (
    <div className="card flex flex-col hover:shadow-md transition-shadow">
      {/* Product Image */}
      <div className="relative">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-40 object-cover"
          />
        ) : (
          <div className="w-full h-40 bg-brand-50 flex items-center justify-center text-5xl">
            🌿
          </div>
        )}

        {/* Category Badge */}
        <span className="absolute top-2 left-2 bg-white/90 text-gray-600 text-xs px-2 py-0.5 rounded-full capitalize font-medium shadow-sm">
          {product.category}
        </span>
      </div>

      <div className="p-3 flex flex-col flex-1">
        <h3 className="font-bold text-gray-900 mb-1 leading-tight">{product.name}</h3>

        {/* Brand */}
        {product.brand && (
          <p className="text-xs text-gray-400 mb-2">{product.brand}</p>
        )}

        {/* THC/CBD + Strain */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {product.thc_percentage !== null && (
            <span className="bg-gray-100 text-gray-700 text-xs px-2 py-0.5 rounded-full">
              THC {product.thc_percentage}%
            </span>
          )}
          {product.cbd_percentage !== null && product.cbd_percentage > 0 && (
            <span className="bg-blue-50 text-blue-700 text-xs px-2 py-0.5 rounded-full">
              CBD {product.cbd_percentage}%
            </span>
          )}
          {product.strain_type && (
            <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${STRAIN_COLORS[product.strain_type] ?? 'bg-gray-50 text-gray-600'}`}>
              {product.strain_type}
            </span>
          )}
        </div>

        {/* Price + Add to Cart */}
        <div className="flex items-center justify-between mt-auto">
          <span className="font-bold text-gray-900 text-lg">
            ${(product.price_cents / 100).toFixed(2)}
          </span>
          <button
            onClick={handleAddToCart}
            className="bg-brand-600 text-white text-sm px-3 py-1.5 rounded-lg font-medium hover:bg-brand-700 transition-colors active:bg-brand-800"
          >
            Add
          </button>
        </div>
      </div>
    </div>
  );
}
