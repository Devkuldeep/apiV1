const httpStatus = require('http-status');
const { Task, Notification } = require('../../../models');
const ApiError = require('../../../utils/ApiError');
const notificationService = require('../notificationServices/notification.service');

/**
 * Create a task
 * @param {Object} taskBody
 * @param {ObjectId} userId - ID of user creating the task
 * @returns {Promise<Task>}
 */
const createTask = async (taskBody, userId) => {
  const task = await Task.create({
    ...taskBody,
    createdById: userId,
  });

  // Create notifications for assignees
  try {
    if (task.assigneeId && task.assigneeId.length > 0) {
      const notificationData = {
        title: `New Task: ${task.title}`,
        message: `You have been assigned a new task: ${task.title}`,
        type: 'info',
        category: 'task',
        sender: userId,
        isActionRequired: true,
        actionUrl: `/tasks/${task._id}`,
        relatedTo: {
          model: 'Task',
          id: task._id,
        },
      };

      await notificationService.createNotificationsForUsers(task.assigneeId, notificationData);
    }
  } catch (error) {
    console.error('Error creating task notifications:', error);
    // Don't fail task creation if notification creation fails
  }

  return task;
};

/**
 * Query for tasks
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @returns {Promise<QueryResult>}
 */
const queryTasks = async (filter, options) => {
  // Add populate options to the options object
  options.populateOptions = [
    {
      path: 'assigneeId',
      select: 'fullName email phoneNumber username role isActivated',
    },
    {
      path: 'createdById',
      select: 'fullName email phoneNumber username role',
    },
  ];

  return Task.paginate(filter, options);
};

/**
 * Get task by id
 * @param {ObjectId} id
 * @returns {Promise<Task>}
 */
const getTaskById = async (id) => {
  return Task.findById(id)
    .populate({
      path: 'assigneeId',
      select: 'fullName email phoneNumber username role isActivated',
    })
    .populate({
      path: 'createdById',
      select: 'fullName email phoneNumber username role',
    });
};

/**
 * Update task by id
 * @param {ObjectId} taskId
 * @param {Object} updateBody
 * @param {ObjectId} [updatedBy] - ID of user updating the task
 * @returns {Promise<Task>}
 */
const updateTaskById = async (taskId, updateBody, updatedBy) => {
  const task = await getTaskById(taskId);
  if (!task) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Task not found');
  }

  // Check if status is being updated to 'Completed'
  const isCompleted = updateBody.status === 'Completed' && task.status !== 'Completed';

  // Check if assignees are being changed
  const hasNewAssignees = updateBody.assigneeId && JSON.stringify(task.assigneeId) !== JSON.stringify(updateBody.assigneeId);

  // Store old assignees for comparison
  const oldAssigneeIds = task.assigneeId ? task.assigneeId.map((id) => id.toString()) : [];

  // Update the task
  Object.assign(task, updateBody);
  await task.save();

  // Create notifications based on changes
  try {
    // If task is marked as completed, notify creator
    if (isCompleted) {
      const completionNotification = {
        title: `Task Completed: ${task.title}`,
        message: `The task "${task.title}" has been marked as completed`,
        type: 'success',
        category: 'task',
        recipients: [task.createdById],
        sender: updatedBy || task.createdById,
        relatedTo: {
          model: 'Task',
          id: task._id,
        },
      };

      await Notification.create(completionNotification);
    }

    // If assignees changed, notify new assignees
    if (hasNewAssignees && task.assigneeId && task.assigneeId.length > 0) {
      // Find new assignees that weren't in the original list
      const newAssigneeIds = task.assigneeId.map((id) => id.toString()).filter((id) => !oldAssigneeIds.includes(id));

      if (newAssigneeIds.length > 0) {
        const assignmentNotification = {
          title: `Task Assignment: ${task.title}`,
          message: `You have been assigned to the task: ${task.title}`,
          type: 'info',
          category: 'task',
          sender: updatedBy || task.createdById,
          isActionRequired: true,
          actionUrl: `/tasks/${task._id}`,
          relatedTo: {
            model: 'Task',
            id: task._id,
          },
        };

        await notificationService.createNotificationsForUsers(newAssigneeIds, assignmentNotification);
      }
    }

    // If task details are updated, notify all assignees
    if (!isCompleted && !hasNewAssignees && task.assigneeId && task.assigneeId.length > 0) {
      const updateNotification = {
        title: `Task Updated: ${task.title}`,
        message: `A task assigned to you has been updated: ${task.title}`,
        type: 'info',
        category: 'task',
        sender: updatedBy || task.createdById,
        relatedTo: {
          model: 'Task',
          id: task._id,
        },
      };

      await notificationService.createNotificationsForUsers(task.assigneeId, updateNotification);
    }
  } catch (error) {
    console.error('Error creating task update notifications:', error);
    // Don't fail task update if notification creation fails
  }

  return task;
};

/**
 * Delete task by id
 * @param {ObjectId} taskId
 * @returns {Promise<Task>}
 */
const deleteTaskById = async (taskId) => {
  const task = await getTaskById(taskId);
  if (!task) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Task not found');
  }
  await Task.deleteOne({ _id: taskId });
  return task;
};

/**
 * Get tasks assigned to a user
 * @param {ObjectId} userId
 * @param {Object} options - Query options
 * @returns {Promise<QueryResult>}
 */
const getUserTasks = async (userId, options) => {
  const filter = { assigneeId: userId };
  return queryTasks(filter, options);
};

/**
 * Get tasks created by a user
 * @param {ObjectId} userId
 * @param {Object} options - Query options
 * @returns {Promise<QueryResult>}
 */
const getTasksCreatedByUser = async (userId, options) => {
  const filter = { createdById: userId };
  return queryTasks(filter, options);
};

module.exports = {
  createTask,
  queryTasks,
  getTaskById,
  updateTaskById,
  deleteTaskById,
  getUserTasks,
  getTasksCreatedByUser,
};
