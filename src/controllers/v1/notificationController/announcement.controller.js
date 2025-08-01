const httpStatus = require('http-status');
const catchAsync = require('../../../utils/catchAsync');
const { announcementService } = require('../../../services');

const createGlobalAnnouncement = catchAsync(async (req, res) => {
  const announcement = await announcementService.createGlobalAnnouncement(req.body, req.user.id);
  res.status(httpStatus.CREATED).send(announcement);
});

const createTargetedAnnouncement = catchAsync(async (req, res) => {
  const announcement = await announcementService.createTargetedAnnouncement(req.body, req.user.id);
  res.status(httpStatus.CREATED).send(announcement);
});

const getUserAnnouncements = catchAsync(async (req, res) => {
  const announcements = await announcementService.getUserAnnouncements(req.user.id);
  res.send(announcements);
});

module.exports = {
  createGlobalAnnouncement,
  createTargetedAnnouncement,
  getUserAnnouncements,
};
