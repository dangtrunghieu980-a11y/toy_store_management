/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");

const root = path.resolve(__dirname, "..");

function readEnv() {
  const envPath = path.join(root, ".env.local");
  const env = {};

  if (!fs.existsSync(envPath)) {
    return env;
  }

  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const index = trimmed.indexOf("=");
    if (index === -1) continue;
    env[trimmed.slice(0, index)] = trimmed.slice(index + 1);
  }

  return env;
}

function splitSql(sql) {
  let delimiter = ";";
  let buffer = "";
  const statements = [];

  for (const line of sql.split(/\r?\n/)) {
    const delimiterMatch = line.match(/^\s*DELIMITER\s+(.+?)\s*$/i);
    if (delimiterMatch) {
      delimiter = delimiterMatch[1];
      continue;
    }

    buffer += `${line}\n`;
    const trimmed = buffer.trimEnd();
    if (trimmed.endsWith(delimiter)) {
      const statement = trimmed.slice(0, -delimiter.length).trim();
      if (statement) statements.push(statement);
      buffer = "";
    }
  }

  const tail = buffer.trim();
  if (tail) statements.push(tail);

  return statements;
}

async function runSqlFile(connection, filePath) {
  const sql = fs.readFileSync(filePath, "utf8");
  const statements = splitSql(sql);

  for (const statement of statements) {
    await connection.query(statement);
  }

  console.log(`Imported ${path.relative(root, filePath)} (${statements.length} statements)`);
}

async function main() {
  const env = readEnv();
  const connection = await mysql.createConnection({
    host: env.DB_HOST || "127.0.0.1",
    port: Number(env.DB_PORT || 3306),
    user: env.DB_USER || "root",
    password: env.DB_PASSWORD || "",
    multipleStatements: false,
  });

  try {
    await runSqlFile(connection, path.join(root, "database", "toy_store.sql"));
    await runSqlFile(connection, path.join(root, "database", "toy_store_triggers.sql"));

    const [tables] = await connection.query(
      "SELECT COUNT(*) AS count FROM information_schema.tables WHERE table_schema = ?",
      [env.DB_NAME || "toy_store"]
    );
    const [triggers] = await connection.query(
      "SELECT COUNT(*) AS count FROM information_schema.triggers WHERE trigger_schema = ?",
      [env.DB_NAME || "toy_store"]
    );

    console.log(`Database ${(env.DB_NAME || "toy_store")} has ${tables[0].count} tables and ${triggers[0].count} triggers`);
  } finally {
    await connection.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
