import { db, DbResult, DbRow } from '@/lib/db';
import { ApiError, handleError, ok, parseId } from '@/lib/http';
import { validateEmployee } from '@/lib/validators';

interface EmployeeRow extends DbRow {
  id: number;
  name: string;
  role: string;
  phone: string;
  salary: number;
  created_at: string;
}

async function findEmployee(id: number) {
  const [rows] = await db.query<EmployeeRow[]>(
    'SELECT id, name, role, phone, salary, created_at FROM employees WHERE id = ?',
    [id]
  );

  if (!rows[0]) {
    throw new ApiError('Không tìm thấy nhân viên', 404);
  }

  return rows[0];
}

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    return ok(await findEmployee(parseId(id)));
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const employeeId = parseId(id);
    const payload = validateEmployee(await request.json());

    const [result] = await db.execute<DbResult>(
      'UPDATE employees SET name = ?, role = ?, phone = ?, salary = ? WHERE id = ?',
      [payload.name, payload.role, payload.phone, payload.salary, employeeId]
    );

    if (result.affectedRows === 0) {
      throw new ApiError('Không tìm thấy nhân viên', 404);
    }

    return ok(await findEmployee(employeeId));
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const employeeId = parseId(id);
    const [result] = await db.execute<DbResult>('DELETE FROM employees WHERE id = ?', [employeeId]);

    if (result.affectedRows === 0) {
      throw new ApiError('Không tìm thấy nhân viên', 404);
    }

    return new Response(null, { status: 204 });
  } catch (error) {
    return handleError(error);
  }
}
