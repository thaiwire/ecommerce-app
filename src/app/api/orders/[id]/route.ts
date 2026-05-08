import { NextRequest, NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';
import type { RowDataPacket, PoolConnection } from 'mysql2/promise';
import type { Order, OrderItem } from '@/types';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  let conn: PoolConnection | null = null;
  try {
    const { id } = await params;
    conn = await getConnection();

    const [orders] = await conn.execute<(Order & RowDataPacket)[]>(
      `SELECT o.*, c.name AS customer_name
       FROM orders o
       JOIN customers c ON o.customer_id = c.id
       WHERE o.id = ?`,
      [id]
    );

    const order = orders[0];
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const [items] = await conn.execute<(OrderItem & RowDataPacket)[]>(
      `SELECT oi.*, p.name AS product_name
       FROM order_items oi
       JOIN products p ON oi.product_id = p.id
       WHERE oi.order_id = ?`,
      [id]
    );

    return NextResponse.json({ ...order, items });
  } catch {
    return NextResponse.json({ error: 'Failed to fetch order' }, { status: 500 });
  } finally {
    conn?.release();
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  let conn: PoolConnection | null = null;
  try {
    const { id } = await params;
    const body: { status?: string } = await request.json();
    const { status } = body;

    const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
    if (!status || !validStatuses.includes(status)) {
      return NextResponse.json({ error: 'Valid status is required' }, { status: 400 });
    }

    conn = await getConnection();
    const [orders] = await conn.execute<(Order & RowDataPacket)[]>(
      'SELECT id FROM orders WHERE id = ?', [id]
    );
    if (!orders[0]) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    await conn.execute('UPDATE orders SET status = ? WHERE id = ?', [status, id]);

    const [updated] = await conn.execute<(Order & RowDataPacket)[]>(
      `SELECT o.*, c.name AS customer_name
       FROM orders o
       JOIN customers c ON o.customer_id = c.id
       WHERE o.id = ?`,
      [id]
    );
    return NextResponse.json(updated[0]);
  } catch {
    return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
  } finally {
    conn?.release();
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  let conn: PoolConnection | null = null;
  try {
    const { id } = await params;
    conn = await getConnection();

    const [orders] = await conn.execute<(Order & RowDataPacket)[]>(
      'SELECT id FROM orders WHERE id = ?',
      [id]
    );

    if (!orders[0]) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    await conn.execute('DELETE FROM orders WHERE id = ?', [id]);
    return NextResponse.json({ message: 'Order deleted' });
  } catch {
    return NextResponse.json({ error: 'Failed to delete order' }, { status: 500 });
  } finally {
    conn?.release();
  }
}
