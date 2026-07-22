import { NextResponse } from 'next/server';
import { employees, Employee } from '../data';

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const employee = employees.find(e => e.id === id);
  if (!employee) {
    return NextResponse.json({ error: 'Employee not found' }, { status: 404 });
  }
  return NextResponse.json(employee);
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const index = employees.findIndex(e => e.id === id);
  if (index === -1) {
    return NextResponse.json({ error: 'Employee not found' }, { status: 404 });
  }

  try {
    const body: Partial<Employee> = await request.json();
    employees[index] = { ...employees[index], ...body };
    return NextResponse.json(employees[index]);
  } catch {
    return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
  }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const index = employees.findIndex(e => e.id === id);
  if (index === -1) {
    return NextResponse.json({ error: 'Employee not found' }, { status: 404 });
  }

  employees.splice(index, 1);
  return new NextResponse(null, { status: 204 });
}
