const db = require('../config/db');
const path = require('path');
const fs = require('fs');
const { logFromReq } = require('../services/activityService');

const SKILL_AREAS = [
  { id: 'communication', label: 'Communication', startIndex: 0 },
  { id: 'collaboration', label: 'Collaboration', startIndex: 5 },
  { id: 'criticalThinking', label: 'Critical Thinking', startIndex: 10 },
  { id: 'creativity', label: 'Creativity', startIndex: 15 },
  { id: 'emotionalAgility', label: 'Emotional Agility', startIndex: 20 },
  { id: 'mindfulness', label: 'Mindfulness', startIndex: 25 },
  { id: 'selfLearning', label: 'Self-Learning Ability', startIndex: 30 },
];

const resolveTeacherId = async (req) => {
  if (req.user && req.user.id) return req.user.id;
  const result = await db.query("SELECT id FROM users WHERE role = 'teacher' LIMIT 1");
  if (result.rows.length > 0) return result.rows[0].id;
  throw new Error('No registered teacher found.');
};

const computeSkillScores = (scores) => {
  return SKILL_AREAS.map((area) => {
    const areaScores = scores.slice(area.startIndex, area.startIndex + 5);
    const sum = areaScores.reduce((acc, s) => acc + (parseInt(s, 10) || 0), 0);
    const avg = sum / 5;
    return { skillArea: area.id, computedScore: avg };
  });
};

const getOverallScore = (skillScores) => {
  const total = skillScores.reduce((acc, s) => acc + s.computedScore, 0);
  return total;
};

const getStudentName = async (studentId) => {
  const result = await db.query('SELECT first_name, last_name FROM students WHERE id = $1', [studentId]);
  if (result.rows.length === 0) return 'Unknown Student';
  return `${result.rows[0].first_name} ${result.rows[0].last_name}`;
};

