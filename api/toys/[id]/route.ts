import { NextResponse } from 'next/server';
import { toys, Toy } from '../data';

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const toy = toys.find(t => t.id === id);
  if (!toy) {
    return NextResponse.json({ error: 'Toy not found' }, { status: 404 });
  }
  return NextResponse.json(toy);
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const index = toys.findIndex(t => t.id === id);
  if (index === -1) {
    return NextResponse.json({ error: 'Toy not found' }, { status: 404 });
  }

  try {
    const body: Partial<Toy> = await request.json();
    toys[index] = { ...toys[index], ...body };
    return NextResponse.json(toys[index]);
  } catch {
    return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
  }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const index = toys.findIndex(t => t.id === id);
  if (index === -1) {
    return NextResponse.json({ error: 'Toy not found' }, { status: 404 });
  }

  toys.splice(index, 1);
  return new NextResponse(null, { status: 204 });
}
