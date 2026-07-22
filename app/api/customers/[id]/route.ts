import { db, DbResult, DbRow } from '@/lib/db';
import { ApiError, handleError, ok, parseId } from '@/lib/http';
import { validateCustomer } from '@/lib/validators';

interface CustomerRow extends DbRow {
  id: number;
  name: string;
  phone: string;
  email: string;
  address: string;
  created_at: string;
}

async function findCustomer(id: number) {
  const [rows] = await db.query<CustomerRow[]>(
    'SELECT id, name, phone, email, address, created_at FROM customers WHERE id = ?',
    [id]
  );

  if (!rows[0]) {
    throw new ApiError('Không tìm thấy khách hàng', 404);
  }

  return rows[0];
}

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    return ok(await findCustomer(parseId(id)));
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const customerId = parseId(id);
    const payload = validateCustomer(await request.json());

    const [result] = await db.execute<DbResult>(
      'UPDATE customers SET name = ?, phone = ?, email = ?, address = ? WHERE id = ?',
      [payload.name, payload.phone, payload.email, payload.address, customerId]
    );

    if (result.affectedRows === 0) {
      throw new ApiError('Không tìm thấy khách hàng', 404);
    }

    return ok(await findCustomer(customerId));
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const customerId = parseId(id);
    const [result] = await db.execute<DbResult>('DELETE FROM customers WHERE id = ?', [customerId]);

    if (result.affectedRows === 0) {
      throw new ApiError('Không tìm thấy khách hàng', 404);
    }

    return new Response(null, { status: 204 });
  } catch (error) {
    return handleError(error);
  }
}
