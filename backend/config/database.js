const mysql = require('mysql2/promise');
require('dotenv').config();

const dbConfig = {
  host: '127.0.0.1',
  port: parseInt(process.env.DB_PORT, 10) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'gotrip_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
  connectTimeout: 10000,
};

const pool = mysql.createPool(dbConfig);

// Test connection on startup
const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log('✅ MySQL Database connected successfully');
    console.log(`   Host: ${dbConfig.host}:${dbConfig.port} | DB: ${dbConfig.database}`);
    connection.release();
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    console.error('   Check: DB_HOST, DB_PORT, DB_USER, DB_PASSWORD in .env');
    process.exit(1);
  }
};

module.exports = { pool, testConnection };
