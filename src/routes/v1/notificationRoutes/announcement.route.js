const express = require('express');
const { authenticate, authorize } = require('../../../middlewares/auth.middleware');
const validate = require('../../../middlewares/validate');
const { announcementValidation } = require('../../../validations/index');
const { announcementController } = require('../../../controllers');

const router = express.Router();

router.route('/global').post(authenticate, authorize(['admin', 'manager']), validate(announcementValidation.createGlobalAnnouncement), announcementController.createGlobalAnnouncement);

router.route('/targeted').post(authenticate, authorize(['admin', 'manager']), validate(announcementValidation.createTargetedAnnouncement), announcementController.createTargetedAnnouncement);

router.route('/user').get(authenticate, announcementController.getUserAnnouncements);

module.exports = router;
