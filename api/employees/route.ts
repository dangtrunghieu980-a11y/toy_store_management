import { NextResponse } from 'next/server';
import { employees, Employee } from './data';

export async function GET() {
  return NextResponse.json(employees);
}

export async function POST(request: Request) {
  try {
    const body: Omit<Employee, 'id'> = await request.json();
    const newEmployee: Employee = {
      id: Math.random().toString(36).substring(2, 9),
      ...body,
    };
    employees.push(newEmployee);
    return NextResponse.json(newEmployee, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
  }
}
