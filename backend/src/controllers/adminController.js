const bcrypt = require('bcrypt');
const db = require('../config/db');
const { logFromReq } = require('../services/activityService');

/**
 * GET /api/admin/teachers
 * Retrieve all teachers joined with their school name
 */
const getTeachers = async (req, res) => {
  try {
    const query = `
      SELECT u.id, u.first_name, u.last_name, u.email, u.is_active, u.assigned_grade, s.school_name, u.school_id
      FROM users u 
      LEFT JOIN schools s ON u.school_id = s.id 
      WHERE u.role = 'teacher' 
      ORDER BY u.created_at DESC;
    `;
    const result = await db.query(query);
    
    // Add computed username to the response objects
    const teachers = result.rows.map(u => ({
      ...u,
      username: `${u.first_name.toLowerCase()}.${u.last_name.toLowerCase()}`
    }));

    return res.status(200).json(teachers);
  } catch (error) {
    console.error('Error in getTeachers:', error.message);
    return res.status(500).json({ error: 'Internal server error retrieving teacher roster.' });
  }
};

/**
 * POST /api/admin/teachers
 * Create a new teacher account
 */
const createTeacher = async (req, res) => {
  const { firstName, lastName, email, schoolId, grade } = req.body;

  if (!firstName || !lastName || !email) {
    return res.status(400).json({ error: 'First name, last name, and email are required.' });
  }

  try {
    // Check if email already exists
    const checkEmail = await db.query('SELECT id FROM users WHERE email = LOWER($1)', [email.trim().toLowerCase()]);
    if (checkEmail.rows.length > 0) {
      return res.status(400).json({ error: 'A user with this email ID already exists.' });
    }

    // Default password 'Welcome123!' hashed with cost factor 12
    const defaultPassword = 'Welcome123!';
    const saltRounds = 12;
    const passwordHash = await bcrypt.hash(defaultPassword, saltRounds);

    // Resolve school UUID or set to null
    const schoolUuid = schoolId ? schoolId : null;

    // Parse grade from "Grade X" to integer X
    const parsedGrade = grade ? parseInt(grade.toString().replace(/\D/g, ''), 10) : null;

    const query = `
      INSERT INTO users (first_name, last_name, email, school_id, assigned_grade, role, password_hash, must_change_password, is_active)
      VALUES ($1, $2, LOWER($3), $4, $5, 'teacher', $6, TRUE, TRUE)
      RETURNING id, first_name, last_name, email, school_id, assigned_grade, role, is_active, created_at;
    `;

    const result = await db.query(query, [
      firstName.trim(),
      lastName.trim(),
      email.trim(),
      schoolUuid,
      parsedGrade,
      passwordHash
    ]);

    const createdUser = result.rows[0];
    const userWithUsername = {
      ...createdUser,
      username: `${createdUser.first_name.toLowerCase()}.${createdUser.last_name.toLowerCase()}`
    };

    logFromReq(req, {
      action: 'created',
      entityType: 'teacher',
      entityId: createdUser.id,
      entityName: `${createdUser.first_name} ${createdUser.last_name}`,
      description: `Teacher "${createdUser.first_name} ${createdUser.last_name}" was added` + (parsedGrade ? ` for Grade ${parsedGrade}` : '') + (schoolUuid ? ` (school assigned)` : ''),
      metadata: { email: createdUser.email, schoolId: schoolUuid, grade: parsedGrade },
    });

    return res.status(201).json(userWithUsername);
  } catch (error) {
    console.error('Error in createTeacher:', error.message);
    return res.status(500).json({ error: 'Internal server error creating teacher account.' });
  }
};

/**
 * PUT /api/admin/teachers/:id
 * Update registered email or assigned school_id
 */
