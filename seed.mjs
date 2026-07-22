import mysql from 'mysql2/promise';
import fs from 'fs/promises';

async function seed() {
  try {
    const connection = await mysql.createConnection({
      host: '127.0.0.1',
      user: 'root',
      password: '',
      multipleStatements: true
    });

    const sql = await fs.readFile('./database/toy_store.sql', 'utf8');
    await connection.query(sql);
    console.log("Đã cập nhật dữ liệu thành công vào MySQL!");
    await connection.end();
  } catch (error) {
    console.error("Lỗi khi cập nhật dữ liệu:", error);
  }
}

seed();
