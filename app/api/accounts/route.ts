import { db, DbResult, DbRow } from '@/lib/db';
import { handleError, ok } from '@/lib/http';

interface AccountRow extends DbRow {
  id: number;
  name: string;
  username: string | null;
  role: string;
  type: 'customer' | 'employee';
}

export async function GET() {
  try {
    const [customers] = await db.query<AccountRow[]>(
      "SELECT id, name, username, 'Khách hàng' as role, 'customer' as type FROM customers"
    );
    const [employees] = await db.query<AccountRow[]>(
      "SELECT id, name, username, role, 'employee' as type FROM employees"
    );
    return ok([...employees, ...customers]);
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(request: Request) {
  try {
    const { id, type, username, password } = await request.json();
    if (type === 'employee') {
      await db.execute('UPDATE employees SET username = ?, password = ? WHERE id = ?', [username, password, id]);
    } else {
      await db.execute('UPDATE customers SET username = ?, password = ? WHERE id = ?', [username, password, id]);
    }
    return ok({ message: 'Success' });
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const type = searchParams.get('type');

    if (type === 'employee') {
      await db.execute('UPDATE employees SET username = NULL, password = NULL WHERE id = ?', [id]);
    } else {
      await db.execute('UPDATE customers SET username = NULL, password = NULL WHERE id = ?', [id]);
    }
    return ok({ message: 'Deleted' });
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json();
    const { type, name, username, password, phone } = data;

    if (type === 'employee') {
      const role = data.role || 'Nhân viên';
      const salary = data.salary || 0;
      const [result] = await db.execute<DbResult>(
        'INSERT INTO employees (name, role, phone, salary, username, password) VALUES (?, ?, ?, ?, ?, ?)',
        [name, role, phone, salary, username, password]
      );
      return ok({ id: result.insertId, message: 'Employee account created' }, 201);
    }

    const { email, address } = data;
    const [result] = await db.execute<DbResult>(
      'INSERT INTO customers (name, phone, email, address, username, password) VALUES (?, ?, ?, ?, ?, ?)',
      [name, phone, email || '', address || '', username, password]
    );
    return ok({ id: result.insertId, message: 'Customer account created' }, 201);
  } catch (error) {
    return handleError(error);
  }
}
