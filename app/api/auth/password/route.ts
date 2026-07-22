import { db, DbRow } from '@/lib/db';
import { handleError, ok } from '@/lib/http';
import { ensureAdminAccountsTable } from '@/lib/schema';

interface PasswordCheckRow extends DbRow {
  id: number;
}

function getAccountTable(role: string) {
  if (role === 'admin') return 'admins';
  if (role === 'employee') return 'employees';
  if (role === 'customer') return 'customers';
  return null;
}

export async function PUT(request: Request) {
  try {
    const { id, role, currentPassword, newPassword } = await request.json();

    if (!id || !role || !currentPassword || !newPassword) {
      return new Response(JSON.stringify({ message: 'Thiếu thông tin đổi mật khẩu' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    await ensureAdminAccountsTable();

    const table = getAccountTable(role);

    if (!table) {
      return new Response(JSON.stringify({ message: 'Loại tài khoản không hợp lệ' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const [users] = await db.query<PasswordCheckRow[]>(
      `SELECT id FROM ${table} WHERE id = ? AND password = ?`,
      [id, currentPassword]
    );

    if (users.length === 0) {
      return new Response(JSON.stringify({ message: 'Mật khẩu hiện tại không chính xác' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    await db.execute(`UPDATE ${table} SET password = ? WHERE id = ?`, [newPassword, id]);

    return ok({ message: 'Đổi mật khẩu thành công' });
  } catch (error) {
    return handleError(error);
  }
}