const updateTeacher = async (req, res) => {
  const { id } = req.params;
  const { email, schoolId, grade } = req.body;

  try {
    // Verify user is a teacher
    const checkUser = await db.query("SELECT id FROM users WHERE id = $1 AND role = 'teacher'", [id]);
    if (checkUser.rows.length === 0) {
      return res.status(404).json({ error: 'Teacher account not found.' });
    }

    // If email is provided, check if it's already used by another user
    if (email) {
      const checkEmail = await db.query(
        'SELECT id FROM users WHERE email = LOWER($1) AND id != $2',
        [email.trim().toLowerCase(), id]
      );
      if (checkEmail.rows.length > 0) {
        return res.status(400).json({ error: 'A user with this email ID already exists.' });
      }
    }

    const parsedGrade = grade ? parseInt(grade.toString().replace(/\D/g, ''), 10) : null;

    const query = `
      UPDATE users
      SET email = COALESCE($1, email),
          school_id = COALESCE($2, school_id),
          assigned_grade = COALESCE($3, assigned_grade)
      WHERE id = $4 AND role = 'teacher'
      RETURNING id, first_name, last_name, email, school_id, assigned_grade, role, is_active;
    `;

    const result = await db.query(query, [
      email ? email.trim().toLowerCase() : null,
      schoolId ? schoolId : null,
      parsedGrade,
      id
    ]);

    const updatedUser = result.rows[0];
    const userWithUsername = {
      ...updatedUser,
      username: `${updatedUser.first_name.toLowerCase()}.${updatedUser.last_name.toLowerCase()}`
    };

    logFromReq(req, {
      action: 'updated',
      entityType: 'teacher',
      entityId: id,
      entityName: `${updatedUser.first_name} ${updatedUser.last_name}`,
      description: `Teacher "${updatedUser.first_name} ${updatedUser.last_name}" details were updated`,
      metadata: { email: updatedUser.email, schoolId: updatedUser.school_id, grade: updatedUser.assigned_grade },
    });

    return res.status(200).json(userWithUsername);
  } catch (error) {
    console.error('Error in updateTeacher:', error.message);
    return res.status(500).json({ error: 'Internal server error updating teacher account.' });
  }
};

/**
 * PATCH /api/admin/teachers/:id/toggle-status
 * Toggle is_active status of a teacher
 */
const toggleTeacherStatus = async (req, res) => {
  const { id } = req.params;

  try {
    const query = `
      UPDATE users
      SET is_active = NOT is_active
      WHERE id = $1 AND role = 'teacher'
      RETURNING id, first_name, last_name, email, is_active;
    `;
    const result = await db.query(query, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Teacher account not found.' });
    }

    const toggledUser = result.rows[0];
    const userWithUsername = {
      ...toggledUser,
      username: `${toggledUser.first_name.toLowerCase()}.${toggledUser.last_name.toLowerCase()}`
    };

    logFromReq(req, {
      action: toggledUser.is_active ? 'activated' : 'deactivated',
      entityType: 'teacher',
      entityId: id,
      entityName: `${toggledUser.first_name} ${toggledUser.last_name}`,
      description: `Teacher "${toggledUser.first_name} ${toggledUser.last_name}" was ${toggledUser.is_active ? 'activated' : 'deactivated'}`,
      metadata: { isActive: toggledUser.is_active },
    });

    return res.status(200).json(userWithUsername);
  } catch (error) {
    console.error('Error in toggleTeacherStatus:', error.message);
    return res.status(500).json({ error: 'Internal server error toggling teacher status.' });
  }
};

/**
 * DELETE /api/admin/teachers/:id
 * Delete a teacher account permanently
 */
const deleteTeacher = async (req, res) => {
  const { id } = req.params;
  try {
    const check = await db.query("SELECT id FROM users WHERE id = $1 AND role = 'teacher'", [id]);
    if (check.rows.length === 0) {
      return res.status(404).json({ error: 'Teacher not found.' });
    }
    const delInfo = await db.query('SELECT first_name, last_name, email FROM users WHERE id = $1', [id]);
    await db.query('DELETE FROM users WHERE id = $1', [id]);
    if (delInfo.rows[0]) {
      logFromReq(req, {
        action: 'deleted',
        entityType: 'teacher',
        entityId: id,
        entityName: `${delInfo.rows[0].first_name} ${delInfo.rows[0].last_name}`,
        description: `Teacher "${delInfo.rows[0].first_name} ${delInfo.rows[0].last_name}" was removed from the system`,
        metadata: { email: delInfo.rows[0].email },
      });
    }
    return res.status(200).json({ message: 'Teacher deleted successfully.' });
  } catch (error) {
    console.error('Error in deleteTeacher:', error.message);
    return res.status(500).json({ error: 'Internal server error deleting teacher.' });
  }
};

/**
 * GET /api/admin/schools
 * Retrieve list of schools for selecting in options dropdown
 */
const getSchools = async (req, res) => {
  try {
    const query = 'SELECT id, school_name, city, principal, district, state FROM schools ORDER BY school_name ASC;';
    const result = await db.query(query);
    return res.status(200).json(result.rows);
  } catch (error) {
    console.error('Error in getSchools:', error.message);
    return res.status(500).json({ error: 'Internal server error retrieving school listings.' });
  }
};

/**
 * POST /api/admin/schools
 * Create a new school
 */
