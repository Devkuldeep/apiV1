const httpStatus = require('http-status');
const catchAsync = require('../../../utils/catchAsync');
const { noticeService } = require('../../../services/index');
const pick = require('../../../utils/pick');

const createNotice = catchAsync(async (req, res) => {
  const notice = await noticeService.createNotice(req.body, req.user.id);
  res.status(httpStatus.CREATED).send(notice);
});

const getNotices = catchAsync(async (req, res) => {
  // Extract filter parameters
  // const filter = pick(req.query, ['title', 'category', 'priority', 'targetAudience']);

  const baseFilter = pick(req.query, ['title', 'category', 'priority', 'targetAudience']);
  const filter = { ...baseFilter };

  // Handle boolean parameters with proper conversion
  if (req.query.isActive !== undefined) {
    filter.isActive = req.query.isActive === 'true';
  }

  if (req.query.isPinned !== undefined) {
    filter.isPinned = req.query.isPinned === 'true';
  }

  // Handle date range parameters
  if (req.query.startDate || req.query.endDate) {
    filter.$and = filter.$and || [];

    if (req.query.startDate) {
      // Notices that are still valid after the specified start date
      // (either they end after this date or have no end date)
      filter.$and.push({
        $or: [{ endDate: { $gte: new Date(req.query.startDate) } }, { endDate: { $exists: false } }],
      });
    }

    if (req.query.endDate) {
      // Notices that start before the specified end date
      filter.$and.push({ startDate: { $lte: new Date(req.query.endDate) } });
    }
  }

  // Extract pagination and sorting options
  const options = pick(req.query, ['sortBy', 'limit', 'page']);
  const result = await noticeService.queryNotices(filter, options);
  res.send(result);
});

const getNotice = catchAsync(async (req, res) => {
  const notice = await noticeService.getNoticeById(req.params.noticeId);
  if (!notice) {
    res.status(httpStatus.NOT_FOUND).send({ message: 'Notice not found' });
    return;
  }
  res.send(notice);
});

const updateNotice = catchAsync(async (req, res) => {
  const notice = await noticeService.updateNoticeById(req.params.noticeId, req.body);
  res.send(notice);
});

const deleteNotice = catchAsync(async (req, res) => {
  await noticeService.deleteNoticeById(req.params.noticeId);
  res.status(httpStatus.NO_CONTENT).send();
});

const getUserNotices = catchAsync(async (req, res) => {
  console.log('ROLE: ', req.user.role);
  const notices = await noticeService.getUserNotices(req.user.id);
  res.send(notices);
});

const markNoticeAsRead = catchAsync(async (req, res) => {
  const notice = await noticeService.markNoticeAsRead(req.params.noticeId, req.user.id);
  res.send(notice);
});

module.exports = {
  createNotice,
  getNotices,
  getNotice,
  updateNotice,
  deleteNotice,
  getUserNotices,
  markNoticeAsRead,
};
