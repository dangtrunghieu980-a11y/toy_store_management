import { db, DbResult, DbRow } from '@/lib/db';
import { handleError, ok } from '@/lib/http';
import { validateCustomer } from '@/lib/validators';

interface CustomerRow extends DbRow {
  id: number;
  name: string;
  phone: string;
  email: string;
  address: string;
  created_at: string;
}

export async function GET() {
  try {
    const [rows] = await db.query<CustomerRow[]>(
      'SELECT id, name, phone, email, address, created_at FROM customers ORDER BY id DESC'
    );
    return ok(rows);
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const payload = validateCustomer(await request.json());
    const [result] = await db.execute<DbResult>(
      'INSERT INTO customers (name, phone, email, address) VALUES (?, ?, ?, ?)',
      [payload.name, payload.phone, payload.email, payload.address]
    );

    const [rows] = await db.query<CustomerRow[]>(
      'SELECT id, name, phone, email, address, created_at FROM customers WHERE id = ?',
      [result.insertId]
    );

    return ok(rows[0], 201);
  } catch (error) {
    return handleError(error);
  }
}
