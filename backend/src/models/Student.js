const db = require('../config/db');

class Student {
  /**
   * Create a new student record
   * @param {Object} studentData
   * @param {string} studentData.firstName
   * @param {string} studentData.lastName
   * @param {number} studentData.assignedGrade
   * @param {string|null} studentData.schoolId
   * @returns {Promise<Object>} The created student record
   */
  static async create({ firstName, lastName, assignedGrade, schoolId }) {
    const query = `
      INSERT INTO students (first_name, last_name, assigned_grade, school_id)
      VALUES ($1, $2, $3, $4)
      RETURNING id, first_name, last_name, assigned_grade, school_id, created_at;
    `;
    const result = await db.query(query, [
      firstName.trim(),
      lastName.trim(),
      assignedGrade,
      schoolId || null
    ]);
    return result.rows[0];
  }

  /**
   * Retrieve students by their assigned grade, sorted alphabetically by first name
   * @param {number} grade
   * @returns {Promise<Array>} List of students in the grade
   */
  static async findByGrade(grade) {
    const query = `
      SELECT id, first_name, last_name, assigned_grade, school_id, created_at
      FROM students
      WHERE assigned_grade = $1
      ORDER BY first_name ASC, last_name ASC;
    `;
    const result = await db.query(query, [grade]);
    return result.rows;
  }

  /**
   * Bulk insert students
   * @param {Array<Object>} studentsList - List of { firstName, lastName, assignedGrade, schoolId }
   * @returns {Promise<Array>} Created student records
   */
  static async bulkCreate(studentsList) {
    if (!studentsList || studentsList.length === 0) return [];
    
    // Construct bulk insert query dynamically to run it as a single query
    const values = [];
    const valuePlaceholders = [];
    
    studentsList.forEach((student, index) => {
      const offset = index * 4;
      valuePlaceholders.push(`($${offset + 1}, $${offset + 2}, $${offset + 3}, $${offset + 4})`);
      values.push(
        student.firstName.trim(),
        student.lastName.trim(),
        student.assignedGrade,
        student.schoolId || null
      );
    });

    const query = `
      INSERT INTO students (first_name, last_name, assigned_grade, school_id)
      VALUES ${valuePlaceholders.join(', ')}
      RETURNING id, first_name, last_name, assigned_grade, school_id, created_at;
    `;

    const result = await db.query(query, values);
    return result.rows;
  }
}

module.exports = Student;
