const express = require('express');
const { authenticate, authorize } = require('../../../middlewares/auth.middleware');
const validate = require('../../../middlewares/validate');
const { noticeValidation } = require('../../../validations/index');
const { noticeController } = require('../../../controllers');

const router = express.Router();

router
  .route('/')
  .post(authenticate, authorize(['admin', 'manager']), validate(noticeValidation.createNotice), noticeController.createNotice)
  .get(authenticate, validate(noticeValidation.getNotices), noticeController.getNotices);

router.route('/user/me').get(authenticate, noticeController.getUserNotices);

router
  .route('/:noticeId')
  .get(authenticate, validate(noticeValidation.getNotice), noticeController.getNotice)
  .patch(authenticate, authorize(['admin', 'manager']), validate(noticeValidation.updateNotice), noticeController.updateNotice)
  .delete(authenticate, authorize(['admin', 'manager']), validate(noticeValidation.deleteNotice), noticeController.deleteNotice);

router.route('/:noticeId/read').post(authenticate, validate(noticeValidation.markNoticeAsRead), noticeController.markNoticeAsRead);

module.exports = router;
