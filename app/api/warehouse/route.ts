import { db, DbResult, DbRow } from '@/lib/db';
import { handleError, ok } from '@/lib/http';
import { TRIGGER_NAMES, ensureToyColumns, hasTrigger } from '@/lib/schema';

interface WarehouseRow extends DbRow {
  id: number;
  employee_name: string;
  toy_name: string;
  imageUrl: string;
  quantity: number;
  import_price: number;
  supplier_name: string;
  created_at: string;
}

export async function GET() {
  try {
    const [rows] = await db.query<WarehouseRow[]>(
      `SELECT w.id, e.name as employee_name, t.name as toy_name, t.imageUrl, w.quantity, w.import_price, w.supplier_name, w.created_at
       FROM warehouse_receipts w
       JOIN employees e ON w.employee_id = e.id
       JOIN toys t ON w.toy_id = t.id
       ORDER BY w.created_at DESC`
    );
    return ok(rows);
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const {
      employee_id,
      is_new_toy,
      toy_id,
      quantity,
      import_price,
      supplier_name,
      toy_name,
      toy_category,
      retail_price,
      imageUrl,
    } = payload;
    const normalizedQuantity = Number(quantity);
    const normalizedImportPrice = Number(import_price);
    const normalizedRetailPrice = Number(retail_price);
    const finalEmployeeId = employee_id || 1;

    await ensureToyColumns();
    const hasWarehouseReceiptStockTrigger = await hasTrigger(TRIGGER_NAMES.warehouseReceiptsAfterInsertIncreaseStock);

    if (!Number.isFinite(normalizedQuantity) || normalizedQuantity <= 0 || !Number.isFinite(normalizedImportPrice) || normalizedImportPrice < 0 || !supplier_name) {
      return new Response(JSON.stringify({ message: 'Thiáº¿u dá»¯ liá»‡u báº¯t buá»™c' }), { status: 400 });
    }

    let actualToyId = toy_id;

    if (is_new_toy) {
      if (!toy_name || !toy_category || !Number.isFinite(normalizedRetailPrice) || normalizedRetailPrice < 0) {
        return new Response(JSON.stringify({ message: 'Thiáº¿u thÃ´ng tin Ä‘á»“ chÆ¡i má»›i' }), { status: 400 });
      }

      const initialStock = hasWarehouseReceiptStockTrigger ? 0 : normalizedQuantity;
      const [toyResult] = await db.execute<DbResult>(
        `
          INSERT INTO toys (name, category, main_category, age_group, description, price, stock, imageUrl)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `,
        [toy_name, toy_category, 'Đồ chơi giáo dục', '3–6 tuổi', '', normalizedRetailPrice, initialStock, imageUrl || '']
      );
      actualToyId = toyResult.insertId;
    } else {
      if (!toy_id) {
        return new Response(JSON.stringify({ message: 'Cáº§n chá»n Ä‘á»“ chÆ¡i Ä‘á»ƒ nháº­p kho' }), { status: 400 });
      }

      if (!hasWarehouseReceiptStockTrigger) {
        await db.execute('UPDATE toys SET stock = stock + ? WHERE id = ?', [normalizedQuantity, toy_id]);
      }
    }

    const [receiptResult] = await db.execute<DbResult>(
      'INSERT INTO warehouse_receipts (employee_id, toy_id, quantity, import_price, supplier_name) VALUES (?, ?, ?, ?, ?)',
      [finalEmployeeId, actualToyId, normalizedQuantity, normalizedImportPrice, supplier_name]
    );

    return ok({ id: receiptResult.insertId, message: 'Nháº­p kho thÃ nh cÃ´ng!' }, 201);
  } catch (error) {
    return handleError(error);
  }
}
