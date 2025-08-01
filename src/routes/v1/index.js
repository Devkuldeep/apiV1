const express = require('express');
const authRoute = require('./authRoutes/auth.route');
const userRoute = require('./userRoutes/user.route');
const announcementRoute = require('./notificationRoutes/announcement.route');
const attendanceRoute = require('./attendanceRoutes/attendance.route');
const payrollRoute = require('./payrollRoutes/payroll.route');
const payoutRoute = require('./payrollRoutes/payout.route');
const holidayRoute = require('./attendanceRoutes/holiday.route');
const eventRoute = require('./attendanceRoutes/event.route');
const noticeRoute = require('./notificationRoutes/notice.route');
const salaryRoute = require('./payrollRoutes/salary.route');
const leaveRoute = require('./leaveRoutes/leave.route');
const leaveTypeRoute = require('./leaveRoutes/leaveType.route');
const bankAccountRoute = require('./bankAccountRoutes/bankAccount.route');
const payrollReportRoute = require('./payrollRoutes/payrollReport.route');
const authLogRoute = require('./authRoutes/authLog.route');
const taskRoute = require('./taskRoutes/task.route');
const quoteRoute = require('./quoteRoutes/quote.route');
const performanceRoute = require('./performanceRoutes/performance.route');
const contactRoute = require('./contactRoutes/contact.route');

const router = express.Router();

const defaultRoutes = [
  {
    path: '/auth',
    route: authRoute,
  },
  {
    path: '/users',
    route: userRoute,
  },
  {
    path: '/announcements',
    route: announcementRoute,
  },
  {
    path: '/attendances',
    route: attendanceRoute,
  },
  {
    path: '/payroll',
    route: payrollRoute,
  },
  {
    path: '/payouts',
    route: payoutRoute,
  },
  {
    path: '/holidays',
    route: holidayRoute,
  },
  {
    path: '/events',
    route: eventRoute,
  },
  {
    path: '/notices',
    route: noticeRoute,
  },
  {
    path: '/salary',
    route: salaryRoute,
  },
  {
    path: '/leaves',
    route: leaveRoute,
  },
  {
    path: '/leave-types',
    route: leaveTypeRoute,
  },
  {
    path: '/auth-logs',
    route: authLogRoute,
  },
  {
    path: '/tasks',
    route: taskRoute,
  },
  {
    path: '/quotes',
    route: quoteRoute,
  },
  {
    path: '/performance',
    route: performanceRoute,
  },
  {
    path: '/bank-accounts',
    route: bankAccountRoute,
  },
  {
    path: '/payroll-reports',
    route: payrollReportRoute,
  },
  {
    path: '/contacts',
    route: contactRoute,
  },
];

defaultRoutes.forEach((route) => {
  router.use(route.path, route.route);
});

module.exports = router;
