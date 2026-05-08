import { NextRequest, NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';
import type { RowDataPacket, ResultSetHeader, PoolConnection } from 'mysql2/promise';
import type { Order, Product, CreateOrderBody } from '@/types';

export async function GET() {
  let conn: PoolConnection | null = null;
  try {
    conn = await getConnection();
    const [orders] = await conn.execute<(Order & RowDataPacket)[]>(
      `SELECT o.*, c.name AS customer_name
       FROM orders o
       JOIN customers c ON o.customer_id = c.id
       ORDER BY o.created_at DESC`
    );
    return NextResponse.json(orders);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
  } finally {
    conn?.release();
  }
}

export async function POST(request: NextRequest) {
  let conn: PoolConnection | null = null;
  try {
    const body: CreateOrderBody = await request.json();
    const { customer_id, items } = body;

    if (!customer_id || !items || items.length === 0) {
      return NextResponse.json({ error: 'customer_id and items are required' }, { status: 400 });
    }

    conn = await getConnection();
    await conn.beginTransaction();

    let total = 0;
    const enrichedItems: Array<{ product_id: number; quantity: number; price: number }> = [];

    for (const item of items) {
      const [rows] = await conn.execute<(Product & RowDataPacket)[]>(
        'SELECT id, price, stock FROM products WHERE id = ? FOR UPDATE',
        [item.product_id]
      );
      const product = rows[0];

      if (!product) {
        await conn.rollback();
        return NextResponse.json(
          { error: `Product ${item.product_id} not found` },
          { status: 404 }
        );
      }
      if (product.stock < item.quantity) {
        await conn.rollback();
        return NextResponse.json(
          { error: `Insufficient stock for product ${item.product_id}` },
          { status: 400 }
        );
      }

      total += Number(product.price) * item.quantity;
      enrichedItems.push({ product_id: item.product_id, quantity: item.quantity, price: Number(product.price) });
    }

    const [orderResult] = await conn.execute<ResultSetHeader>(
      'INSERT INTO orders (customer_id, total, status) VALUES (?, ?, ?)',
      [customer_id, total.toFixed(2), 'pending']
    );
    const orderId = orderResult.insertId;

    for (const item of enrichedItems) {
      await conn.execute(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
        [orderId, item.product_id, item.quantity, item.price]
      );
      await conn.execute(
        'UPDATE products SET stock = stock - ? WHERE id = ?',
        [item.quantity, item.product_id]
      );
    }

    await conn.commit();

    const [orderRows] = await conn.execute<(Order & RowDataPacket)[]>(
      `SELECT o.*, c.name AS customer_name
       FROM orders o
       JOIN customers c ON o.customer_id = c.id
       WHERE o.id = ?`,
      [orderId]
    );

    return NextResponse.json(orderRows[0], { status: 201 });
  } catch {
    await conn?.rollback();
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
  } finally {
    conn?.release();
  }
}
