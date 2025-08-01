const httpStatus = require('http-status');
const catchAsync = require('../../../utils/catchAsync');
const { authLogService } = require('../../../services');
const pick = require('../../../utils/pick');

const getAuthLogs = catchAsync(async (req, res) => {
  const filter = pick(req.query, ['userId', 'action', 'status', 'ip', 'device', 'startDate', 'endDate']);
  const options = pick(req.query, ['sortBy', 'limit', 'page']);
  const result = await authLogService.queryAuthLogs(filter, options);
  res.send(result);
});

const getAuthLog = catchAsync(async (req, res) => {
  const authLog = await authLogService.getAuthLogById(req.params.authLogId);
  if (!authLog) {
    res.status(httpStatus.NOT_FOUND).send({ message: 'Auth log not found' });
    return;
  }
  res.send(authLog);
});

const deleteAuthLog = catchAsync(async (req, res) => {
  await authLogService.deleteAuthLogById(req.params.authLogId);
  res.status(httpStatus.NO_CONTENT).send();
});

const getUserAuthLogs = catchAsync(async (req, res) => {
  const options = pick(req.query, ['sortBy', 'limit', 'page']);
  const result = await authLogService.getUserAuthLogs(req.user.id, options);
  res.send(result);
});

module.exports = {
  getAuthLogs,
  getAuthLog,
  deleteAuthLog,
  getUserAuthLogs,
};
