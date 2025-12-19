const mysql = require('mysql2/promise');
require('dotenv').config();

/**
 * Drops and recreates the database
 */
async function resetDatabase() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USERNAME || 'root',
    password: process.env.DB_PASSWORD || ''
  });

  try {
    const dbName = process.env.DB_DATABASE || 'ekksaath_dev';

    console.log(`Dropping database: ${dbName}...`);
    await connection.query(`DROP DATABASE IF EXISTS \`${dbName}\`;`);
    console.log(`✅ Database '${dbName}' dropped!`);

    console.log(`Creating database: ${dbName}...`);
    await connection.query(`CREATE DATABASE \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
    console.log(`✅ Database '${dbName}' created successfully!`);

    // Create test database too
    const testDbName = process.env.DB_DATABASE_TEST || 'ekksaath_test';
    await connection.query(`DROP DATABASE IF EXISTS \`${testDbName}\`;`);
    await connection.query(`CREATE DATABASE \`${testDbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
    console.log(`✅ Test database '${testDbName}' created successfully!`);

  } catch (error) {
    console.error('❌ Error resetting database:', error.message);
    process.exit(1);
  } finally {
    await connection.end();
  }
}

resetDatabase();