const createSchool = async (req, res) => {
  const { name, city, principal } = req.body;
  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'School name is required.' });
  }
  try {
    const query = `
      INSERT INTO schools (school_name, city, principal)
      VALUES ($1, $2, $3)
      RETURNING id, school_name, city, principal, created_at;
    `;
    const result = await db.query(query, [name.trim(), city?.trim() || null, principal?.trim() || null]);
    const school = result.rows[0];
    logFromReq(req, {
      action: 'created',
      entityType: 'school',
      entityId: school.id,
      entityName: school.school_name,
      description: `School "${school.school_name}" was added` + (school.city ? ` in ${school.city}` : ''),
      metadata: { city: school.city, principal: school.principal },
    });
    return res.status(201).json(school);
  } catch (error) {
    console.error('Error in createSchool:', error.message);
    return res.status(500).json({ error: 'Internal server error creating school.' });
  }
};

/**
 * PUT /api/admin/schools/:id
 * Update a school
 */
const updateSchool = async (req, res) => {
  const { id } = req.params;
  const { name, city, principal } = req.body;
  try {
    const check = await db.query('SELECT id FROM schools WHERE id = $1', [id]);
    if (check.rows.length === 0) {
      return res.status(404).json({ error: 'School not found.' });
    }
    const query = `
      UPDATE schools
      SET school_name = COALESCE($1, school_name),
          city = COALESCE($2, city),
          principal = COALESCE($3, principal)
      WHERE id = $4
      RETURNING id, school_name, city, principal;
    `;
    const result = await db.query(query, [
      name?.trim() || null,
      city?.trim() || null,
      principal?.trim() || null,
      id
    ]);
    const updated = result.rows[0];
    logFromReq(req, {
      action: 'updated',
      entityType: 'school',
      entityId: id,
      entityName: updated.school_name,
      description: `School "${updated.school_name}" details were updated`,
      metadata: { city: updated.city, principal: updated.principal },
    });
    return res.status(200).json(updated);
  } catch (error) {
    console.error('Error in updateSchool:', error.message);
    return res.status(500).json({ error: 'Internal server error updating school.' });
  }
};

/**
 * DELETE /api/admin/schools/:id
 * Delete a school (cascades to teachers and students via ON DELETE SET NULL)
 */
const deleteSchool = async (req, res) => {
  const { id } = req.params;
  try {
    const check = await db.query('SELECT id FROM schools WHERE id = $1', [id]);
    if (check.rows.length === 0) {
      return res.status(404).json({ error: 'School not found.' });
    }
    const schoolInfo = await db.query('SELECT school_name, city FROM schools WHERE id = $1', [id]);
    await db.query('DELETE FROM schools WHERE id = $1', [id]);
    if (schoolInfo.rows[0]) {
      logFromReq(req, {
        action: 'deleted',
        entityType: 'school',
        entityId: id,
        entityName: schoolInfo.rows[0].school_name,
        description: `School "${schoolInfo.rows[0].school_name}" was deleted`,
        metadata: { city: schoolInfo.rows[0].city },
      });
    }
    return res.status(200).json({ message: 'School deleted successfully.' });
  } catch (error) {
    console.error('Error in deleteSchool:', error.message);
    return res.status(500).json({ error: 'Internal server error deleting school.' });
  }
};

/**
 * GET /api/admin/students
 * Retrieve all students with school name
 */
const getStudents = async (req, res) => {
  try {
    const query = `
      SELECT s.id, s.first_name, s.last_name, s.roll_no, s.assigned_grade, s.section, s.school_id,
             sc.school_name
      FROM students s
      LEFT JOIN schools sc ON s.school_id = sc.id
      ORDER BY s.created_at DESC;
    `;
    const result = await db.query(query);
    return res.status(200).json(result.rows);
  } catch (error) {
    console.error('Error in getStudents:', error.message);
    return res.status(500).json({ error: 'Internal server error retrieving student roster.' });
  }
};

/**
 * POST /api/admin/students
 * Create a new student
 */
