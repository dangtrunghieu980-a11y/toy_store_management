import { db, DbResult, DbRow } from '@/lib/db';
import { ApiError, handleError, ok } from '@/lib/http';
import { TRIGGER_NAMES, ensureOrderColumns, ensureOrderItemsTable, ensureToyColumns, hasTableColumn, hasTrigger } from '@/lib/schema';
import { validateOrder } from '@/lib/validators';

interface OrderRow extends DbRow {
  id: number;
  total_price: number;
  status: string;
  payment_method: string;
  payment_status: string;
  recipient_name: string;
  recipient_phone: string;
  shipping_address: string;
  note: string;
  created_at: string;
  customer_id: number;
  customer_name: string;
}

interface OrderItemRow extends DbRow {
  id: number;
  order_id: number;
  toy_id: number;
  quantity: number;
  unit_price: number;
  line_total: number;
  toy_name: string;
  toy_description: string;
  toy_category: string;
  toy_stock: number;
  imageUrl: string;
}

async function getOrderSchemaSupport() {
  await Promise.all([ensureOrderColumns(), ensureToyColumns(), ensureOrderItemsTable()]);

  const [hasRecipientName, hasRecipientPhone, hasShippingAddress, hasNote, hasToyDescription, hasLegacyToyId, hasPaymentMethod, hasPaymentStatus] =
    await Promise.all([
      hasTableColumn('orders', 'recipient_name'),
      hasTableColumn('orders', 'recipient_phone'),
      hasTableColumn('orders', 'shipping_address'),
      hasTableColumn('orders', 'note'),
      hasTableColumn('toys', 'description'),
      hasTableColumn('orders', 'toy_id'),
      hasTableColumn('orders', 'payment_method'),
      hasTableColumn('orders', 'payment_status'),
    ]);

  return {
    hasRecipientName,
    hasRecipientPhone,
    hasShippingAddress,
    hasNote,
    hasToyDescription,
    hasLegacyToyId,
    hasPaymentMethod,
    hasPaymentStatus,
  };
}

