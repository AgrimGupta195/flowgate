import { ShoppingBag } from 'lucide-react';
import type { Product } from '../types';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { isAuthenticated } from '../utils/auth';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const { showToast } = useToast();

  const handleAddToCart = () => {
    if (!isAuthenticated()) {
      showToast('Please log in to add items to your cart', 'error');
      return;
    }

    if (product.stock <= 0) {
      showToast('This product is out of stock', 'error');
      return;
    }

    addItem(product);
    showToast(`${product.name} added to cart`);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden transition-transform hover:scale-[1.02] flex flex-col">
      <img
        src={product.image || 'https://via.placeholder.com/500?text=No+Image'}
        alt={product.name}
        className="w-full h-64 object-cover"
      />
      <div className="p-6 flex flex-col flex-1">
        <span className="text-sm text-indigo-500 font-semibold uppercase tracking-wider">
          {product.category}
        </span>
        <h2 className="text-xl font-bold text-gray-900 mt-2 mb-2">{product.name}</h2>
        {product.description && (
          <p className="text-gray-500 text-sm mb-4 line-clamp-2">{product.description}</p>
        )}
        <div className="flex justify-between items-center mt-auto">
          <span className="text-2xl font-bold text-gray-900">
            ${(product.price / 100).toFixed(2)}
          </span>
          <span className={`text-sm ${product.stock > 0 ? 'text-gray-500' : 'text-red-500'}`}>
            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
          </span>
        </div>
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={product.stock <= 0}
          className="w-full mt-6 bg-indigo-600 text-white font-bold py-3 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <ShoppingBag className="w-5 h-5" />
          Add to Cart
        </button>
      </div>
    </div>
  );
}
