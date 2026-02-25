import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL error:', err);
  process.exit(-1);
});

// Test connectivity on startup
pool.connect((err, client, release) => {
  if (err) {
    console.error('❌  Cannot connect to PostgreSQL:', err.message);
    console.error('    Make sure Docker is running: docker compose up -d');
  } else {
    console.log('✅  PostgreSQL connected');
    release();
  }
});

export default pool;
