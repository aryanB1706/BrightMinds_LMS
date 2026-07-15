const db = require('./db');
const initDb = require('./initDb');
const bcrypt = require('bcrypt');

const seedUser = async () => {
  const firstName = 'Rahul';
  const lastName = 'Kumar';
  const email = 'rahul.kumar@example.com';
  const password = 'Password@123';
  const role = 'teacher';

  try {
    // 0. Ensure tables exist
    console.log('Ensuring tables exist...');
    await initDb();

    // 1. Hash the password with bcrypt (12 rounds as used in authController)
    const saltRounds = 12;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // 2. Delete existing user with same email if exists
    await db.query('DELETE FROM users WHERE email = $1', [email]);

    // 3. Insert the new user with last_login as NULL (to trigger the forced password change)
    const insertQuery = `
      INSERT INTO users (first_name, last_name, email, role, password_hash, last_login, must_change_password)
      VALUES ($1, $2, $3, $4, $5, NULL, TRUE)
      RETURNING *;
    `;
    const result = await db.query(insertQuery, [firstName, lastName, email, role, passwordHash]);
    console.log('User inserted successfully:', result.rows[0]);
    
    console.log('\n======================================================');
    console.log('--- TEST USER LOGIN DETAILS ---');
    console.log(`Username (in app login): ${firstName.toLowerCase()}.${lastName.toLowerCase()}`);
    console.log(`Password: ${password}`);
    console.log(`Email: ${email}`);
    console.log('======================================================\n');
  } catch (error) {
    console.error('Error seeding user:', error);
  } finally {
    process.exit();
  }
};

if (require.main === module) {
  seedUser();
}

module.exports = seedUser;
