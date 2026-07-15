const db = require('./db');

const initDb = async () => {
  const schemaSql = `
    -- Enable UUID extension for generating UUIDs
    CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

    -- Create schools table first (without the admin_user_id foreign key constraint yet)
    CREATE TABLE IF NOT EXISTS schools (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      school_name VARCHAR(255) NOT NULL,
      district VARCHAR(255),
      state VARCHAR(255),
      country VARCHAR(255),
      admin_user_id UUID,
      created_at TIMESTAMP DEFAULT NOW()
    );

    -- Create users table (with school_id referencing schools table)
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      first_name VARCHAR(255) NOT NULL,
      last_name VARCHAR(255) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      phone VARCHAR(50),
      school_id UUID REFERENCES schools(id) ON DELETE SET NULL,
      designation VARCHAR(100),
      years_experience INTEGER,
      role VARCHAR(50) CHECK (role IN ('admin', 'teacher', 'student')),
      password_hash VARCHAR(255) NOT NULL,
      is_active BOOLEAN DEFAULT TRUE,
      failed_login_attempts INTEGER DEFAULT 0,
      account_locked_until TIMESTAMP,
      created_at TIMESTAMP DEFAULT NOW(),
      last_login TIMESTAMP,
      must_change_password BOOLEAN DEFAULT TRUE
    );

    -- Add the foreign key constraint to schools.admin_user_id referencing users.id
    -- Using a DO block to ensure idempotency and avoid "constraint already exists" errors
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'fk_schools_admin_user' AND table_name = 'schools'
      ) THEN
        ALTER TABLE schools 
        ADD CONSTRAINT fk_schools_admin_user 
        FOREIGN KEY (admin_user_id) REFERENCES users(id) ON DELETE SET NULL;
      END IF;
    END $$;

    -- Ensure must_change_password column exists on existing tables
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'users' AND column_name = 'must_change_password'
      ) THEN
        ALTER TABLE users ADD COLUMN must_change_password BOOLEAN DEFAULT TRUE;
      END IF;
    END $$;

    -- Create students table
    CREATE TABLE IF NOT EXISTS students (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      first_name VARCHAR(255) NOT NULL,
      last_name VARCHAR(255) NOT NULL,
      assigned_grade INTEGER NOT NULL,
      school_id UUID REFERENCES schools(id) ON DELETE SET NULL,
      created_at TIMESTAMP DEFAULT NOW()
    );

    -- Add city and principal columns to schools if not present
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'schools' AND column_name = 'city'
      ) THEN
        ALTER TABLE schools ADD COLUMN city VARCHAR(255);
      END IF;
      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'schools' AND column_name = 'principal'
      ) THEN
        ALTER TABLE schools ADD COLUMN principal VARCHAR(255);
      END IF;
    END $$;

    -- Add assigned_grade column to users if not present (for teachers)
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'users' AND column_name = 'assigned_grade'
      ) THEN
        ALTER TABLE users ADD COLUMN assigned_grade INTEGER;
      END IF;
    END $$;

    -- Add roll_no and section columns to students if not present
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'students' AND column_name = 'roll_no'
      ) THEN
        ALTER TABLE students ADD COLUMN roll_no VARCHAR(50);
      END IF;
      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'students' AND column_name = 'section'
      ) THEN
        ALTER TABLE students ADD COLUMN section VARCHAR(5);
      END IF;
    END $$;

    -- Create rubric_assessments table
    CREATE TABLE IF NOT EXISTS rubric_assessments (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      student_id UUID REFERENCES students(id) ON DELETE CASCADE NOT NULL,
      teacher_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
      skill_1_score INTEGER CHECK (skill_1_score BETWEEN 1 AND 5) NOT NULL,
      skill_2_score INTEGER CHECK (skill_2_score BETWEEN 1 AND 5) NOT NULL,
      skill_3_score INTEGER CHECK (skill_3_score BETWEEN 1 AND 5) NOT NULL,
      skill_4_score INTEGER CHECK (skill_4_score BETWEEN 1 AND 5) NOT NULL,
      is_locked BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    );

    -- Create survey_responses table
    CREATE TABLE IF NOT EXISTS survey_responses (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
      survey_phase VARCHAR(10) CHECK (survey_phase IN ('PRE', 'POST')) NOT NULL,
      payload_json JSONB NOT NULL,
      submitted_at TIMESTAMP DEFAULT NOW()
    );
  `;

  try {
    console.log('Initializing database schema...');
    await db.query(schemaSql);
    console.log('Database tables initialized successfully (or already existed).');
  } catch (error) {
    console.error('Error initializing database tables:', error.message);
    throw error;
  }
};

module.exports = initDb;