const saveAssessment = async (req, res, isLocked = false) => {
  const { studentId, scores, term, academicYear, className, section, strengths, improvements, recommendations, remarks } = req.body;

  if (!studentId || !scores || !Array.isArray(scores) || scores.length !== 35) {
    return res.status(400).json({ error: 'Invalid payload. Must include studentId and scores array of 35 values.' });
  }

  try {
    const teacherId = await resolveTeacherId(req);

    // Teacher grade gating: a teacher may only grade students in their own school + assigned grade
    const studentResult = await db.query(
      'SELECT id, school_id, assigned_grade FROM students WHERE id = $1',
      [studentId]
    );
    if (studentResult.rows.length === 0) {
      return res.status(404).json({ error: 'Student not found.' });
    }
    const student = studentResult.rows[0];
    if (req.user && req.user.role === 'teacher') {
      if (req.user.school_id && student.school_id && String(req.user.school_id) !== String(student.school_id)) {
        return res.status(403).json({ error: 'You can only grade students in your own school.' });
      }
      if (req.user.assigned_grade && student.assigned_grade !== req.user.assigned_grade) {
        return res.status(403).json({ error: `You can only grade Grade ${req.user.assigned_grade} students.` });
      }
    }

    await db.query('BEGIN');

    // Upsert session
    let sessionId;
    const existingSession = await db.query(
      `SELECT id FROM assessment_sessions WHERE student_id = $1 AND teacher_id = $2 AND term = $3 AND academic_year = $4 AND status = 'draft'`,
      [studentId, teacherId, term, academicYear]
    );

    if (existingSession.rows.length > 0) {
      sessionId = existingSession.rows[0].id;
      await db.query(
        `UPDATE assessment_sessions SET class_name = $1, section = $2, status = $3, updated_at = NOW() WHERE id = $4`,
        [className || null, section || null, isLocked ? 'submitted' : 'draft', sessionId]
      );
      if (isLocked) {
        await db.query(`UPDATE assessment_sessions SET submitted_at = NOW() WHERE id = $1`, [sessionId]);
      }
      // Delete old rubric scores
      await db.query('DELETE FROM rubric_scores WHERE session_id = $1', [sessionId]);
      await db.query('DELETE FROM skill_area_scores WHERE session_id = $1', [sessionId]);
    } else {
      if (isLocked) {
        // Check if already submitted
        const lockedExists = await db.query(
          `SELECT id FROM assessment_sessions WHERE student_id = $1 AND teacher_id = $2 AND term = $3 AND academic_year = $4 AND status = 'submitted'`,
          [studentId, teacherId, term, academicYear]
        );
        if (lockedExists.rows.length > 0) {
          await db.query('ROLLBACK');
          return res.status(409).json({ error: 'Assessment already submitted for this student/term/year.' });
        }
      }
      const sessionResult = await db.query(
        `INSERT INTO assessment_sessions (student_id, teacher_id, class_name, section, term, academic_year, status, submitted_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
        [studentId, teacherId, className || null, section || null, term, academicYear, isLocked ? 'submitted' : 'draft', isLocked ? new Date() : null]
      );
      sessionId = sessionResult.rows[0].id;
    }

    // Insert rubric scores — question bank mirrors the 35-indicator blueprint (Section 6.1)
    const questions = [
      'How good is the clarity of expression?',
      'What is the level of listening skills?',
      'How is the usage and application of vocabulary?',
      'How effective is the usage of non-verbal cues?',
      'To what extent does the child engage the audience?',
      'How is the level of participation in team work?',
      'Does s/he respect others’ ideas?',
      'Does s/he share tasks / help others?',
      'Does s/he participate in conflict resolution?',
      'Does s/he display ability to focus on collective goals?',
      'How is the ability to identify / formulate problems?',
      'How is her/his logical reasoning?',
      'Can s/he use evidence during discussions / debates?',
      'How is her/his questioning ability?',
      'Can s/he formulate and evaluate solutions independently?',
      'Does s/he display originality in work?',
      'How is the quality of her/his idea generation?',
      'Is s/he inclined towards experimentation?',
      'How is her/his aesthetic sense?',
      'What is her/his openness to inspiration?',
      'Can s/he recognise self-emotions / emotions of others?',
      'Does s/he display self-regulation?',
      'Does s/he display empathy?',
      'How is her/his adaptability?',
      'How are her/his coping strategies?',
      'Does s/he have the right level of focus & attention?',
      'How is her/his awareness of surroundings?',
      'How calm is s/he under stress?',
      'How is her/his reflection ability?',
      'Does s/he display intentional action?',
      'How is her/his ability in setting goals?',
      'How is her/his ability to gather own resources?',
      'How consistent is s/he in completing assigned tasks?',
      'How is her/his level of curiosity?',
      'Does s/he reflect on new learning?',
    ];

    for (let i = 0; i < 35; i++) {
      const area = SKILL_AREAS.find(a => i >= a.startIndex && i < a.startIndex + 5);
      const scoreVal = scores[i] !== '' && scores[i] !== null ? parseInt(scores[i], 10) : null;
      await db.query(
        `INSERT INTO rubric_scores (session_id, rubric_id, skill_area, rubric_question, score)
         VALUES ($1, $2, $3, $4, $5)`,
        [sessionId, i + 1, area ? area.id : 'unknown', questions[i], scoreVal]
      );
    }

    // Compute and store skill area scores (with per-skill remarks if provided)
    const parsedScores = scores.map(s => (s !== '' && s !== null ? parseInt(s, 10) : 0));
    const computedScores = computeSkillScores(parsedScores);
    const remarksArr = Array.isArray(remarks) ? remarks : [];
    for (let i = 0; i < computedScores.length; i++) {
      const cs = computedScores[i];
      await db.query(
        `INSERT INTO skill_area_scores (session_id, skill_area, computed_score, remarks)
         VALUES ($1, $2, $3, $4)`,
        [sessionId, cs.skillArea, cs.computedScore, remarksArr[i] || null]
      );
    }

    // Handle observations (only on submit)
    if (isLocked) {
      const existingReport = await db.query(
        'SELECT id FROM summary_reports WHERE session_id = $1', [sessionId]
      );
      if (existingReport.rows.length > 0) {
        await db.query(
          `UPDATE summary_reports SET strengths = $1, improvements = $2, recommendations = $3 WHERE session_id = $4`,
          [strengths || null, improvements || null, recommendations || null, sessionId]
        );
      } else {
        await db.query(
          `INSERT INTO summary_reports (session_id, student_id, strengths, improvements, recommendations)
           VALUES ($1, $2, $3, $4, $5)`,
          [sessionId, studentId, strengths || null, improvements || null, recommendations || null]
        );
      }
    }

    await db.query('COMMIT');

    const overallScore = getOverallScore(computedScores);
    const studentName = await getStudentName(studentId);

    logFromReq(req, {
      action: isLocked ? 'submitted' : 'saved',
      entityType: 'assessment',
      entityId: sessionId,
      entityName: studentName,
      description: isLocked
        ? `Assessment for "${studentName}" (${term} ${academicYear}) was submitted`
        : `Draft assessment for "${studentName}" (${term} ${academicYear}) was saved`,
      metadata: { studentId, term, academicYear, className, section, overallScore, status: isLocked ? 'submitted' : 'draft' },
    });

    return res.status(200).json({
      success: true,
      message: isLocked ? 'Assessment submitted successfully.' : 'Draft saved successfully.',
      sessionId,
      skillScores: computedScores,
      overallScore,
      studentName,
      status: isLocked ? 'submitted' : 'draft',
    });
  } catch (error) {
    await db.query('ROLLBACK');
    console.error('Error saving assessment:', error.message);
    return res.status(500).json({ error: 'Failed to save assessment.', details: error.message });
  }
};

const saveDraft = async (req, res) => saveAssessment(req, res, false);
const submitFinal = async (req, res) => saveAssessment(req, res, true);

const getAssessment = async (req, res) => {
  const { sessionId } = req.params;
  try {
    const sessionResult = await db.query(
      `SELECT sess.*, s.first_name AS student_first_name, s.last_name AS student_last_name,
              s.assigned_grade, s.roll_no, s.section AS student_section
       FROM assessment_sessions sess
       JOIN students s ON sess.student_id = s.id
       WHERE sess.id = $1`,
      [sessionId]
    );
    if (sessionResult.rows.length === 0) {
      return res.status(404).json({ error: 'Assessment session not found.' });
    }

    const rubricResult = await db.query(
      'SELECT rubric_id, score FROM rubric_scores WHERE session_id = $1 ORDER BY rubric_id ASC',
      [sessionId]
    );

    const scores = Array(35).fill('');
    rubricResult.rows.forEach((r) => {
      scores[r.rubric_id - 1] = r.score !== null ? r.score : '';
    });

    const skillScoresResult = await db.query(
      'SELECT skill_area, computed_score, remarks FROM skill_area_scores WHERE session_id = $1',
      [sessionId]
    );

    const reportResult = await db.query(
      'SELECT strengths, improvements, recommendations FROM summary_reports WHERE session_id = $1',
      [sessionId]
    );

    return res.status(200).json({
      session: sessionResult.rows[0],
      scores,
      skillScores: skillScoresResult.rows,
      report: reportResult.rows[0] || null,
    });
  } catch (error) {
    console.error('Error fetching assessment:', error.message);
    return res.status(500).json({ error: 'Failed to fetch assessment.' });
  }
};

const getStudentSessions = async (req, res) => {
  const { studentId } = req.params;
  try {
    const result = await db.query(
      `SELECT sess.id, sess.term, sess.academic_year, sess.status, sess.submitted_at, sess.updated_at,
              COALESCE(r.strengths, '') AS strengths, COALESCE(r.improvements, '') AS improvements
       FROM assessment_sessions sess
       LEFT JOIN summary_reports r ON r.session_id = sess.id
       WHERE sess.student_id = $1
       ORDER BY sess.created_at DESC`,
      [studentId]
    );
    return res.status(200).json(result.rows);
  } catch (error) {
    console.error('Error fetching student sessions:', error.message);
    return res.status(500).json({ error: 'Failed to fetch sessions.' });
  }
};

const getDraftSession = async (req, res) => {
  const { studentId, term, academicYear } = req.query;
  try {
    const teacherId = await resolveTeacherId(req);
    const result = await db.query(
      `SELECT id FROM assessment_sessions
       WHERE student_id = $1 AND teacher_id = $2 AND term = $3 AND academic_year = $4 AND status = 'draft'`,
      [studentId, teacherId, term, academicYear]
    );
    if (result.rows.length > 0) {
      return res.status(200).json({ sessionId: result.rows[0].id });
    }
    return res.status(200).json({ sessionId: null });
  } catch (error) {
    console.error('Error finding draft session:', error.message);
    return res.status(500).json({ error: 'Failed to find draft session.' });
  }
};

const deleteDraft = async (req, res) => {
  const { sessionId } = req.params;
  try {
    const result = await db.query(
      `DELETE FROM assessment_sessions WHERE id = $1 AND status = 'draft' RETURNING id`,
      [sessionId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Draft session not found or already submitted.' });
    }
    return res.status(200).json({ success: true, message: 'Draft deleted.' });
  } catch (error) {
    console.error('Error deleting draft:', error.message);
    return res.status(500).json({ error: 'Failed to delete draft.' });
  }
};

const getPreviousSessionScores = async (req, res) => {
  const { studentId, sessionId } = req.query;
  if (!studentId) {
    return res.status(400).json({ error: 'studentId is required.' });
  }
  try {
    const query = `
      SELECT sas.skill_area, sas.computed_score, ass.term, ass.academic_year
      FROM skill_area_scores sas
      JOIN assessment_sessions ass ON ass.id = sas.session_id
      WHERE ass.student_id = $1 AND ass.status = 'submitted' AND ass.id != $2
      ORDER BY ass.submitted_at DESC
      LIMIT 1
    `;
    const result = await db.query(query, [studentId, sessionId || '']);
    const previousScores = {};
    if (result.rows.length > 0) {
      result.rows.forEach((row) => {
        previousScores[row.skill_area] = parseFloat(row.computed_score);
      });
    }
    const overallResult = await db.query(
      `SELECT SUM(sas.computed_score) as overall_score
       FROM skill_area_scores sas
       JOIN assessment_sessions ass ON ass.id = sas.session_id
       WHERE ass.student_id = $1 AND ass.status = 'submitted' AND ass.id != $2
       GROUP BY ass.id
       ORDER BY MAX(ass.submitted_at) DESC
       LIMIT 1`,
      [studentId, sessionId || '']
    );
    if (overallResult.rows.length > 0) {
      previousScores.overall = parseFloat(overallResult.rows[0].overall_score);
    }
    return res.status(200).json({ previousScores, hasPrevious: result.rows.length > 0 });
  } catch (error) {
    console.error('Error fetching previous session scores:', error.message);
    return res.status(500).json({ error: 'Failed to fetch previous session scores.' });
  }
};

const generatePdf = async (req, res) => {
  const { sessionId } = req.params;
  if (!sessionId || sessionId === 'null' || sessionId === 'undefined') {
    return res.status(400).json({ error: 'Valid session ID is required.' });
  }
  try {
    const sessionResult = await db.query(
      `SELECT ass.*, s.first_name AS student_first_name, s.last_name AS student_last_name,
              s.assigned_grade, s.section AS student_section, sc.school_name
       FROM assessment_sessions ass
       JOIN students s ON ass.student_id = s.id
       LEFT JOIN schools sc ON s.school_id = sc.id
       WHERE ass.id = $1`,
      [sessionId]
    );
    if (sessionResult.rows.length === 0) {
      return res.status(404).json({ error: 'Assessment session not found.' });
    }
    const session = sessionResult.rows[0];
    const skillScoresResult = await db.query(
      'SELECT skill_area, computed_score, remarks FROM skill_area_scores WHERE session_id = $1',
      [sessionId]
    );
    const reportResult = await db.query(
      'SELECT strengths, improvements, recommendations FROM summary_reports WHERE session_id = $1',
      [sessionId]
    );
    const previousResult = await db.query(
      `SELECT sas.skill_area, sas.computed_score
       FROM skill_area_scores sas
       JOIN assessment_sessions ass ON ass.id = sas.session_id
       WHERE ass.student_id = $1 AND ass.status = 'submitted' AND ass.id != $2
       ORDER BY ass.submitted_at DESC
       LIMIT 7`,
      [session.student_id, sessionId]
    );
    const previousScores = {};
    previousResult.rows.forEach((row) => {
      previousScores[row.skill_area] = parseFloat(row.computed_score);
    });
    const prevOverall = await db.query(
      `SELECT SUM(sas.computed_score) as overall_score
       FROM skill_area_scores sas
       JOIN assessment_sessions ass ON ass.id = sas.session_id
       WHERE ass.student_id = $1 AND ass.status = 'submitted' AND ass.id != $2
       GROUP BY ass.id
       ORDER BY MAX(ass.submitted_at) DESC
       LIMIT 1`,
      [session.student_id, sessionId]
    );
    if (prevOverall.rows.length > 0) {
      previousScores.overall = parseFloat(prevOverall.rows[0].overall_score);
    }
    const overallScore = skillScoresResult.rows.reduce((acc, s) => acc + parseFloat(s.computed_score || 0), 0);
    try {
      const { generatePdfBuffer } = require('../services/pdfGenerator');
      const pdfBuffer = await generatePdfBuffer({
        studentName: `${session.student_first_name} ${session.student_last_name}`,
        grade: `Grade ${session.assigned_grade}`,
        section: session.student_section || session.section || '—',
        term: session.term,
        academicYear: session.academic_year,
        skillScores: skillScoresResult.rows,
        overallScore,
        observations: {
          strengths: reportResult.rows[0]?.strengths || '',
          improvements: reportResult.rows[0]?.improvements || '',
          recommendations: reportResult.rows[0]?.recommendations || '',
        },
        schoolName: session.school_name || 'School',
        previousScores,
      });
      const pdfDir = path.join(__dirname, '../../pdf_reports');
      if (!fs.existsSync(pdfDir)) {
        fs.mkdirSync(pdfDir, { recursive: true });
      }
      const fileName = `report_${sessionId}_${Date.now()}.pdf`;
      const filePath = path.join(pdfDir, fileName);
      fs.writeFileSync(filePath, pdfBuffer);
      await db.query(
        `UPDATE summary_reports SET pdf_url = $1 WHERE session_id = $2`,
        [fileName, sessionId]
      );
      logFromReq(req, {
        action: 'generated',
        entityType: 'assessment',
        entityId: sessionId,
        entityName: `${session.student_first_name} ${session.student_last_name}`,
        description: `PDF report for "${session.student_first_name} ${session.student_last_name}" was generated`,
        metadata: { fileName, term: session.term, academicYear: session.academic_year },
      });
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
      return res.send(pdfBuffer);
    } catch (pdfError) {
      console.error('PDF generation error:', pdfError.message);
      return res.status(500).json({ error: 'PDF generation failed. Is puppeteer installed?', details: pdfError.message });
    }
  } catch (error) {
    console.error('Error generating PDF:', error.message);
    return res.status(500).json({ error: 'Failed to generate PDF.' });
  }
};

const updateObservations = async (req, res) => {
  const { sessionId } = req.params;
  const { strengths, improvements, recommendations, reportStatus } = req.body;
  try {
    const existing = await db.query('SELECT id FROM summary_reports WHERE session_id = $1', [sessionId]);
    if (existing.rows.length > 0) {
      await db.query(
        `UPDATE summary_reports
         SET strengths = COALESCE($1, strengths),
             improvements = COALESCE($2, improvements),
             recommendations = COALESCE($3, recommendations),
             report_status = COALESCE($4, report_status)
         WHERE session_id = $5`,
        [strengths ?? null, improvements ?? null, recommendations ?? null, reportStatus || null, sessionId]
      );
    } else {
      const sessResult = await db.query('SELECT student_id FROM assessment_sessions WHERE id = $1', [sessionId]);
      if (sessResult.rows.length === 0) {
        return res.status(404).json({ error: 'Session not found.' });
      }
      await db.query(
        `INSERT INTO summary_reports (session_id, student_id, strengths, improvements, recommendations, report_status)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [sessionId, sessResult.rows[0].student_id, strengths || null, improvements || null, recommendations || null, reportStatus || 'draft']
      );
    }
    logFromReq(req, {
      action: 'updated',
      entityType: 'assessment',
      entityId: sessionId,
      entityName: 'Observations',
      description: `Observations for session ${sessionId.slice(0, 8)} were updated`,
      metadata: { reportStatus },
    });
    return res.status(200).json({ success: true, message: 'Observations updated.' });
  } catch (error) {
    console.error('Error updating observations:', error.message);
    return res.status(500).json({ error: 'Failed to update observations.' });
  }
};

