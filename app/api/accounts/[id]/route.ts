import { db, DbRow } from '@/lib/db';
import { ApiError, handleError, ok } from '@/lib/http';

interface EmployeeAccountRow extends DbRow {
  id: number;
  name: string;
  username: string | null;
  role: string;
  phone: string;
  salary: number;
  type: 'employee';
}

interface CustomerAccountRow extends DbRow {
  id: number;
  name: string;
  username: string | null;
  role: string;
  phone: string;
  email: string;
  address: string;
  type: 'customer';
}

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');

    if (type === 'employee') {
      const [rows] = await db.query<EmployeeAccountRow[]>(
        "SELECT id, name, username, role, phone, salary, 'employee' as type FROM employees WHERE id = ?",
        [id]
      );
      if (rows.length === 0) {
        throw new ApiError('Not found', 404);
      }
      return ok(rows[0]);
    }

    if (type === 'customer') {
      const [rows] = await db.query<CustomerAccountRow[]>(
        "SELECT id, name, username, 'Khách hàng' as role, phone, email, address, 'customer' as type FROM customers WHERE id = ?",
        [id]
      );
      if (rows.length === 0) {
        throw new ApiError('Not found', 404);
      }
      return ok(rows[0]);
    }

    throw new ApiError('Type parameter is required (employee or customer)', 400);
  } catch (error) {
    return handleError(error);
  }
}
