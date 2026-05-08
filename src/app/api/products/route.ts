import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import type { Product, CreateProductBody } from '@/types';

export async function GET() {
  try {
    const products = await query<Product[]>('SELECT * FROM products ORDER BY created_at DESC');
    return NextResponse.json(products);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: CreateProductBody = await request.json();
    const { name, price, stock } = body;

    if (!name || price === undefined || stock === undefined) {
      return NextResponse.json({ error: 'Name, price, and stock are required' }, { status: 400 });
    }
    if (price < 0 || stock < 0) {
      return NextResponse.json({ error: 'Price and stock must be non-negative' }, { status: 400 });
    }

    const result = await query<{ insertId: number }>(
      'INSERT INTO products (name, price, stock) VALUES (?, ?, ?)',
      [name, price, stock]
    );

    const [product] = await query<Product[]>('SELECT * FROM products WHERE id = ?', [result.insertId]);
    return NextResponse.json(product, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 });
  }
}
