const httpStatus = require('http-status');
const catchAsync = require('../../../utils/catchAsync');
const { leaveService } = require('../../../services');
const pick = require('../../../utils/pick');

const createLeave = catchAsync(async (req, res) => {
  const leave = await leaveService.createLeave(req.body, req.body.userId);
  res.status(httpStatus.CREATED).send(leave);
});

const getLeaves = catchAsync(async (req, res) => {
  const filter = pick(req.query, ['userId', 'leaveType', 'status', 'startDate', 'endDate']);
  const options = pick(req.query, ['sortBy', 'limit', 'page']);
  const result = await leaveService.queryLeaves(filter, options);
  res.send(result);
});

const getLeave = catchAsync(async (req, res) => {
  const leave = await leaveService.getLeaveById(req.params.leaveId);
  res.send(leave);
});

const updateLeave = catchAsync(async (req, res) => {
  const leave = await leaveService.updateLeaveById(req.params.leaveId, req.body, req.user.id);
  res.send(leave);
});

const deleteLeave = catchAsync(async (req, res) => {
  await leaveService.deleteLeaveById(req.params.leaveId);
  res.status(httpStatus.NO_CONTENT).send();
});

const getUserLeaves = catchAsync(async (req, res) => {
  const filter = { userId: req.user.id, ...pick(req.query, ['status', 'leaveType', 'startDate', 'endDate']) };
  const options = pick(req.query, ['sortBy', 'limit', 'page']);
  const result = await leaveService.queryLeaves(filter, options);
  res.send(result);
});

const getUserLeaveBalance = catchAsync(async (req, res) => {
  const balance = await leaveService.getUserLeaveBalance(req.user.id);
  res.send(balance);
});

const approveLeave = catchAsync(async (req, res) => {
  const leave = await leaveService.approveLeave(req.params.leaveId, req.user.id);
  res.send(leave);
});

const rejectLeave = catchAsync(async (req, res) => {
  const leave = await leaveService.rejectLeave(req.params.leaveId, req.user.id, req.body.reason);
  res.send(leave);
});

const cancelLeave = catchAsync(async (req, res) => {
  console.log('userId', req.user);
  const leave = await leaveService.cancelLeave(req.params.leaveId, req.user._id);
  res.send(leave);
});

module.exports = {
  createLeave,
  getLeaves,
  getLeave,
  updateLeave,
  deleteLeave,
  getUserLeaves,
  getUserLeaveBalance,
  approveLeave,
  rejectLeave,
  cancelLeave,
};
