import pg from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

pool.query('SELECT 1', (err, res) => {
  if (err) {
    console.error('Connection error:', err.message);
  } else {
    console.log('✅ Database connected successfully');
  }
  pool.end();
});