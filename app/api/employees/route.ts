import { db, DbResult, DbRow } from '@/lib/db';
import { handleError, ok } from '@/lib/http';
import { validateEmployee } from '@/lib/validators';

interface EmployeeRow extends DbRow {
  id: number;
  name: string;
  role: string;
  phone: string;
  salary: number;
  created_at: string;
}

export async function GET() {
  try {
    const [rows] = await db.query<EmployeeRow[]>(
      'SELECT id, name, role, phone, salary, created_at FROM employees ORDER BY id DESC'
    );
    return ok(rows);
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const payload = validateEmployee(await request.json());
    const [result] = await db.execute<DbResult>(
      'INSERT INTO employees (name, role, phone, salary) VALUES (?, ?, ?, ?)',
      [payload.name, payload.role, payload.phone, payload.salary]
    );

    const [rows] = await db.query<EmployeeRow[]>(
      'SELECT id, name, role, phone, salary, created_at FROM employees WHERE id = ?',
      [result.insertId]
    );

    return ok(rows[0], 201);
  } catch (error) {
    return handleError(error);
  }
}
