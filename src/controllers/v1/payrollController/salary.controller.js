const httpStatus = require('http-status');
const catchAsync = require('../../../utils/catchAsync');
const { salaryService } = require('../../../services');
const pick = require('../../../utils/pick');

const createSalary = catchAsync(async (req, res) => {
  // Add the current user as the last modifier
  req.body.lastModifiedBy = req.user.id;
  const salary = await salaryService.createSalary(req.body);
  res.status(httpStatus.CREATED).send({
    status: true,
    message: 'Salary structure created successfully',
    data: salary,
  });
});

const getSalaries = catchAsync(async (req, res) => {
  const filter = pick(req.query, ['user', 'isActive', 'effectiveDate', 'paymentFrequency']);
  const options = pick(req.query, ['sortBy', 'limit', 'page']);
  const result = await salaryService.querySalaries(filter, options);
  res.send(result);
});

const getSalary = catchAsync(async (req, res) => {
  const salary = await salaryService.getSalaryById(req.params.salaryId);
  if (!salary) {
    return res.status(httpStatus.NOT_FOUND).send({ message: 'Salary structure not found' });
  }
  res.send(salary);
});

const getActiveSalary = catchAsync(async (req, res) => {
  const userId = req.params.userId || req.user.id;
  const salary = await salaryService.getActiveSalaryByUserId(userId);
  if (!salary) {
    return res.status(httpStatus.NOT_FOUND).send({ message: 'No active salary structure found' });
  }
  res.send(salary);
});

const getMySalary = catchAsync(async (req, res) => {
  const salary = await salaryService.getActiveSalaryByUserId(req.user.id);
  if (!salary) {
    return res.status(httpStatus.NOT_FOUND).send({ message: 'No active salary structure found' });
  }
  res.send(salary);
});

const updateSalary = catchAsync(async (req, res) => {
  // Add the current user as the last modifier
  req.body.lastModifiedBy = req.user.id;
  const salary = await salaryService.updateSalaryById(req.params.salaryId, req.body);
  res.send({
    status: true,
    message: 'Salary structure updated successfully',
    data: salary,
  });
});

const deleteSalary = catchAsync(async (req, res) => {
  await salaryService.deleteSalaryById(req.params.salaryId);
  res.status(httpStatus.NO_CONTENT).send();
});

const getUserSalaryHistory = catchAsync(async (req, res) => {
  const salaries = await salaryService.getSalaryHistoryByUserId(req.params.userId);
  res.send(salaries);
});

const calculateSalary = catchAsync(async (req, res) => {
  const userId = req.params.userId || req.user.id;
  const salary = await salaryService.getActiveSalaryByUserId(userId);
  if (!salary) {
    return res.status(httpStatus.NOT_FOUND).send({ message: 'No active salary structure found' });
  }

  const calculationResult = salaryService.calculateNetSalary(salary);

  res.send({
    status: true,
    data: {
      salary,
      calculation: calculationResult,
    },
  });
});

module.exports = {
  createSalary,
  getSalaries,
  getSalary,
  getActiveSalary,
  getMySalary,
  updateSalary,
  deleteSalary,
  getUserSalaryHistory,
  calculateSalary,
};
