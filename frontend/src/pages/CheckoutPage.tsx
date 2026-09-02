import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { apiClient } from '../api/apiClient';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { isAuthenticated } from '../utils/auth';

export function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { showToast } = useToast();

  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto p-8 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Your cart is empty</h1>
        <Link to="/" className="text-indigo-600 font-medium hover:underline">
          Continue shopping
        </Link>
      </div>
    );
  }

  const handlePlaceOrder = async () => {
    const userId = localStorage.getItem('userId');
    if (!userId) {
      showToast('Session expired. Please log in again.', 'error');
      navigate('/login');
      return;
    }

    setLoading(true);

    try {
      await apiClient.post('/orders', {
        userId,
        items: items.map(({ product, quantity }) => ({
          productId: product.id,
          quantity,
          price: product.price,
        })),
      });
      clearCart();
      showToast('Order placed successfully! Check your email for confirmation.');
      navigate('/');
    } catch {
      showToast('Failed to place order. Is the backend running?', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Checkout</h1>

      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <ul className="divide-y">
          {items.map(({ product, quantity }) => (
            <li key={product.id} className="flex items-center gap-4 p-6">
              <img
                src={product.image || 'https://via.placeholder.com/80'}
                alt={product.name}
                className="w-16 h-16 object-cover rounded-lg"
              />
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">{product.name}</h3>
                <p className="text-sm text-gray-500">Qty: {quantity}</p>
              </div>
              <span className="font-bold text-gray-900">
                ${((product.price * quantity) / 100).toFixed(2)}
              </span>
            </li>
          ))}
        </ul>

        <div className="p-6 bg-gray-50 border-t">
          <div className="flex justify-between items-center mb-6">
            <span className="text-lg text-gray-600">Total</span>
            <span className="text-3xl font-bold text-gray-900">
              ${(totalPrice / 100).toFixed(2)}
            </span>
          </div>
          <button
            type="button"
            onClick={handlePlaceOrder}
            disabled={loading}
            className="w-full bg-indigo-600 text-white font-bold py-4 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
          >
            {loading ? 'Placing order...' : 'Place Order'}
          </button>
        </div>
      </div>
    </div>
  );
}
