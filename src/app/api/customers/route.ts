import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import type { Customer, CreateCustomerBody } from '@/types';

export async function GET() {
  try {
    const customers = await query<Customer[]>('SELECT * FROM customers ORDER BY created_at DESC');
    return NextResponse.json(customers);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch customers' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: CreateCustomerBody = await request.json();
    const { name, email } = body;

    if (!name || !email) {
      return NextResponse.json({ error: 'Name and email are required' }, { status: 400 });
    }

    const result = await query<{ insertId: number }>(
      'INSERT INTO customers (name, email) VALUES (?, ?)',
      [name, email]
    );

    const [customer] = await query<Customer[]>('SELECT * FROM customers WHERE id = ?', [result.insertId]);
    return NextResponse.json(customer, { status: 201 });
  } catch (err: unknown) {
    const error = err as { code?: string };
    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ error: 'Email already exists' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Failed to create customer' }, { status: 500 });
  }
}
