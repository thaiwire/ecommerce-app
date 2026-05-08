import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import type { Customer } from '@/types';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const [customer] = await query<Customer[]>('SELECT * FROM customers WHERE id = ?', [id]);
    if (!customer) {
      return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
    }
    return NextResponse.json(customer);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch customer' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body: Partial<{ name: string; email: string }> = await request.json();
    const { name, email } = body;

    if (!name && !email) {
      return NextResponse.json({ error: 'At least name or email is required' }, { status: 400 });
    }

    const [existing] = await query<Customer[]>('SELECT id FROM customers WHERE id = ?', [id]);
    if (!existing) {
      return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
    }

    await query(
      'UPDATE customers SET name = COALESCE(?, name), email = COALESCE(?, email) WHERE id = ?',
      [name ?? null, email ?? null, id]
    );

    const [updated] = await query<Customer[]>('SELECT * FROM customers WHERE id = ?', [id]);
    return NextResponse.json(updated);
  } catch (err: unknown) {
    const error = err as { code?: string };
    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ error: 'Email already exists' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Failed to update customer' }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const [customer] = await query<Customer[]>('SELECT id FROM customers WHERE id = ?', [id]);
    if (!customer) {
      return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
    }
    await query('DELETE FROM customers WHERE id = ?', [id]);
    return NextResponse.json({ message: 'Customer deleted' });
  } catch {
    return NextResponse.json({ error: 'Failed to delete customer' }, { status: 500 });
  }
}
