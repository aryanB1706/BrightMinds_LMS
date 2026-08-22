const db = require('../config/db');

/**
 * Central activity logger.
 * Never throws — logs error to console if DB insert fails so main flow is not blocked.
 *
 * @param {Object} opts
 * @param {string|null} opts.actorId   - users.id (may be null for public register)
 * @param {string} opts.actorName      - display name
 * @param {string} opts.actorRole      - admin / teacher / system
 * @param {string} opts.action         - created | updated | deleted | submitted | approved | etc.
 * @param {string} opts.entityType     - school | teacher | student | content | resource | link | contact | query | assessment | class | survey | settings | auth
 * @param {string|null} opts.entityId  - UUID or text id of affected entity
 * @param {string|null} opts.entityName- human-readable name/title
 * @param {string} opts.description    - sentence for timeline UI
 * @param {Object} opts.metadata       - extra JSON context (schoolName, grade, ...)
 */
async function logActivity({
  actorId = null,
  actorName = 'System',
  actorRole = 'system',
  action,
  entityType,
  entityId = null,
  entityName = null,
  description,
  metadata = {},
}) {
  try {
    await db.query(
      `INSERT INTO activity_logs (actor_id, actor_name, actor_role, action, entity_type, entity_id, entity_name, description, metadata)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb)`,
      [
        actorId,
        actorName,
        actorRole,
        action,
        entityType,
        entityId ? String(entityId) : null,
        entityName,
        description,
        JSON.stringify(metadata || {}),
      ]
    );
  } catch (err) {
    console.error('[activityService] Failed to log activity:', err.message);
  }
}

/**
 * Build actor info from req.user safely
 */
function actorFromReq(req) {
  if (!req || !req.user) return { id: null, name: 'System', role: 'system' };
  const u = req.user;
  const name = [u.firstName, u.lastName].filter(Boolean).join(' ') || u.email || 'Unknown';
  return { id: u.id || null, name, role: u.role || 'unknown' };
}

/**
 * Variant that accepts req directly
 */
async function logFromReq(req, { action, entityType, entityId, entityName, description, metadata }) {
  const actor = actorFromReq(req);
  return logActivity({
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    action,
    entityType,
    entityId,
    entityName,
    description,
    metadata,
  });
}

module.exports = { logActivity, logFromReq, actorFromReq };
