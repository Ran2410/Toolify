import ActivityLog from "../models/activitylogmodel.js";

/**
 * Create an activity log entry.
 * @param {object} params
 * @param {number|null} params.id_user
 * @param {string} params.action
 * @param {string} [params.description]
 * @param {string} [params.ip_address]
 */
export async function createLog({ id_user = null, action, description = null, ip_address = null }) {
  try {
    await ActivityLog.create({ id_user, action, description, ip_address });
  } catch (err) {
    // Logging failures must not crash the main request
    console.error("Activity log error:", err);
  }
}
