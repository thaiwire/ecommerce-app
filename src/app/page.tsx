'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Stats {
  customers: number;
  products: number;
  orders: number;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats>({ customers: 0, products: 0, orders: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadStats() {
      try {
        const [c, p, o] = await Promise.all([
          fetch('/api/customers').then(r => r.json()),
          fetch('/api/products').then(r => r.json()),
          fetch('/api/orders').then(r => r.json()),
        ]);
        setStats({
          customers: Array.isArray(c) ? c.length : 0,
          products: Array.isArray(p) ? p.length : 0,
          orders: Array.isArray(o) ? o.length : 0,
        });
      } catch {
        setError('Failed to load stats');
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  const cards = [
    { label: 'Customers', value: stats.customers, href: '/customers', color: 'bg-blue-500' },
    { label: 'Products', value: stats.products, href: '/products', color: 'bg-green-500' },
    { label: 'Orders', value: stats.orders, href: '/orders', color: 'bg-purple-500' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>
      {error && (
        <div className="mb-4 p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>
      )}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-32 bg-gray-200 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {cards.map(({ label, value, href, color }) => (
            <Link
              key={label}
              href={href}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className={`inline-flex items-center justify-center w-12 h-12 rounded-lg ${color} mb-4`}>
                <span className="text-white text-xl font-bold">{value}</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">{value}</p>
              <p className="text-sm text-gray-500 mt-1">{label}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
