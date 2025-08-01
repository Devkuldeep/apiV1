const httpStatus = require('http-status');
const catchAsync = require('../../../utils/catchAsync');
const { leaveTypeService } = require('../../../services');
const pick = require('../../../utils/pick');

const createLeaveType = catchAsync(async (req, res) => {
  const leaveType = await leaveTypeService.createLeaveType(req.body);
  res.status(httpStatus.CREATED).send(leaveType);
});

const getLeaveTypes = catchAsync(async (req, res) => {
  const filter = pick(req.query, ['name', 'isPaid', 'requiresApproval']);
  const options = pick(req.query, ['sortBy', 'limit', 'page']);
  const result = await leaveTypeService.queryLeaveTypes(filter, options);
  res.send(result);
});

const getLeaveType = catchAsync(async (req, res) => {
  const leaveType = await leaveTypeService.getLeaveTypeById(req.params.leaveTypeId);
  res.send(leaveType);
});

const updateLeaveType = catchAsync(async (req, res) => {
  const leaveType = await leaveTypeService.updateLeaveTypeById(req.params.leaveTypeId, req.body);
  res.send(leaveType);
});

const deleteLeaveType = catchAsync(async (req, res) => {
  await leaveTypeService.deleteLeaveTypeById(req.params.leaveTypeId);
  res.status(httpStatus.NO_CONTENT).send();
});

module.exports = {
  createLeaveType,
  getLeaveTypes,
  getLeaveType,
  updateLeaveType,
  deleteLeaveType,
};
