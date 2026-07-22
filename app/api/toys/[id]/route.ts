import { db, DbResult, DbRow } from '@/lib/db';
import { ApiError, handleError, ok, parseId } from '@/lib/http';
import { ensureToyColumns, hasTableColumn } from '@/lib/schema';
import { validateToy } from '@/lib/validators';

interface ToyRow extends DbRow {
  id: number;
  name: string;
  category: string;
  main_category: string;
  age_group: string;
  description: string;
  price: number;
  stock: number;
  imageUrl: string;
  created_at: string;
}

async function findToy(id: number) {
  await ensureToyColumns();
  const hasDescription = await hasTableColumn('toys', 'description');
  const descriptionSelect = hasDescription ? 'description' : '"" as description';

  const [rows] = await db.query<ToyRow[]>(
    `SELECT id, name, category, main_category, age_group, ${descriptionSelect}, price, stock, imageUrl, created_at FROM toys WHERE id = ?`,
    [id]
  );

  if (!rows[0]) {
    throw new ApiError('Không tìm thấy sản phẩm', 404);
  }

  return rows[0];
}

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    return ok(await findToy(parseId(id)));
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const toyId = parseId(id);
    const payload = validateToy(await request.json());
    await ensureToyColumns();
    const hasDescription = await hasTableColumn('toys', 'description');

    const [result] = hasDescription
      ? await db.execute<DbResult>(
          'UPDATE toys SET name = ?, category = ?, main_category = ?, age_group = ?, description = ?, price = ?, stock = ?, imageUrl = ? WHERE id = ?',
          [
            payload.name,
            payload.category,
            payload.main_category,
            payload.age_group,
            payload.description,
            payload.price,
            payload.stock,
            payload.imageUrl,
            toyId,
          ]
        )
      : await db.execute<DbResult>(
          'UPDATE toys SET name = ?, category = ?, main_category = ?, age_group = ?, price = ?, stock = ?, imageUrl = ? WHERE id = ?',
          [
            payload.name,
            payload.category,
            payload.main_category,
            payload.age_group,
            payload.price,
            payload.stock,
            payload.imageUrl,
            toyId,
          ]
        );

    if (result.affectedRows === 0) {
      throw new ApiError('Không tìm thấy sản phẩm', 404);
    }

    return ok(await findToy(toyId));
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const toyId = parseId(id);
    const [result] = await db.execute<DbResult>('DELETE FROM toys WHERE id = ?', [toyId]);

    if (result.affectedRows === 0) {
      throw new ApiError('Không tìm thấy sản phẩm', 404);
    }

    return new Response(null, { status: 204 });
  } catch (error) {
    return handleError(error);
  }
}
