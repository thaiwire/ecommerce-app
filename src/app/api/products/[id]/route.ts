import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import type { Product } from '@/types';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const [product] = await query<Product[]>('SELECT * FROM products WHERE id = ?', [id]);
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }
    return NextResponse.json(product);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch product' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body: Partial<{ name: string; price: number; stock: number }> = await request.json();
    const { name, price, stock } = body;

    if (name === undefined && price === undefined && stock === undefined) {
      return NextResponse.json({ error: 'At least one field is required' }, { status: 400 });
    }
    if (price !== undefined && price < 0) {
      return NextResponse.json({ error: 'Price must be non-negative' }, { status: 400 });
    }
    if (stock !== undefined && stock < 0) {
      return NextResponse.json({ error: 'Stock must be non-negative' }, { status: 400 });
    }

    const [existing] = await query<Product[]>('SELECT id FROM products WHERE id = ?', [id]);
    if (!existing) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    await query(
      'UPDATE products SET name = COALESCE(?, name), price = COALESCE(?, price), stock = COALESCE(?, stock) WHERE id = ?',
      [name ?? null, price ?? null, stock ?? null, id]
    );

    const [updated] = await query<Product[]>('SELECT * FROM products WHERE id = ?', [id]);
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: 'Failed to update product' }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const [product] = await query<Product[]>('SELECT id FROM products WHERE id = ?', [id]);
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }
    await query('DELETE FROM products WHERE id = ?', [id]);
    return NextResponse.json({ message: 'Product deleted' });
  } catch {
    return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 });
  }
}
