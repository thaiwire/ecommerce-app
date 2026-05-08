import mysql, { type ExecuteValues } from 'mysql2/promise';

const sslConfig = process.env.DB_SSL === 'true'
  ? { ssl: { rejectUnauthorized: true, minVersion: 'TLSv1.2' as const } }
  : {};

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'ecommerce',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  ...sslConfig,
});

export async function query<T = unknown>(sql: string, params?: ExecuteValues): Promise<T> {
  const [rows] = await pool.execute(sql, params);
  return rows as T;
}

export async function getConnection() {
  return pool.getConnection();
}

export default pool;
