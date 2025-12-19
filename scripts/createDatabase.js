const mysql = require('mysql2/promise');
require('dotenv').config();

/**
 * Creates the database if it doesn't exist
 */
async function createDatabase() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USERNAME || 'root',
    password: process.env.DB_PASSWORD || ''
  });

  try {
    const dbName = process.env.DB_DATABASE || 'ekksaath_dev';

    console.log(`Creating database: ${dbName}...`);
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
    console.log(`✅ Database '${dbName}' created successfully!`);

    // Create test database too
    const testDbName = process.env.DB_DATABASE_TEST || 'ekksaath_test';
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${testDbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
    console.log(`✅ Test database '${testDbName}' created successfully!`);

  } catch (error) {
    console.error('❌ Error creating database:', error.message);
    process.exit(1);
  } finally {
    await connection.end();
  }
}

createDatabase();
