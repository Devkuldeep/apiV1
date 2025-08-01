const httpStatus = require('http-status');
const { LeaveType } = require('../../../models');
const ApiError = require('../../../utils/ApiError');

/**
 * Create a leave type
 * @param {Object} leaveTypeBody
 * @returns {Promise<LeaveType>}
 */
const createLeaveType = async (leaveTypeBody) => {
  if (await LeaveType.isNameTaken(leaveTypeBody.name)) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Leave type name already taken');
  }
  return LeaveType.create(leaveTypeBody);
};

/**
 * Query for leave types
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @param {string} [options.sortBy] - Sort option in the format: sortField:(desc|asc)
 * @param {number} [options.limit] - Maximum number of results per page (default = 10)
 * @param {number} [options.page] - Current page (default = 1)
 * @returns {Promise<QueryResult>}
 */
const queryLeaveTypes = async (filter, options) => {
  const leaveTypes = await LeaveType.paginate(filter, options);
  return leaveTypes;
};

/**
 * Get leave type by id
 * @param {ObjectId} id
 * @returns {Promise<LeaveType>}
 */
const getLeaveTypeById = async (id) => {
  return LeaveType.findById(id);
};

/**
 * Get leave type by name
 * @param {string} name
 * @returns {Promise<LeaveType>}
 */
const getLeaveTypeByName = async (name) => {
  return LeaveType.findOne({ name });
};

/**
 * Update leave type by id
 * @param {ObjectId} leaveTypeId
 * @param {Object} updateBody
 * @returns {Promise<LeaveType>}
 */
const updateLeaveTypeById = async (leaveTypeId, updateBody) => {
  const leaveType = await getLeaveTypeById(leaveTypeId);
  if (!leaveType) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Leave type not found');
  }
  if (updateBody.name && (await LeaveType.isNameTaken(updateBody.name, leaveTypeId))) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Leave type name already taken');
  }
  Object.assign(leaveType, updateBody);
  await leaveType.save();
  return leaveType;
};

/**
 * Delete leave type by id
 * @param {ObjectId} leaveTypeId
 * @returns {Promise<LeaveType>}
 */
const deleteLeaveTypeById = async (leaveTypeId) => {
  const leaveType = await getLeaveTypeById(leaveTypeId);
  if (!leaveType) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Leave type not found');
  }
  await LeaveType.deleteOne({ _id: leaveTypeId });
  return leaveType;
};

module.exports = {
  createLeaveType,
  queryLeaveTypes,
  getLeaveTypeById,
  getLeaveTypeByName,
  updateLeaveTypeById,
  deleteLeaveTypeById,
};
