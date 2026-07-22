import mysql, { Pool, ResultSetHeader, RowDataPacket } from 'mysql2/promise';

declare global {
  var mysqlPool: Pool | undefined;
}

function getPool() {
  if (!global.mysqlPool) {
    global.mysqlPool = mysql.createPool({
      host: process.env.DB_HOST || '127.0.0.1',
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'toy_store',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      namedPlaceholders: true,
    });
  }

  return global.mysqlPool;
}

export const db = getPool();
export type DbRow = RowDataPacket;
export type DbResult = ResultSetHeader;
