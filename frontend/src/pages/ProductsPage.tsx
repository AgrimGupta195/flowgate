import { useEffect, useState } from 'react';
import { apiClient } from '../api/apiClient';
import { ProductCard } from '../components/ProductCard';
import type { Product } from '../types';

const FALLBACK_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Premium Wireless Headphones',
    price: 29999,
    category: 'Electronics',
    stock: 15,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80',
    description: 'Studio-quality sound with active noise cancellation.',
  },
  {
    id: '2',
    name: 'Minimalist Smartwatch',
    price: 19999,
    category: 'Accessories',
    stock: 8,
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80',
    description: 'Track fitness, notifications, and more.',
  },
  {
    id: '3',
    name: 'Ergonomic Desk Chair',
    price: 45000,
    category: 'Furniture',
    stock: 5,
    image: 'https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?w=500&q=80',
    description: 'All-day comfort for your home office.',
  },
];

export function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient
      .get<Product[]>('/products')
      .then((res) => setProducts(res.data))
      .catch(() => setProducts(FALLBACK_PRODUCTS))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="text-center mt-20 text-xl font-semibold text-gray-600">
        Loading catalog...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">Latest Products</h1>
      <p className="text-gray-500 mb-8">Browse our catalog and add items to your cart.</p>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
