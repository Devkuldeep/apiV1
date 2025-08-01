const httpStatus = require('http-status');
const { AuthLog } = require('../../../models');
const ApiError = require('../../../utils/ApiError');

/**
 * Create an auth log
 * @param {Object} authLogBody
 * @returns {Promise<AuthLog>}
 */
const createAuthLog = async (authLogBody) => {
  return AuthLog.create(authLogBody);
};

/**
 * Query for auth logs
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @param {string} [options.sortBy] - Sort option in the format: sortField:(desc|asc)
 * @param {number} [options.limit] - Maximum number of results per page
 * @param {number} [options.page] - Current page number
 * @returns {Promise<QueryResult>}
 */
const queryAuthLogs = async (filter, options) => {
  const authLogs = await AuthLog.paginate(filter, options);
  return authLogs;
};

/**
 * Get auth log by id
 * @param {ObjectId} id
 * @returns {Promise<AuthLog>}
 */
const getAuthLogById = async (id) => {
  return AuthLog.findById(id);
};

/**
 * Get auth logs by user id
 * @param {ObjectId} userId
 * @param {Object} options - Query options
 * @returns {Promise<QueryResult>}
 */
const getAuthLogsByUserId = async (userId, options) => {
  return AuthLog.paginate({ userId }, options);
};

/**
 * Delete auth log by id
 * @param {ObjectId} authLogId
 * @returns {Promise<AuthLog>}
 */
const deleteAuthLogById = async (authLogId) => {
  const authLog = await getAuthLogById(authLogId);
  if (!authLog) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Auth log not found');
  }
  await authLog.remove();
  return authLog;
};

/**
 * Delete auth logs older than a specific date
 * @param {Date} date
 * @returns {Promise<Object>}
 */
const deleteAuthLogsOlderThan = async (date) => {
  const result = await AuthLog.deleteMany({ timestamp: { $lt: date } });
  return result;
};

module.exports = {
  createAuthLog,
  queryAuthLogs,
  getAuthLogById,
  getAuthLogsByUserId,
  deleteAuthLogById,
  deleteAuthLogsOlderThan,
};