const finaliseReport = async (req, res) => {
  const { sessionId } = req.params;
  const { action } = req.body;
  if (!['final', 'approved', 'reopen'].includes(action)) {
    return res.status(400).json({ error: 'Invalid action. Must be final, approved, or reopen.' });
  }
  try {
    if (action === 'reopen') {
      await db.query(
        `UPDATE assessment_sessions SET status = 'draft', updated_at = NOW() WHERE id = $1 AND status = 'submitted'`,
        [sessionId]
      );
      await db.query(
        `UPDATE summary_reports SET report_status = 'draft' WHERE session_id = $1`,
        [sessionId]
      );
    } else {
      await db.query(
        `UPDATE summary_reports SET report_status = $1 WHERE session_id = $2`,
        [action, sessionId]
      );
    }
    logFromReq(req, {
      action: action === 'reopen' ? 'reopened' : action,
      entityType: 'assessment',
      entityId: sessionId,
      entityName: 'Report',
      description: `Report for session ${sessionId.slice(0, 8)} was ${action === 'reopen' ? 'reopened' : action}`,
      metadata: { action },
    });
    return res.status(200).json({ success: true, message: `Report ${action === 'reopen' ? 'reopened' : action + 'ised'}.` });
  } catch (error) {
    console.error('Error updating report status:', error.message);
    return res.status(500).json({ error: 'Failed to update report status.' });
  }
};

module.exports = {
  saveDraft,
  submitFinal,
  getAssessment,
  getStudentSessions,
  getDraftSession,
  deleteDraft,
  getPreviousSessionScores,
  generatePdf,
  updateObservations,
  finaliseReport,
};
