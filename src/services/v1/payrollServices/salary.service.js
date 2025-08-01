const httpStatus = require('http-status');
const { Salary, User } = require('../../../models');
const ApiError = require('../../../utils/ApiError');

/**
 * Create a salary structure
 * @param {Object} salaryBody
 * @returns {Promise<Salary>}
 */
const createSalary = async (salaryBody) => {
  // Verify user exists
  const user = await User.findById(salaryBody.user);
  if (!user) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'User not found');
  }

  // If this is set as active, deactivate any existing active salary structures for this user
  if (salaryBody.isActive) {
    await Salary.updateMany({ user: salaryBody.user, isActive: true }, { isActive: false });
  }

  return Salary.create(salaryBody);
};

/**
 * Query for salaries
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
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
  return Salary.findById(id).populate('user', 'fullName email phoneNumber role').populate('lastModifiedBy', 'fullName');
};

/**
 * Get active salary by user id
 * @param {ObjectId} userId
 * @returns {Promise<Salary>}
 */
const getActiveSalaryByUserId = async (userId) => {
  return Salary.findOne({ user: userId, isActive: true }).populate('user', 'fullName email phoneNumber role');
};

/**
 * Get salary history by user id
 * @param {ObjectId} userId
 * @returns {Promise<Salary[]>}
 */
const getSalaryHistoryByUserId = async (userId) => {
  return Salary.find({ user: userId }).sort({ effectiveDate: -1 }).populate('user', 'fullName email phoneNumber role').populate('lastModifiedBy', 'fullName');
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
    throw new ApiError(httpStatus.NOT_FOUND, 'Salary structure not found');
  }

  // If this is being set as active, deactivate any existing active salary structures for this user
  if (updateBody.isActive && updateBody.isActive !== salary.isActive) {
    await Salary.updateMany({ user: salary.user, _id: { $ne: salaryId }, isActive: true }, { isActive: false });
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
    throw new ApiError(httpStatus.NOT_FOUND, 'Salary structure not found');
  }

  await Salary.deleteOne({ _id: salaryId });
  return salary;
};

/**
 * Calculate gross salary
 * @param {Salary} salary
 * @returns {Number}
 */
const calculateGrossSalary = (salary) => {
  const totalAllowances = salary.allowances.reduce((sum, allowance) => sum + allowance.amount, 0);
  return salary.baseSalary + totalAllowances;
};

/**
 * Calculate net salary
 * @param {Salary} salary
 * @returns {Object}
 */
const calculateNetSalary = (salary) => {
  const grossSalary = calculateGrossSalary(salary);

  // Calculate deductions
  const totalDeductions = salary.deductions.reduce((sum, deduction) => sum + deduction.amount, 0);

  // Calculate tax
  let totalTax = 0;
  if (salary.taxSettings && salary.taxSettings.taxDeductions) {
    totalTax = salary.taxSettings.taxDeductions.reduce((sum, tax) => {
      const taxAmount = (grossSalary * tax.percentage) / 100;
      return sum + taxAmount;
    }, 0);
  }

  const netSalary = grossSalary - totalDeductions - totalTax;

  return {
    grossSalary,
    totalDeductions,
    totalTax,
    netSalary,
  };
};

module.exports = {
  createSalary,
  querySalaries,
  getSalaryById,
  getActiveSalaryByUserId,
  getSalaryHistoryByUserId,
  updateSalaryById,
  deleteSalaryById,
  calculateGrossSalary,
  calculateNetSalary,
};