async function backfillLegacyOrderItems() {
  const schema = await getOrderSchemaSupport();
  if (!schema.hasLegacyToyId) return;
  const hasOrderItemStockTrigger = await hasTrigger(TRIGGER_NAMES.orderItemsAfterInsertReduceStock);

  const [legacyOrders] = await db.query<Array<DbRow & {
    id: number;
    toy_id: number | null;
    quantity: number;
    total_price: number;
  }>>(
    `
      SELECT o.id, o.toy_id, o.quantity, o.total_price
      FROM orders o
      LEFT JOIN order_items oi ON oi.order_id = o.id
      WHERE oi.id IS NULL AND o.toy_id IS NOT NULL
    `
  );

  for (const order of legacyOrders) {
    if (!order.toy_id) continue;

    const unitPrice = order.quantity > 0 ? Number((Number(order.total_price) / order.quantity).toFixed(2)) : 0;
    await db.execute(
      'INSERT INTO order_items (order_id, toy_id, quantity, unit_price, line_total) VALUES (?, ?, ?, ?, ?)',
      [order.id, order.toy_id, order.quantity, unitPrice, order.total_price]
    );

    if (hasOrderItemStockTrigger) {
      await db.execute('UPDATE toys SET stock = stock + ? WHERE id = ?', [order.quantity, order.toy_id]);
    }
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const customerId = searchParams.get('customer_id');
    const schema = await getOrderSchemaSupport();
    await backfillLegacyOrderItems();

    let orderQuery = `
      SELECT
        o.id,
        o.customer_id,
        o.total_price,
        o.status,
        ${schema.hasPaymentMethod ? 'o.payment_method' : '"cod"'} as payment_method,
        ${schema.hasPaymentStatus ? 'o.payment_status' : '"Unpaid"'} as payment_status,
        ${schema.hasRecipientName ? 'o.recipient_name' : 'c.name'} as recipient_name,
        ${schema.hasRecipientPhone ? 'o.recipient_phone' : 'c.phone'} as recipient_phone,
        ${schema.hasShippingAddress ? 'o.shipping_address' : 'c.address'} as shipping_address,
        ${schema.hasNote ? 'o.note' : '""'} as note,
        o.created_at,
        c.name as customer_name
      FROM orders o
      JOIN customers c ON o.customer_id = c.id
    `;
    const params: Array<string> = [];

    if (customerId) {
      orderQuery += ' WHERE o.customer_id = ?';
      params.push(customerId);
    }

    orderQuery += ' ORDER BY o.created_at DESC, o.id DESC';

    const [orders] = await db.query<OrderRow[]>(orderQuery, params);
    if (orders.length === 0) return ok([]);

    const orderIds = orders.map((order) => order.id);
    const placeholders = orderIds.map(() => '?').join(', ');
    const [items] = await db.query<OrderItemRow[]>(
      `
        SELECT
          oi.id,
          oi.order_id,
          oi.toy_id,
          oi.quantity,
          oi.unit_price,
          oi.line_total,
          t.name as toy_name,
          ${schema.hasToyDescription ? 't.description' : '""'} as toy_description,
          t.category as toy_category,
          t.stock as toy_stock,
          t.imageUrl as imageUrl
        FROM order_items oi
        JOIN toys t ON oi.toy_id = t.id
        WHERE oi.order_id IN (${placeholders})
        ORDER BY oi.order_id DESC, oi.id ASC
      `,
      orderIds
    );

    const itemMap = new Map<number, OrderItemRow[]>();
    for (const item of items) {
      const bucket = itemMap.get(item.order_id) || [];
      bucket.push(item);
      itemMap.set(item.order_id, bucket);
    }

    const response = orders.map((order) => {
      const orderItems = itemMap.get(order.id) || [];
      const firstItem = orderItems[0];

      return {
        ...order,
        items: orderItems,
        item_count: orderItems.length,
        total_quantity: orderItems.reduce((sum, item) => sum + Number(item.quantity), 0),
        toy_id: firstItem ? String(firstItem.toy_id) : '',
        toy_name: firstItem?.toy_name || '',
        toy_description: firstItem?.toy_description || '',
        toy_category: firstItem?.toy_category || '',
        toy_price: firstItem ? Number(firstItem.unit_price) : 0,
        toy_stock: firstItem ? Number(firstItem.toy_stock) : 0,
        quantity: firstItem ? Number(firstItem.quantity) : 0,
        imageUrl: firstItem?.imageUrl || '',
      };
    });

    return ok(response);
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  const connection = await db.getConnection();

  try {
    const payload = validateOrder(await request.json());
    const schema = await getOrderSchemaSupport();
    const hasOrderItemStockTrigger = await hasTrigger(TRIGGER_NAMES.orderItemsAfterInsertReduceStock);

    await connection.beginTransaction();

    const [customerRows] = await connection.query<Array<{ id: number } & DbRow>>(
      'SELECT id FROM customers WHERE id = ?',
      [payload.customer_id]
    );
    if (!customerRows[0]) {
      throw new ApiError('Không tìm thấy khách hàng', 404);
    }

    const normalizedItems = new Map<number, number>();
    for (const item of payload.items) {
      normalizedItems.set(item.toy_id, (normalizedItems.get(item.toy_id) || 0) + item.quantity);
    }

    const itemEntries = [...normalizedItems.entries()];
    const toyIds = itemEntries.map(([toyId]) => toyId);
    const placeholders = toyIds.map(() => '?').join(', ');
    const [toyRows] = await connection.query<Array<{ id: number; name: string; price: number; stock: number } & DbRow>>(
      `SELECT id, name, price, stock FROM toys WHERE id IN (${placeholders}) FOR UPDATE`,
      toyIds
    );

    if (toyRows.length !== toyIds.length) {
      throw new ApiError('Có sản phẩm không tồn tại', 404);
    }

    const toyMap = new Map(toyRows.map((toy) => [toy.id, toy]));
    let calculatedTotal = 0;
    const orderItemsToInsert = itemEntries.map(([toyId, quantity]) => {
      const toy = toyMap.get(toyId);
      if (!toy) {
        throw new ApiError('Có sản phẩm không tồn tại', 404);
      }
      if (Number(toy.stock) < quantity) {
        if (Number(toy.stock) <= 0) {
          throw new ApiError(`Sản phẩm ${toy.name} hiện đã hết hàng`, 400);
        }

        throw new ApiError(`Sản phẩm ${toy.name} chỉ còn ${toy.stock} sản phẩm trong kho`, 400);
      }

      const unitPrice = Number(toy.price);
      const lineTotal = Number((unitPrice * quantity).toFixed(2));
      calculatedTotal += lineTotal;

      return {
        toyId,
        quantity,
        unitPrice,
        lineTotal,
      };
    });

    calculatedTotal = Number(calculatedTotal.toFixed(2));
    const submittedTotal = Number(payload.total_price.toFixed(2));
    if (calculatedTotal !== submittedTotal) {
      throw new ApiError('Tổng tiền đơn hàng không hợp lệ', 400);
    }

    const firstItem = orderItemsToInsert[0];
    const totalQuantity = orderItemsToInsert.reduce((sum, item) => sum + item.quantity, 0);

    const paymentStatus = payload.payment_method === 'online' ? 'Paid' : 'Unpaid';
    const [orderResult] = schema.hasLegacyToyId
      ? await connection.execute<DbResult>(
          `
            INSERT INTO orders (
              customer_id,
              toy_id,
              quantity,
              total_price,
              status,
              payment_method,
              payment_status,
              recipient_name,
              recipient_phone,
              shipping_address,
              note
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `,
          [
            payload.customer_id,
            firstItem.toyId,
            totalQuantity,
            calculatedTotal,
            'Pending',
            payload.payment_method,
            paymentStatus,
            payload.recipient_name,
            payload.recipient_phone,
            payload.shipping_address,
            payload.note,
          ]
        )
      : await connection.execute<DbResult>(
          `
            INSERT INTO orders (
              customer_id,
              total_price,
              status,
              payment_method,
              payment_status,
              recipient_name,
              recipient_phone,
              shipping_address,
              note
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          `,
          [
            payload.customer_id,
            calculatedTotal,
            'Pending',
            payload.payment_method,
            paymentStatus,
            payload.recipient_name,
            payload.recipient_phone,
            payload.shipping_address,
            payload.note,
          ]
        );

    for (const item of orderItemsToInsert) {
      await connection.execute(
        'INSERT INTO order_items (order_id, toy_id, quantity, unit_price, line_total) VALUES (?, ?, ?, ?, ?)',
        [orderResult.insertId, item.toyId, item.quantity, item.unitPrice, item.lineTotal]
      );

      if (!hasOrderItemStockTrigger) {
        await connection.execute('UPDATE toys SET stock = stock - ? WHERE id = ?', [
          item.quantity,
          item.toyId,
        ]);
      }
    }

    await connection.commit();
    return ok({ id: orderResult.insertId, message: 'Đặt hàng thành công' }, 201);
  } catch (error) {
    await connection.rollback();
    return handleError(error);
  } finally {
    connection.release();
  }
}
