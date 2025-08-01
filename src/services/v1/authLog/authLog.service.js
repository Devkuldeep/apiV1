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
 * @returns {Promise<QueryResult>}
 */
// const queryAuthLogs = async (filter, options) => {
//   // Add date range filtering if provided
//   if (filter.startDate && filter.endDate) {
//     filter.timestamp = {
//       $gte: new Date(filter.startDate),
//       $lte: new Date(filter.endDate),
//     };
//     delete filter.startDate;
//     delete filter.endDate;
//   } else if (filter.startDate) {
//     filter.timestamp = { $gte: new Date(filter.startDate) };
//     delete filter.startDate;
//   } else if (filter.endDate) {
//     filter.timestamp = { $lte: new Date(filter.endDate) };
//     delete filter.endDate;
//   }

//   // Add populate options
//   if (!options.populate) {
//     options.populate = 'userId';
//   } else {
//     options.populate += ',userId';
//   }

//   if (!options.sort) {
//     options.sort = { timestamp: -1 };
//   }

//   return AuthLog.paginate(filter, options);
// };

const queryAuthLogs = async (filter, options) => {
  // Add date range filtering if provided
  if (filter.startDate && filter.endDate) {
    filter.timestamp = {
      $gte: new Date(filter.startDate),
      $lte: new Date(filter.endDate),
    };
    delete filter.startDate;
    delete filter.endDate;
  } else if (filter.startDate) {
    filter.timestamp = { $gte: new Date(filter.startDate) };
    delete filter.startDate;
  } else if (filter.endDate) {
    filter.timestamp = { $lte: new Date(filter.endDate) };
    delete filter.endDate;
  }

  // Add populate options
  if (!options.populate) {
    options.populate = 'userId';
  } else {
    options.populate += ',userId';
  }

  return AuthLog.paginate(filter, options);
};

/**
 * Get auth log by id
 * @param {ObjectId} id
 * @returns {Promise<AuthLog>}
 */
const getAuthLogById = async (id) => {
  return AuthLog.findById(id).populate('userId');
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
 * Get user auth logs
 * @param {ObjectId} userId
 * @param {Object} options - Query options
 * @returns {Promise<QueryResult>}
 */
const getUserAuthLogs = async (userId, options) => {
  const filter = { userId };
  return queryAuthLogs(filter, options);
};

module.exports = {
  createAuthLog,
  queryAuthLogs,
  getAuthLogById,
  deleteAuthLogById,
  getUserAuthLogs,
};
