const db = require('../config/db');

/**
 * GET /api/admin/activity
 * Query: page, limit, entityType, action, search, dateFrom, dateTo
 * Admin only
 */
const getActivities = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const offset = (page - 1) * limit;

    const { entityType, action, search, dateFrom, dateTo } = req.query;

    const conditions = [];
    const params = [];
    let idx = 1;

    if (entityType && entityType !== 'all') {
      params.push(entityType);
      conditions.push(`entity_type = $${idx++}`);
    }
    if (action && action !== 'all') {
      params.push(action);
      conditions.push(`action = $${idx++}`);
    }
    if (search && search.trim()) {
      params.push(`%${search.trim().toLowerCase()}%`);
      conditions.push(`(LOWER(description) LIKE $${idx} OR LOWER(entity_name) LIKE $${idx} OR LOWER(actor_name) LIKE $${idx})`);
      idx++;
    }
    if (dateFrom) {
      params.push(new Date(dateFrom));
      conditions.push(`created_at >= $${idx++}`);
    }
    if (dateTo) {
      const to = new Date(dateTo);
      to.setHours(23, 59, 59, 999);
      params.push(to);
      conditions.push(`created_at <= $${idx++}`);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const countResult = await db.query(`SELECT COUNT(*)::int AS total FROM activity_logs ${whereClause}`, params);
    const total = countResult.rows[0].total;

    const dataParams = [...params, limit, offset];
    const limitIdx = idx++;
    const offsetIdx = idx++;

    const result = await db.query(
      `SELECT id, actor_id, actor_name, actor_role, action, entity_type, entity_id, entity_name, description, metadata, created_at
       FROM activity_logs
       ${whereClause}
       ORDER BY created_at DESC
       LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
      dataParams
    );

    return res.status(200).json({
      data: result.rows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    console.error('getActivities error:', err.message);
    return res.status(500).json({ error: 'Failed to fetch activity logs.' });
  }
};

/**
 * GET /api/admin/activity/stats
 * Returns counts for KPI cards: today, week, by entity, total
 */
const getActivityStats = async (req, res) => {
  try {
    const totalRes = await db.query('SELECT COUNT(*)::int AS total FROM activity_logs');
    const todayRes = await db.query("SELECT COUNT(*)::int AS c FROM activity_logs WHERE created_at >= NOW() - INTERVAL '24 hours'");
    const weekRes = await db.query("SELECT COUNT(*)::int AS c FROM activity_logs WHERE created_at >= NOW() - INTERVAL '7 days'");
    const byTypeRes = await db.query('SELECT entity_type, COUNT(*)::int AS count FROM activity_logs GROUP BY entity_type ORDER BY count DESC');
    const byActionRes = await db.query('SELECT action, COUNT(*)::int AS count FROM activity_logs GROUP BY action ORDER BY count DESC');
    const recentRes = await db.query('SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 5');

    return res.status(200).json({
      total: totalRes.rows[0].total,
      today: todayRes.rows[0].c,
      thisWeek: weekRes.rows[0].c,
      byEntityType: byTypeRes.rows,
      byAction: byActionRes.rows,
      recent: recentRes.rows,
    });
  } catch (err) {
    console.error('getActivityStats error:', err.message);
    return res.status(500).json({ error: 'Failed to fetch stats.' });
  }
};

/**
 * GET /api/admin/activity/recent?limit=10
 * Lightweight recent feed for bell dropdown
 */
const getRecentActivity = async (req, res) => {
  try {
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const result = await db.query('SELECT id, actor_name, action, entity_type, entity_name, description, created_at FROM activity_logs ORDER BY created_at DESC LIMIT $1', [limit]);
    return res.status(200).json(result.rows);
  } catch (err) {
    console.error('getRecentActivity error:', err.message);
    return res.status(500).json({ error: 'Failed to fetch recent activity.' });
  }
};

module.exports = { getActivities, getActivityStats, getRecentActivity };
