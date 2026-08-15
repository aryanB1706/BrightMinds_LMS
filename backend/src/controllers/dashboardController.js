const db = require('../config/db');

// Real KPI numbers for the teacher & admin dashboards
const getStats = async (req, res) => {
  const role = req.user?.role;
  const schoolId = req.user?.school_id;
  const assignedGrade = req.user?.assigned_grade;

  try {
    const stats = { role };

    if (role === 'admin') {
      const [students, teacherRows, graded, submitted, content, linkRows, queries, contacts] = await Promise.all([
        db.query('SELECT COUNT(*)::int AS c FROM students'),
        db.query('SELECT COUNT(*)::int AS c FROM users WHERE role = $1', ['teacher']),
        db.query(`SELECT COUNT(DISTINCT s.id)::int AS c
                  FROM students s
                  JOIN assessment_sessions a ON a.student_id = s.id
                  WHERE a.status = 'submitted'`),
        db.query(`SELECT COUNT(*)::int AS c FROM assessment_sessions WHERE status = 'submitted'`),
        db.query('SELECT COUNT(*)::int AS c FROM content_library WHERE is_active = TRUE'),
        db.query('SELECT COUNT(*)::int AS c FROM important_links WHERE is_active = TRUE'),
        db.query('SELECT COUNT(*)::int AS c FROM queries'),
        db.query('SELECT COUNT(*)::int AS c FROM contacts WHERE is_active = TRUE'),
      ]);

      stats.students = students.rows[0].c;
      stats.teachers = teacherRows.rows[0].c;
      stats.gradedStudents = graded.rows[0].c;
      stats.submittedReports = submitted.rows[0].c;
      stats.contentCount = content.rows[0].c;
      stats.linksCount = linkRows.rows[0].c;
      stats.queryCount = queries.rows[0].c;
      stats.contactCount = contacts.rows[0].c;

      // Per-grade breakdown for the inspection grid
      const gradeBreakdown = await db.query(`
        SELECT s.assigned_grade,
               COUNT(DISTINCT s.id)::int AS student_count,
               COUNT(DISTINCT CASE WHEN a.status = 'submitted' THEN a.student_id END)::int AS graded_count
        FROM students s
        LEFT JOIN assessment_sessions a ON a.student_id = s.id
        GROUP BY s.assigned_grade
        ORDER BY s.assigned_grade
      `);
      const moduleCounts = await db.query(
        `SELECT grade, term, count(*)::int AS modules FROM content_library WHERE is_active = TRUE GROUP BY grade, term ORDER BY grade`
      );
      stats.grades = gradeBreakdown.rows.map((g) => ({
        grade: g.assigned_grade,
        studentCount: g.student_count,
        gradedStudents: g.graded_count,
        contentCount: moduleCounts.rows.filter((m) => m.grade === g.assigned_grade).length,
      }));
    } else {
      // Teacher: scoped to own school + assigned grade
      const grade = assignedGrade || null;
      const teacherId = req.user.id;

      const roster = await db.query(
        `SELECT COUNT(*)::int AS c FROM students WHERE assigned_grade = $1 AND ($2::uuid IS NULL OR school_id = $2)`,
        [grade, schoolId]
      );
      const graded = await db.query(
        `SELECT COUNT(DISTINCT a.student_id)::int AS c
         FROM assessment_sessions a
         JOIN students s ON s.id = a.student_id
         WHERE a.status = 'submitted'
           AND s.assigned_grade = $1
           AND ($2::uuid IS NULL OR s.school_id = $2)
           AND ($3::uuid IS NULL OR a.teacher_id = $3)`,
        [grade, schoolId, teacherId]
      );
      const content = await db.query(
        `SELECT COUNT(*)::int AS c FROM content_library WHERE grade = $1 AND is_active = TRUE`,
        [grade]
      );
      const resources = await db.query(
        `SELECT COUNT(*)::int AS c FROM resources WHERE is_active = TRUE AND ($1::varchar IS NULL OR grade::varchar = $1::varchar)`,
        [grade ? `Grade ${grade}` : null]
      );

      stats.grade = grade;
      stats.studentCount = roster.rows[0].c;
      stats.gradedStudents = graded.rows[0].c;
      stats.contentCount = content.rows[0].c;
      stats.resourceCount = resources.rows[0].c;
    }

    return res.status(200).json(stats);
  } catch (err) {
    console.error('getStats error:', err.message);
    return res.status(500).json({ error: 'Failed to load dashboard stats.' });
  }
};

module.exports = { getStats };