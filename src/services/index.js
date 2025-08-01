// Import services directly to avoid circular dependencies
const authService = require('./v1/authServices/auth.service');
const userService = require('./v1/userServices/user.service');
const tokenService = require('./v1/authServices/token.service');
const emailService = require('./v1/authServices/email.service');
const leaveService = require('./v1/leave/leave.service');
const leaveTypeService = require('./v1/leave/leaveType.service');
const authLogService = require('./v1/authLog/authLog.service');
const taskService = require('./v1/taskServices/task.service');
const quoteService = require('./v1/quoteServices/quote.service');
const attendanceService = require('./v1/attendanceServices/attendance.service');
const noticeService = require('./v1/notificationServices/notice.service');
const announcementService = require('./v1/notificationServices/announcement.service');
const notificationService = require('./v1/notificationServices/notification.service');
const eventServices = require('./v1/attendanceServices/event.service');
const holidayService = require('./v1/attendanceServices/holiday.service');
const performanceService = require('./v1/performanceServices/performance.service');
const bankAccountService = require('./v1/bankAccountServices/bankAccount.service');
const payrollService = require('./v1/payrollServices/payroll.service');
const salaryService = require('./v1/payrollServices/salary.service');
const payrollReportService = require('./v1/payrollServices/payrollReport.service');
const payoutService = require('./v1/payrollServices/payout.service');

// Export services
module.exports = {
  authService,
  userService,
  tokenService,
  emailService,
  leaveService,
  leaveTypeService,
  authLogService,
  taskService,
  quoteService,
  attendanceService,
  noticeService,
  announcementService,
  notificationService,
  eventServices,
  holidayService,
  performanceService,
  bankAccountService,
  payrollService,
  salaryService,
  payrollReportService,
  payoutService,
};
