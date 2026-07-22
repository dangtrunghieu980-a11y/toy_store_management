import { NextResponse } from 'next/server';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export function ok(data: unknown, status = 200) {
  return NextResponse.json(data, { status });
}

export function fail(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export function handleError(error: unknown) {
  if (error instanceof ApiError) {
    return fail(error.message, error.status);
  }

  console.error(error);
  return fail('Lỗi máy chủ nội bộ', 500);
}

export function parseId(value: string) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError('ID không hợp lệ', 400);
  }
  return id;
}
