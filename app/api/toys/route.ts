import { db, DbResult, DbRow } from '@/lib/db';
import { handleError, ok } from '@/lib/http';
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

async function selectToys() {
  await ensureToyColumns();
  const hasDescription = await hasTableColumn('toys', 'description');
  const descriptionSelect = hasDescription ? 'description' : '"" as description';

  const [rows] = await db.query<ToyRow[]>(
    `SELECT id, name, category, main_category, age_group, ${descriptionSelect}, price, stock, imageUrl, created_at FROM toys ORDER BY id DESC`
  );

  return rows;
}

export async function GET() {
  try {
    return ok(await selectToys());
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const payload = validateToy(await request.json());
    await ensureToyColumns();
    const hasDescription = await hasTableColumn('toys', 'description');

    const [result] = hasDescription
      ? await db.execute<DbResult>(
          'INSERT INTO toys (name, category, main_category, age_group, description, price, stock, imageUrl) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          [
            payload.name,
            payload.category,
            payload.main_category,
            payload.age_group,
            payload.description,
            payload.price,
            payload.stock,
            payload.imageUrl,
          ]
        )
      : await db.execute<DbResult>(
          'INSERT INTO toys (name, category, main_category, age_group, price, stock, imageUrl) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [
            payload.name,
            payload.category,
            payload.main_category,
            payload.age_group,
            payload.price,
            payload.stock,
            payload.imageUrl,
          ]
        );

    const rows = await selectToys();
    return ok(rows.find((row) => row.id === result.insertId), 201);
  } catch (error) {
    return handleError(error);
  }
}
