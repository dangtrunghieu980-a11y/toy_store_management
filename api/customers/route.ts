import { NextResponse } from 'next/server';
import { customers, Customer } from './data';

export async function GET() {
  return NextResponse.json(customers);
}

export async function POST(request: Request) {
  try {
    const body: Omit<Customer, 'id'> = await request.json();
    const newCustomer: Customer = {
      id: Math.random().toString(36).substring(2, 9),
      ...body,
    };
    customers.push(newCustomer);
    return NextResponse.json(newCustomer, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
  }
}
