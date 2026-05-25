import { neon } from '@neondatabase/serverless';
import bcrypt from 'bcryptjs';

const sql = neon(process.env.DATABASE_URL!);

const users = [
  { username: 'mohammad', password: 'coast2026!', displayName: 'Mohammad' },
  { username: 'friend1', password: 'coast2026!', displayName: 'Friend 1' },
  { username: 'friend2', password: 'coast2026!', displayName: 'Friend 2' },
];

async function seed() {
  for (const u of users) {
    const hash = await bcrypt.hash(u.password, 12);
    await sql`
      INSERT INTO users (username, password_hash, display_name)
      VALUES (${u.username}, ${hash}, ${u.displayName})
      ON CONFLICT (username) DO UPDATE SET password_hash = ${hash}, display_name = ${u.displayName}
    `;
    console.log(`Seeded user: ${u.username}`);
  }
  console.log('Done.');
}

seed().catch(console.error);