const createStudent = async (req, res) => {
  const { name, rollNo, schoolId, grade, section } = req.body;
  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Student name is required.' });
  }
  // Split full name into first_name and last_name
  const nameParts = name.trim().split(/\s+/);
  const firstName = nameParts[0];
  const lastName = nameParts.slice(1).join(' ') || firstName;
  const parsedGrade = parseInt(grade, 10);
  if (isNaN(parsedGrade)) {
    return res.status(400).json({ error: 'Valid grade is required.' });
  }
  try {
    const query = `
      INSERT INTO students (first_name, last_name, roll_no, assigned_grade, section, school_id)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, first_name, last_name, roll_no, assigned_grade, section, school_id, created_at;
    `;
    const result = await db.query(query, [
      firstName, lastName,
      rollNo?.trim() || null,
      parsedGrade,
      section?.trim() || null,
      schoolId || null
    ]);
    const created = result.rows[0];
    logFromReq(req, {
      action: 'created',
      entityType: 'student',
      entityId: created.id,
      entityName: `${created.first_name} ${created.last_name}`,
      description: `Student "${created.first_name} ${created.last_name}" (Grade ${created.assigned_grade}${created.section ? ' Sec ' + created.section : ''}) was enrolled`,
      metadata: { rollNo: created.roll_no, grade: created.assigned_grade, section: created.section, schoolId },
    });
    return res.status(201).json(created);
  } catch (error) {
    console.error('Error in createStudent:', error.message);
    return res.status(500).json({ error: 'Internal server error creating student.' });
  }
};

/**
 * PUT /api/admin/students/:id
 * Update a student
 */
const updateStudent = async (req, res) => {
  const { id } = req.params;
  const { name, rollNo, schoolId, grade, section } = req.body;
  try {
    const check = await db.query('SELECT id FROM students WHERE id = $1', [id]);
    if (check.rows.length === 0) {
      return res.status(404).json({ error: 'Student not found.' });
    }
    let firstName, lastName;
    if (name && name.trim()) {
      const nameParts = name.trim().split(/\s+/);
      firstName = nameParts[0];
      lastName = nameParts.slice(1).join(' ') || firstName;
    }
    const parsedGrade = grade ? parseInt(grade, 10) : null;
    const query = `
      UPDATE students
      SET first_name = COALESCE($1, first_name),
          last_name = COALESCE($2, last_name),
          roll_no = COALESCE($3, roll_no),
          assigned_grade = COALESCE($4, assigned_grade),
          section = COALESCE($5, section),
          school_id = $6
      WHERE id = $7
      RETURNING id, first_name, last_name, roll_no, assigned_grade, section, school_id;
    `;
    // Use special handling: if schoolId is empty string, set to null
    const resolvedSchoolId = schoolId || null;
    const result = await db.query(query, [
      firstName || null, lastName || null,
      rollNo?.trim() || null,
      parsedGrade,
      section?.trim() || null,
      resolvedSchoolId,
      id
    ]);
    const upd = result.rows[0];
    logFromReq(req, {
      action: 'updated',
      entityType: 'student',
      entityId: id,
      entityName: `${upd.first_name} ${upd.last_name}`,
      description: `Student "${upd.first_name} ${upd.last_name}" record was updated`,
      metadata: { rollNo: upd.roll_no, grade: upd.assigned_grade, section: upd.section },
    });
    return res.status(200).json(upd);
  } catch (error) {
    console.error('Error in updateStudent:', error.message);
    return res.status(500).json({ error: 'Internal server error updating student.' });
  }
};

/**
 * DELETE /api/admin/students/:id
 * Delete a student
 */
const deleteStudent = async (req, res) => {
  const { id } = req.params;
  try {
    const check = await db.query('SELECT id FROM students WHERE id = $1', [id]);
    if (check.rows.length === 0) {
      return res.status(404).json({ error: 'Student not found.' });
    }
    const stuInfo = await db.query('SELECT first_name, last_name, roll_no FROM students WHERE id = $1', [id]);
    await db.query('DELETE FROM students WHERE id = $1', [id]);
    if (stuInfo.rows[0]) {
      logFromReq(req, {
        action: 'deleted',
        entityType: 'student',
        entityId: id,
        entityName: `${stuInfo.rows[0].first_name} ${stuInfo.rows[0].last_name}`,
        description: `Student "${stuInfo.rows[0].first_name} ${stuInfo.rows[0].last_name}" was removed from roster`,
        metadata: { rollNo: stuInfo.rows[0].roll_no },
      });
    }
    return res.status(200).json({ message: 'Student deleted successfully.' });
  } catch (error) {
    console.error('Error in deleteStudent:', error.message);
    return res.status(500).json({ error: 'Internal server error deleting student.' });
  }
};

module.exports = {
  getTeachers,
  createTeacher,
  updateTeacher,
  toggleTeacherStatus,
  deleteTeacher,
  getSchools,
  createSchool,
  updateSchool,
  deleteSchool,
  getStudents,
  createStudent,
  updateStudent,
  deleteStudent
};
