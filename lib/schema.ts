import { db, DbRow } from './db';

interface ColumnRow extends DbRow {
  Field: string;
}

interface TriggerRow extends DbRow {
  TRIGGER_NAME: string;
}

type SupportedTable = 'orders' | 'toys' | 'order_items';

export const TRIGGER_NAMES = {
  orderItemsAfterInsertReduceStock: 'trg_order_items_after_insert_reduce_stock',
  ordersAfterUpdateCancelledRestoreStock: 'trg_orders_after_update_cancelled_restore_stock',
  warehouseReceiptsAfterInsertIncreaseStock: 'trg_warehouse_receipts_after_insert_increase_stock',
  accountRequestsAfterUpdateApproveAccount: 'trg_account_requests_after_update_approve_account',
} as const;

export async function hasTableColumn(table: SupportedTable, column: string) {
  const [rows] = await db.query<ColumnRow[]>(`SHOW COLUMNS FROM ${table} LIKE ?`, [column]);
  return rows.length > 0;
}

export async function hasTrigger(triggerName: string) {
  const [rows] = await db.query<TriggerRow[]>(
    `
      SELECT TRIGGER_NAME
      FROM information_schema.TRIGGERS
      WHERE TRIGGER_SCHEMA = DATABASE() AND TRIGGER_NAME = ?
    `,
    [triggerName]
  );

  return rows.length > 0;
}

async function ensureColumn(table: SupportedTable, column: string, definition: string) {
  const exists = await hasTableColumn(table, column);
  if (exists) return false;

  await db.execute(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  return true;
}

export async function ensureOrderColumns() {
  await ensureColumn('orders', 'recipient_name', 'VARCHAR(100) NOT NULL DEFAULT ""');
  await ensureColumn('orders', 'recipient_phone', 'VARCHAR(20) NOT NULL DEFAULT ""');
  await ensureColumn('orders', 'shipping_address', 'VARCHAR(255) NOT NULL DEFAULT ""');
  await ensureColumn('orders', 'note', 'TEXT NULL');
  await ensureColumn('orders', 'payment_method', 'VARCHAR(20) NOT NULL DEFAULT "cod"');
  await ensureColumn('orders', 'payment_status', 'VARCHAR(20) NOT NULL DEFAULT "Unpaid"');
}

export async function ensureToyColumns() {
  await ensureColumn('toys', 'description', 'TEXT NOT NULL DEFAULT ""');
  await ensureColumn('toys', 'main_category', 'VARCHAR(100) NOT NULL DEFAULT "Đồ chơi giáo dục"');
  await ensureColumn('toys', 'age_group', 'VARCHAR(20) NOT NULL DEFAULT "3–6 tuổi"');
}

export async function ensureOrderItemsTable() {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS order_items (
      id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      order_id INT UNSIGNED NOT NULL,
      toy_id INT UNSIGNED NOT NULL,
      quantity INT NOT NULL DEFAULT 1,
      unit_price DECIMAL(12,2) NOT NULL DEFAULT 0,
      line_total DECIMAL(12,2) NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      FOREIGN KEY (toy_id) REFERENCES toys(id) ON DELETE CASCADE
    )
  `);
}

export async function ensureAdminAccountsTable() {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS admins (
      id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL DEFAULT 'Admin',
      username VARCHAR(50) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await db.execute(
    'INSERT IGNORE INTO admins (name, username, password) VALUES (?, ?, ?)',
    ['Admin', 'admin', 'admin']
  );
}
