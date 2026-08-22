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

    -- Assessment sessions (for term/year tracking)
    CREATE TABLE IF NOT EXISTS assessment_sessions (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      student_id UUID REFERENCES students(id) ON DELETE CASCADE NOT NULL,
      teacher_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
      class_name VARCHAR(50),
      section VARCHAR(10),
      term VARCHAR(50) NOT NULL,
      academic_year VARCHAR(20) NOT NULL,
      status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'submitted')),
      submitted_at TIMESTAMP,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    );

    -- Individual rubric scores (35 rows per session)
    CREATE TABLE IF NOT EXISTS rubric_scores (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      session_id UUID REFERENCES assessment_sessions(id) ON DELETE CASCADE NOT NULL,
      rubric_id INTEGER NOT NULL CHECK (rubric_id BETWEEN 1 AND 35),
      skill_area VARCHAR(50) NOT NULL,
      rubric_question TEXT NOT NULL,
      score INTEGER CHECK (score BETWEEN 1 AND 10),
      created_at TIMESTAMP DEFAULT NOW()
    );

    -- Computed skill area scores (7 rows per session)
    CREATE TABLE IF NOT EXISTS skill_area_scores (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      session_id UUID REFERENCES assessment_sessions(id) ON DELETE CASCADE NOT NULL,
      skill_area VARCHAR(50) NOT NULL,
      computed_score NUMERIC(4,1),
      remarks TEXT,
      created_at TIMESTAMP DEFAULT NOW()
    );

    -- Summary reports
    CREATE TABLE IF NOT EXISTS summary_reports (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      session_id UUID REFERENCES assessment_sessions(id) ON DELETE CASCADE NOT NULL,
      student_id UUID REFERENCES students(id) ON DELETE CASCADE NOT NULL,
      strengths TEXT,
      improvements TEXT,
      recommendations TEXT,
      report_status VARCHAR(20) DEFAULT 'draft' CHECK (report_status IN ('draft', 'final', 'approved')),
      pdf_url TEXT,
      generated_at TIMESTAMP DEFAULT NOW()
    );

    -- Add pdf_url and report_status columns to existing summary_reports tables
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'summary_reports' AND column_name = 'pdf_url'
      ) THEN
        ALTER TABLE summary_reports ADD COLUMN pdf_url TEXT;
      END IF;
      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'summary_reports' AND column_name = 'report_status'
      ) THEN
        ALTER TABLE summary_reports ADD COLUMN report_status VARCHAR(20) DEFAULT 'draft';
      END IF;
    END $$;

    -- Classes table for backend persistence
    CREATE TABLE IF NOT EXISTS classes (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      school_id UUID REFERENCES schools(id) ON DELETE CASCADE,
      grade VARCHAR(50) NOT NULL,
      section VARCHAR(50) NOT NULL,
      teacher_id UUID REFERENCES users(id) ON DELETE SET NULL,
      academic_year VARCHAR(20),
      created_at TIMESTAMP DEFAULT NOW(),
      UNIQUE(school_id, grade, section, academic_year)
    );

    -- Unique constraint: one draft per student per term per year
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_indexes 
        WHERE indexname = 'uq_student_term_year_draft'
      ) THEN
        CREATE UNIQUE INDEX uq_student_term_year_draft 
        ON assessment_sessions (student_id, teacher_id, term, academic_year) 
        WHERE status = 'draft';
      END IF;
    END $$;

    -- Resources table for facilitation tools (Role Plays, Games, Simulations, Quizzes)
    CREATE TABLE IF NOT EXISTS resources (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      title VARCHAR(255) NOT NULL,
      type VARCHAR(20) NOT NULL CHECK (type IN ('role_play', 'game', 'simulation', 'quiz')),
      description TEXT,
      grade VARCHAR(50),
      skill_area VARCHAR(50),
      pdf_url TEXT,
      uploaded_by UUID REFERENCES users(id) ON DELETE SET NULL,
      is_active BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMP DEFAULT NOW()
    );

    -- Add class_name and gender columns to students if not present
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'students' AND column_name = 'gender'
      ) THEN
        ALTER TABLE students ADD COLUMN gender VARCHAR(10);
      END IF;
      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'students' AND column_name = 'parent_email'
      ) THEN
        ALTER TABLE students ADD COLUMN parent_email VARCHAR(255);
      END IF;
    END $$;

    -- Password reset / password-creation tokens
    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
      token_hash VARCHAR(255) NOT NULL,
      expires_at TIMESTAMP NOT NULL,
      used_at TIMESTAMP,
      created_at TIMESTAMP DEFAULT NOW()
    );

    -- Content library: grade-wise PDF workbooks
    CREATE TABLE IF NOT EXISTS content_library (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      grade INTEGER NOT NULL,
      title VARCHAR(255) NOT NULL,
      term VARCHAR(50),
      module_number VARCHAR(50),
      description TEXT,
      pdf_url TEXT,
      file_name VARCHAR(255),
      uploaded_by UUID REFERENCES users(id) ON DELETE SET NULL,
      uploaded_at TIMESTAMP DEFAULT NOW(),
      is_active BOOLEAN DEFAULT TRUE
    );

    -- Important links (curated external resources)
    CREATE TABLE IF NOT EXISTS important_links (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      title VARCHAR(255) NOT NULL,
      url TEXT NOT NULL,
      category VARCHAR(50),
      grade_tag VARCHAR(50),
      skill_tag VARCHAR(50),
      added_by UUID REFERENCES users(id) ON DELETE SET NULL,
      added_at TIMESTAMP DEFAULT NOW(),
      is_active BOOLEAN DEFAULT TRUE
    );

    -- Queries (Reach Out page)
    CREATE TABLE IF NOT EXISTS queries (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      user_id UUID REFERENCES users(id) ON DELETE SET NULL,
      subject VARCHAR(255) NOT NULL,
      message TEXT NOT NULL,
      status VARCHAR(20) DEFAULT 'new' CHECK (status IN ('new', 'in_progress', 'resolved')),
      created_at TIMESTAMP DEFAULT NOW(),
      resolved_at TIMESTAMP
    );

    -- Key personnel contact details (Reach Out page)
    CREATE TABLE IF NOT EXISTS contacts (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      name VARCHAR(255) NOT NULL,
      designation VARCHAR(255),
      email VARCHAR(255),
      phone VARCHAR(50),
      sort_order INTEGER DEFAULT 0,
      is_active BOOLEAN DEFAULT TRUE
    );

    -- App settings (survey URL etc.)
    CREATE TABLE IF NOT EXISTS app_settings (
      key VARCHAR(100) PRIMARY KEY,
      value TEXT,
      updated_by UUID REFERENCES users(id) ON DELETE SET NULL,
      updated_at TIMESTAMP DEFAULT NOW()
    );

    -- Activity logs — central audit trail for Admin Activity Panel
    CREATE TABLE IF NOT EXISTS activity_logs (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      actor_id UUID REFERENCES users(id) ON DELETE SET NULL,
      actor_name VARCHAR(255),
      actor_role VARCHAR(50),
      action VARCHAR(50) NOT NULL,
      entity_type VARCHAR(50) NOT NULL,
      entity_id VARCHAR(100),
      entity_name VARCHAR(255),
      description TEXT NOT NULL,
      metadata JSONB DEFAULT '{}'::jsonb,
      created_at TIMESTAMP DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_activity_created_at ON activity_logs(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_activity_entity_type ON activity_logs(entity_type);
    CREATE INDEX IF NOT EXISTS idx_activity_action ON activity_logs(action);
    CREATE INDEX IF NOT EXISTS idx_activity_actor ON activity_logs(actor_id);
  `;

  try {
    console.log('Initializing database schema...');
    await db.query(schemaSql);

    // Seed default reach-out contacts if the table is empty
    const contactsQuery = await db.query('SELECT COUNT(*)::int AS count FROM contacts');
    if (contactsQuery.rows[0].count === 0) {
      await db.query(`
        INSERT INTO contacts (name, designation, email, phone, sort_order) VALUES
        ('Ascendia Global Support', 'Programme Coordinator', 'support@ascendiaglobal.org', '+91 98765 43210', 1),
        ('Resilient Minds Desk', 'Programme Manager', 'programmes@ascendiaglobal.org', '+91 99887 76655', 2),
        ('Teacher Facilitation Cell', 'Teacher Support', 'teachers@ascendiaglobal.org', '+91 91234 56780', 3)
        ON CONFLICT DO NOTHING;
      `);
      console.log('Seeded default Reach Out contacts.');
    }

    // Seed default survey config if not present
    await db.query(`
      INSERT INTO app_settings (key, value) VALUES ('survey_google_form_url', '')
      ON CONFLICT (key) DO NOTHING;
    `);

    // Seed demo resources (facilitator guides) if the table is empty
    const resourcesQuery = await db.query('SELECT COUNT(*)::int AS count FROM resources');
    if (resourcesQuery.rows[0].count === 0) {
      await db.query(`
        INSERT INTO resources (title, type, description, grade, skill_area) VALUES
        ('Conflict Resolution Role Play — Grade 5', 'role_play', 'Students enact a playground dispute and practise mediation steps using the "STOP-THINK-ACT" framework. Includes facilitator script and debrief questions.', 'Grade 5', 'collaboration'),
        ('Active Listening Skits — Grade 4', 'role_play', 'Pairs of students perform short skits demonstrating good vs poor listening. Facilitator guide with observation checklist included.', 'Grade 4', 'communication'),
        ('Empathy Walk — Grade 6', 'role_play', 'Students role-play characters from different backgrounds to build perspective-taking skills. Includes reflection journal template.', 'Grade 6', 'emotionalAgility'),
        ('Collaboration Tower Challenge — Grade 5', 'game', 'Teams compete to build the tallest tower using limited materials. Teaches resource sharing, planning, and collective problem-solving.', 'Grade 5', 'collaboration'),
        ('Communication Bingo — Grade 4', 'game', 'Bingo cards with communication challenges (e.g. "Give a compliment", "Ask a follow-up question"). First to complete wins.', 'Grade 4', 'communication'),
        ('Critical Thinking Puzzle Race — Grade 7', 'game', 'Teams solve a series of logic puzzles and riddles against the clock. Develops analytical reasoning and team coordination.', 'Grade 7', 'criticalThinking'),
        ('Mindfulness Breathing Simulation — Grade 5', 'simulation', 'Guided audio simulation taking students through a 5-minute mindful breathing exercise. Includes pre-post reflection sheet.', 'Grade 5', 'mindfulness'),
        ('Emotional Regulation Scenario — Grade 6', 'simulation', 'Interactive simulation where students navigate emotionally challenging situations and choose regulated responses.', 'Grade 6', 'emotionalAgility'),
        ('Self-Learning Goal Planner — Grade 7', 'simulation', 'Students simulate planning a self-directed learning project: setting goals, identifying resources, and tracking progress.', 'Grade 7', 'selfLearning'),
        ('Communication Skills Quiz — Grade 4', 'quiz', '10-question quiz covering verbal/non-verbal communication, active listening, and audience awareness. Answer key included.', 'Grade 4', 'communication'),
        ('Critical Thinking Diagnostic — Grade 6', 'quiz', '15-question diagnostic covering logical reasoning, evidence evaluation, and assumption identification. With marking scheme.', 'Grade 6', 'criticalThinking'),
        ('Collaboration Self-Assessment — Grade 5', 'quiz', 'Student self-assessment quiz with 12 scenarios measuring teamwork, respect, and conflict-resolution tendencies.', 'Grade 5', 'collaboration')
        ON CONFLICT DO NOTHING;
      `);
      console.log('Seeded demo resources.');
    }

    // Seed demo important links if the table is empty
    const linksQuery = await db.query('SELECT COUNT(*)::int AS count FROM important_links');
    if (linksQuery.rows[0].count === 0) {
      await db.query(`
        INSERT INTO important_links (title, url, category, grade_tag, skill_tag) VALUES
        ('TED-Ed — The power of believing that you can improve', 'https://www.youtube.com/watch?v=XLeUvZvKAR0', 'talks', '', 'selfLearning'),
        ('NEP 2020 Policy Document', 'https://www.education.gov.in/sites/upload_files/mhrd/files/NEP_Final_English_0.pdf', 'curriculum', '', ''),
        ('Khan Academy — Early Math', 'https://www.khanacademy.org/math/early-math', 'games', 'Grade 3', ''),
        ('StoryWeaver — Free multilingual storybooks', 'https://storyweaver.org.in', 'videos', 'Grade 3', 'communication'),
        ('Headspace — Guided breathing for kids', 'https://www.headspace.com/kids', 'mindfulness', '', 'mindfulness'),
        ('Talk to Me — Active listening practice', 'https://www.losel.es/active-listening', 'talks', '', 'communication'),
        ('Google CS First — Creative coding projects', 'https://csfirst.withgoogle.com', 'games', 'Grade 6', 'creativity'),
        ('PBS — Curious George games', 'https://pbskids.org/curiousgeorge', 'games', 'Grade 3', 'criticalThinking')
        ON CONFLICT DO NOTHING;
      `);
      console.log('Seeded demo important links.');
    }

    console.log('Database tables initialized successfully (or already existed).');
  } catch (error) {
    console.error('Error initializing database tables:', error.message);
    throw error;
  }
};

module.exports = initDb;
