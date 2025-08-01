const httpStatus = require('http-status');
const catchAsync = require('../../../utils/catchAsync');
const { taskService } = require('../../../services');
const pick = require('../../../utils/pick');

const createTask = catchAsync(async (req, res) => {
  const task = await taskService.createTask(req.body, req.user.id);
  res.status(httpStatus.CREATED).send(task);
});

const getTasks = catchAsync(async (req, res) => {
  // Create a base filter object
  const baseFilter = pick(req.query, ['status', 'priority', 'type', 'assigneeId']);
  const filter = { ...baseFilter };

  // Handle text search fields with partial matching
  if (req.query.title) {
    filter.title = { $regex: req.query.title, $options: 'i' }; // Case-insensitive partial match
  }

  if (req.query.description) {
    filter.description = { $regex: req.query.description, $options: 'i' }; // Case-insensitive partial match
  }

  // Handle date filtering separately
  if (req.query.deadline) {
    const dateFilter = {};
    if (req.query.deadlineFrom) {
      dateFilter.$gte = new Date(req.query.deadlineFrom);
    }
    if (req.query.deadlineTo) {
      dateFilter.$lte = new Date(req.query.deadlineTo);
    }
    if (Object.keys(dateFilter).length > 0) {
      filter.deadline = dateFilter;
    }
  }

  // Handle assignee filtering - convert string to ObjectId if needed
  if (filter.assigneeId && !Array.isArray(filter.assigneeId)) {
    filter.assigneeId = { $in: [filter.assigneeId] };
  }

  const options = pick(req.query, ['sortBy', 'limit', 'page']);
  const result = await taskService.queryTasks(filter, options);
  res.send(result);
});

const getTask = catchAsync(async (req, res) => {
  const task = await taskService.getTaskById(req.params.taskId);
  if (!task) {
    res.status(httpStatus.NOT_FOUND).send({ message: 'Task not found' });
    return;
  }
  res.send(task);
});

const updateTask = catchAsync(async (req, res) => {
  const task = await taskService.updateTaskById(req.params.taskId, req.body);
  res.send(task);
});

const deleteTask = catchAsync(async (req, res) => {
  await taskService.deleteTaskById(req.params.taskId);
  res.status(httpStatus.NO_CONTENT).send();
});

const getUserTasks = catchAsync(async (req, res) => {
  const options = pick(req.query, ['sortBy', 'limit', 'page']);
  const result = await taskService.getUserTasks(req.user.id, options);
  res.send(result);
});

const getTasksCreatedByUser = catchAsync(async (req, res) => {
  const options = pick(req.query, ['sortBy', 'limit', 'page']);
  const result = await taskService.getTasksCreatedByUser(req.user.id, options);
  res.send(result);
});

module.exports = {
  createTask,
  getTasks,
  getTask,
  updateTask,
  deleteTask,
  getUserTasks,
  getTasksCreatedByUser,
};
