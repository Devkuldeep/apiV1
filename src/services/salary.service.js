const httpStatus = require('http-status');
const { Salary } = require('../models');
const ApiError = require('../utils/ApiError');

// if user salary already exist for user for the geven time preiod

/**
 * Create a salary
 * @param {Object} salaryBody
 * @returns {Promise<Salary>}
 */

const createSalary = async (salaryBody) => {
  return Salary.create(salaryBody);
};

/**
 * Query for salaries
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @param {string} [options.sortBy] - Sort option in the format: sortField:(desc|asc)
 * @param {number} [options.limit] - Maximum number of results per page (default = 10)
 * @param {number} [options.page] - Current page (default = 1)
 * @returns {Promise<QueryResult>}
 */

const querySalaries = async (filter, options) => {
  const salaries = await Salary.paginate(filter, options);
  return salaries;
};

/**
 * Get salary by id
 * @param {ObjectId} id
 * @returns {Promise<Salary>}
 */

const getSalaryById = async (id) => {
  return Salary.findById(id);
};

/**
 * Get active salary by user id
 * @param {ObjectId} userId
 * @returns {Promise<Salary>}
 */

const getActiveSalaryByUserId = async (userId) => {
  return Salary.findOne({ user: userId, isActive: true }).sort({ effectiveDate: -1 });
};

/**
 * Get salary history by user id
 * @param {ObjectId} userId
 * @returns {Promise<Salary[]>}
 */

const getSalaryHistoryByUserId = async (userId) => {
  return Salary.find({ user: userId }).sort({ effectiveDate: -1 });
};

/**
 * Update salary by id
 * @param {ObjectId} salaryId
 * @param {Object} updateBody
 * @returns {Promise<Salary>}
 */
const updateSalaryById = async (salaryId, updateBody) => {
  const salary = await getSalaryById(salaryId);
  if (!salary) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Salary not found');
  }
  Object.assign(salary, updateBody);
  await salary.save();
  return salary;
};

/**
 * Delete salary by id
 * @param {ObjectId} salaryId
 * @returns {Promise<Salary>}
 */
const deleteSalaryById = async (salaryId) => {
  const salary = await getSalaryById(salaryId);
  if (!salary) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Salary not found');
  }
  await salary.remove();
  return salary;
};

module.exports = {
  createSalary,
  querySalaries,
  getSalaryById,
  getActiveSalaryByUserId,
  getSalaryHistoryByUserId,
  updateSalaryById,
  deleteSalaryById,
};
