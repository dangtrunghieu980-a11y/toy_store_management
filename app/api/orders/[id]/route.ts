import { db, DbResult, DbRow } from '@/lib/db';
import { ApiError, handleError, ok, parseId } from '@/lib/http';
import { TRIGGER_NAMES, ensureOrderColumns, ensureOrderItemsTable, hasTableColumn, hasTrigger } from '@/lib/schema';
import { validateOrderUpdate } from '@/lib/validators';

interface OrderUpdateRow extends DbRow {
  id: number;
  status: string;
  recipient_name: string;
  recipient_phone: string;
  shipping_address: string;
  payment_method: string;
  toy_id: number | null;
  quantity: number;
}

interface OrderStockRow extends DbRow {
  toy_id: number;
  quantity: number;
}

function getMissingPaymentFields(order: Pick<OrderUpdateRow, 'recipient_name' | 'recipient_phone' | 'shipping_address' | 'payment_method'>) {
  const missingFields: string[] = [];

  if (!order.recipient_name?.trim()) {
    missingFields.push('nguoi nhan');
  }
  if (!order.recipient_phone?.trim()) {
    missingFields.push('so dien thoai');
  }
  if (!order.shipping_address?.trim()) {
    missingFields.push('dia chi giao hang');
  }
  if (order.payment_method !== 'cod' && order.payment_method !== 'online') {
    missingFields.push('phuong thuc thanh toan');
  }

  return missingFields;
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const connection = await db.getConnection();

  try {
    const { id } = await params;
    const orderId = parseId(id);
    const payload = validateOrderUpdate(await request.json());

    await Promise.all([ensureOrderColumns(), ensureOrderItemsTable()]);

    const [hasRecipientName, hasRecipientPhone, hasShippingAddress, hasNote, hasPaymentMethod, hasPaymentStatus, hasLegacyToyId, hasOrderCancelRestoreTrigger] = await Promise.all([
      hasTableColumn('orders', 'recipient_name'),
      hasTableColumn('orders', 'recipient_phone'),
      hasTableColumn('orders', 'shipping_address'),
      hasTableColumn('orders', 'note'),
      hasTableColumn('orders', 'payment_method'),
      hasTableColumn('orders', 'payment_status'),
      hasTableColumn('orders', 'toy_id'),
      hasTrigger(TRIGGER_NAMES.ordersAfterUpdateCancelledRestoreStock),
    ]);

    await connection.beginTransaction();

    let currentOrder: OrderUpdateRow | undefined;

    if (payload.status !== undefined) {
      const [orderRows] = await connection.query<OrderUpdateRow[]>(
        `
          SELECT
            id,
            status,
            ${hasRecipientName ? 'recipient_name' : '""'} as recipient_name,
            ${hasRecipientPhone ? 'recipient_phone' : '""'} as recipient_phone,
            ${hasShippingAddress ? 'shipping_address' : '""'} as shipping_address,
            ${hasPaymentMethod ? 'payment_method' : '"cod"'} as payment_method,
            ${hasLegacyToyId ? 'toy_id' : 'NULL'} as toy_id,
            ${hasLegacyToyId ? 'quantity' : '0'} as quantity
          FROM orders
          WHERE id = ?
          FOR UPDATE
        `,
        [orderId]
      );

      currentOrder = orderRows[0];

      if (!currentOrder) {
        throw new ApiError('Khong tim thay don hang', 404);
      }

      const effectiveOrder = {
        ...currentOrder,
        recipient_name: payload.recipient_name ?? currentOrder.recipient_name,
        recipient_phone: payload.recipient_phone ?? currentOrder.recipient_phone,
        shipping_address: payload.shipping_address ?? currentOrder.shipping_address,
      };
      const missingPaymentFields = getMissingPaymentFields(effectiveOrder);

      if (payload.status === 'Completed') {
        if (currentOrder.status !== 'Pending') {
          throw new ApiError('Chi co the hoan thanh don dang cho xu ly', 400);
        }

        if (missingPaymentFields.length > 0) {
          throw new ApiError(
            `Khong the hoan thanh don hang khi con thieu: ${missingPaymentFields.join(', ')}`,
            400
          );
        }
      }

      if (payload.status === 'Cancelled') {
        if (currentOrder.status !== 'Pending') {
          throw new ApiError('Chi co the huy don dang cho xu ly', 400);
        }

        if (missingPaymentFields.length === 0) {
          throw new ApiError(
            'Chi duoc huy don khi don hang thieu thong tin thanh toan bat buoc (khong tinh ghi chu)',
            400
          );
        }
      }
    }

    const updates: string[] = [];
    const values: Array<string | number> = [];

    if (payload.status !== undefined) {
      updates.push('status = ?');
      values.push(payload.status);
    }
    if (payload.recipient_name !== undefined && hasRecipientName) {
      updates.push('recipient_name = ?');
      values.push(payload.recipient_name);
    }
    if (payload.recipient_phone !== undefined && hasRecipientPhone) {
      updates.push('recipient_phone = ?');
      values.push(payload.recipient_phone);
    }
    if (payload.shipping_address !== undefined && hasShippingAddress) {
      updates.push('shipping_address = ?');
      values.push(payload.shipping_address);
    }
    if (payload.note !== undefined && hasNote) {
      updates.push('note = ?');
      values.push(payload.note);
    }
    if (payload.payment_status !== undefined && hasPaymentStatus) {
      updates.push('payment_status = ?');
      values.push(payload.payment_status);
    }

    if (updates.length === 0) {
      throw new ApiError('Khong co truong hop le de cap nhat', 400);
    }

    values.push(orderId);

    const [result] = await connection.execute<DbResult>(
      `UPDATE orders SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    if (result.affectedRows === 0) {
      throw new ApiError('Khong tim thay don hang', 404);
    }

    if (payload.status === 'Cancelled' && currentOrder && !hasOrderCancelRestoreTrigger) {
      const [orderItems] = await connection.query<OrderStockRow[]>(
        'SELECT toy_id, quantity FROM order_items WHERE order_id = ?',
        [orderId]
      );

      if (orderItems.length > 0) {
        for (const item of orderItems) {
          await connection.execute('UPDATE toys SET stock = stock + ? WHERE id = ?', [
            Number(item.quantity),
            Number(item.toy_id),
          ]);
        }
      } else if (hasLegacyToyId && currentOrder.toy_id) {
        await connection.execute('UPDATE toys SET stock = stock + ? WHERE id = ?', [
          Number(currentOrder.quantity),
          Number(currentOrder.toy_id),
        ]);
      }
    }

    await connection.commit();

    return ok({
      message: payload.status === 'Cancelled' ? 'Huy don hang thanh cong' : 'Cap nhat thanh cong',
    });
  } catch (error) {
    await connection.rollback();
    return handleError(error);
  } finally {
    connection.release();
  }
}
