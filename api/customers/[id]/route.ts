import { NextResponse } from 'next/server';
import { customers, Customer } from '../data';

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const customer = customers.find(c => c.id === id);
  if (!customer) {
    return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
  }
  return NextResponse.json(customer);
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const index = customers.findIndex(c => c.id === id);
  if (index === -1) {
    return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
  }

  try {
    const body: Partial<Customer> = await request.json();
    customers[index] = { ...customers[index], ...body };
    return NextResponse.json(customers[index]);
  } catch {
    return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
  }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const index = customers.findIndex(c => c.id === id);
  if (index === -1) {
    return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
  }

  customers.splice(index, 1);
  return new NextResponse(null, { status: 204 });
}
