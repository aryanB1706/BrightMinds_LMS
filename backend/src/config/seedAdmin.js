
const db = require('./db');
const initDb = require('./initDb');
const bcrypt = require('bcrypt');

const seedAdmin = async () => {
  const firstName = 'Admin';
  const lastName = 'User';
  const email = 'admin.user@example.com';
  const password = 'Password@123';
  const role = 'admin';

  try {
    // 0. Ensure tables exist
    console.log('Ensuring tables exist...');
    await initDb();

    // 1. Seed a default school if none exists
    const schoolCheck = await db.query('SELECT id FROM schools LIMIT 1');
    let schoolId = null;
    if (schoolCheck.rows.length === 0) {
      console.log('No schools found. Seeding a default school...');
      const insertSchool = `
        INSERT INTO schools (school_name, district, state, country)
        VALUES ('Government High School, Sector B', 'Sector B', 'State A', 'India')
        RETURNING id;
      `;
      const schoolResult = await db.query(insertSchool);
      schoolId = schoolResult.rows[0].id;
      console.log('School seeded with ID:', schoolId);
    } else {
      schoolId = schoolCheck.rows[0].id;
    }

    // 2. Hash the password with bcrypt (12 rounds)
    const saltRounds = 12;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // 3. Delete existing user with same email if exists
    await db.query('DELETE FROM users WHERE email = $1', [email]);

    // 4. Insert the new admin user
    const insertQuery = `
      INSERT INTO users (first_name, last_name, email, role, password_hash, school_id, last_login, must_change_password, is_active)
      VALUES ($1, $2, $3, $4, $5, $6, NULL, TRUE, TRUE)
      RETURNING *;
    `;
    const result = await db.query(insertQuery, [firstName, lastName, email, role, passwordHash, schoolId]);
    console.log('Admin user inserted successfully:', result.rows[0]);
    
    console.log('\n======================================================');
    console.log('--- TEST ADMIN LOGIN DETAILS ---');
    console.log(`Username (in app login): ${firstName.toLowerCase()}.${lastName.toLowerCase()}`);
    console.log(`Password: ${password}`);
    console.log(`Email: ${email}`);
    console.log('======================================================\n');
  } catch (error) {
    console.error('Error seeding admin user:', error);
  } finally {
    process.exit();
  }
};

if (require.main === module) {
  seedAdmin();
}

module.exports = seedAdmin;
