import { NextResponse } from 'next/server';
import { toys, Toy } from './data';

export async function GET() {
  return NextResponse.json(toys);
}

export async function POST(request: Request) {
  try {
    const body: Omit<Toy, 'id'> = await request.json();
    const newToy: Toy = {
      id: Math.random().toString(36).substring(2, 9),
      ...body,
    };
    toys.push(newToy);
    return NextResponse.json(newToy, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
  }
}
