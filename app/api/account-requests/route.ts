import { db, DbResult, DbRow } from '@/lib/db';
import { ApiError, handleError, ok } from '@/lib/http';
import { TRIGGER_NAMES, hasTrigger } from '@/lib/schema';

interface AccountRequestRow extends DbRow {
  id: number;
  type: 'customer' | 'employee';
  name: string;
  username: string;
  password: string;
  phone: string;
  email: string | null;
  address: string | null;
  employee_role: string | null;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

async function ensureAccountRequestsTable() {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS account_requests (
      id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      type ENUM('customer', 'employee') NOT NULL,
      name VARCHAR(100) NOT NULL,
      username VARCHAR(50) NOT NULL,
      password VARCHAR(255) NOT NULL,
      phone VARCHAR(20) NOT NULL,
      email VARCHAR(120) NULL,
      address VARCHAR(255) NULL,
      employee_role VARCHAR(100) NULL,
      status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

async function ensureUniqueRegistration(data: {
  username: string;
  type: 'customer' | 'employee';
  email?: string;
}) {
  const [customerUserRows] = await db.query<Array<DbRow & { id: number }>>(
    'SELECT id FROM customers WHERE username = ?',
    [data.username]
  );
  if (customerUserRows.length > 0) {
    throw new ApiError('TÃªn Ä‘Äƒng nháº­p Ä‘Ã£ tá»“n táº¡i', 409);
  }

  const [employeeUserRows] = await db.query<Array<DbRow & { id: number }>>(
    'SELECT id FROM employees WHERE username = ?',
    [data.username]
  );
  if (employeeUserRows.length > 0) {
    throw new ApiError('TÃªn Ä‘Äƒng nháº­p Ä‘Ã£ tá»“n táº¡i', 409);
  }

  const [requestRows] = await db.query<Array<DbRow & { id: number }>>(
    'SELECT id FROM account_requests WHERE username = ? AND status = ?',
    [data.username, 'pending']
  );
  if (requestRows.length > 0) {
    throw new ApiError('TÃªn Ä‘Äƒng nháº­p nÃ y Ä‘ang chá» duyá»‡t', 409);
  }

  if (data.type === 'customer' && data.email) {
    const [customerEmailRows] = await db.query<Array<DbRow & { id: number }>>(
      'SELECT id FROM customers WHERE email = ?',
      [data.email]
    );
    if (customerEmailRows.length > 0) {
      throw new ApiError('Email Ä‘Ã£ tá»“n táº¡i', 409);
    }

    const [requestEmailRows] = await db.query<Array<DbRow & { id: number }>>(
      'SELECT id FROM account_requests WHERE email = ? AND status = ?',
      [data.email, 'pending']
    );
    if (requestEmailRows.length > 0) {
      throw new ApiError('Email nÃ y Ä‘ang chá» duyá»‡t', 409);
    }
  }
}

export async function GET() {
  try {
    await ensureAccountRequestsTable();
    const [rows] = await db.query<AccountRequestRow[]>(
      'SELECT * FROM account_requests WHERE status = ? ORDER BY created_at DESC, id DESC',
      ['pending']
    );
    return ok(rows);
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    await ensureAccountRequestsTable();
    const payload = await request.json();
    const type = payload?.type === 'employee' ? 'employee' : 'customer';
    const name = String(payload?.name || '').trim();
    const username = String(payload?.username || '').trim();
    const password = String(payload?.password || '').trim();
    const phone = String(payload?.phone || '').trim();
    const email = String(payload?.email || '').trim();
    const address = String(payload?.address || '').trim();
    const employeeRole = String(payload?.employee_role || '').trim();

    if (!name || !username || !password || !phone) {
      throw new ApiError('Thiáº¿u thÃ´ng tin Ä‘Äƒng kÃ½ báº¯t buá»™c', 400);
    }
    if (type === 'customer' && (!email || !address)) {
      throw new ApiError('KhÃ¡ch hÃ ng pháº£i nháº­p email vÃ  Ä‘á»‹a chá»‰', 400);
    }

    await ensureUniqueRegistration({ username, type, email });

    const [result] = await db.execute<DbResult>(
      `INSERT INTO account_requests (
        type, name, username, password, phone, email, address, employee_role, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        type,
        name,
        username,
        password,
        phone,
        email || null,
        address || null,
        employeeRole || null,
        'pending',
      ]
    );

    return ok({ id: result.insertId, message: 'ÄÄƒng kÃ½ thÃ nh cÃ´ng, vui lÃ²ng chá» admin duyá»‡t tÃ i khoáº£n.' }, 201);
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(request: Request) {
  const connection = await db.getConnection();

  try {
    await ensureAccountRequestsTable();
    const payload = await request.json();
    const requestId = Number(payload?.id);
    const action = payload?.action === 'reject' ? 'reject' : 'approve';
    const hasApprovalTrigger = await hasTrigger(TRIGGER_NAMES.accountRequestsAfterUpdateApproveAccount);

    if (!Number.isInteger(requestId) || requestId <= 0) {
      throw new ApiError('ID yÃªu cáº§u khÃ´ng há»£p lá»‡', 400);
    }

    await connection.beginTransaction();

    const [requestRows] = await connection.query<AccountRequestRow[]>(
      'SELECT * FROM account_requests WHERE id = ? FOR UPDATE',
      [requestId]
    );
    const accountRequest = requestRows[0];

    if (!accountRequest) {
      throw new ApiError('KhÃ´ng tÃ¬m tháº¥y yÃªu cáº§u Ä‘Äƒng kÃ½', 404);
    }
    if (accountRequest.status !== 'pending') {
      throw new ApiError('YÃªu cáº§u nÃ y Ä‘Ã£ Ä‘Æ°á»£c xá»­ lÃ½', 400);
    }

    if (action === 'reject') {
      await connection.execute('UPDATE account_requests SET status = ? WHERE id = ?', ['rejected', requestId]);
      await connection.commit();
      return ok({ message: 'ÄÃ£ tá»« chá»‘i yÃªu cáº§u Ä‘Äƒng kÃ½' });
    }

    if (hasApprovalTrigger) {
      await connection.execute('UPDATE account_requests SET status = ? WHERE id = ?', ['approved', requestId]);
    } else if (accountRequest.type === 'customer') {
      await connection.execute(
        'INSERT INTO customers (name, phone, email, address, username, password) VALUES (?, ?, ?, ?, ?, ?)',
        [
          accountRequest.name,
          accountRequest.phone,
          accountRequest.email || `${accountRequest.username}@pending.local`,
          accountRequest.address || 'ChÆ°a cáº­p nháº­t',
          accountRequest.username,
          accountRequest.password,
        ]
      );

      await connection.execute('UPDATE account_requests SET status = ? WHERE id = ?', ['approved', requestId]);
    } else {
      await connection.execute(
        'INSERT INTO employees (name, role, phone, salary, username, password) VALUES (?, ?, ?, ?, ?, ?)',
        [
          accountRequest.name,
          accountRequest.employee_role || 'NhÃ¢n viÃªn',
          accountRequest.phone,
          0,
          accountRequest.username,
          accountRequest.password,
        ]
      );

      await connection.execute('UPDATE account_requests SET status = ? WHERE id = ?', ['approved', requestId]);
    }

    await connection.commit();

    return ok({ message: 'ÄÃ£ duyá»‡t vÃ  táº¡o tÃ i khoáº£n thÃ nh cÃ´ng' });
  } catch (error) {
    await connection.rollback();
    return handleError(error);
  } finally {
    connection.release();
  }
}
