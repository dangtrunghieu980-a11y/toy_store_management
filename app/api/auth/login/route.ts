import { db, DbRow } from '@/lib/db';
import { handleError, ok } from '@/lib/http';
import { ensureAdminAccountsTable } from '@/lib/schema';

interface AdminLoginRow extends DbRow {
  id: number;
  username: string;
  name: string;
}

interface EmployeeLoginRow extends DbRow {
  id: number;
  username: string;
  name: string;
  role: string;
}

interface CustomerLoginRow extends DbRow {
  id: number;
  username: string;
  name: string;
}

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();

    await ensureAdminAccountsTable();

    const [admins] = await db.query<AdminLoginRow[]>(
      'SELECT id, username, name FROM admins WHERE username = ? AND password = ?',
      [username, password]
    );

    if (admins.length > 0) {
      const admin = admins[0];
      return ok({
        id: admin.id,
        name: admin.name,
        role: 'admin',
        title: 'Admin',
      });
    }

    const [employees] = await db.query<EmployeeLoginRow[]>(
      'SELECT id, username, name, role FROM employees WHERE username = ? AND password = ?',
      [username, password]
    );

    if (employees.length > 0) {
      const emp = employees[0];
      return ok({
        id: emp.id,
        name: emp.name,
        role: 'employee',
        title: emp.role,
      });
    }

    const [customers] = await db.query<CustomerLoginRow[]>(
      'SELECT id, username, name FROM customers WHERE username = ? AND password = ?',
      [username, password]
    );

    if (customers.length > 0) {
      const cus = customers[0];
      return ok({
        id: cus.id,
        name: cus.name,
        role: 'customer',
        title: 'Khách hàng',
      });
    }

    return new Response(JSON.stringify({ message: 'Sai tên đăng nhập hoặc mật khẩu' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return handleError(error);
  }
}
