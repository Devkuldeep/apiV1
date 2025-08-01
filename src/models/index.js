// User related models
module.exports.User = require('./user/user.model.js');
module.exports.Token = require('./user/token.model');
module.exports.Address = require('./address/address.model');
module.exports.AuthLog = require('./user/authLog.model.js');

// Role and permissions
module.exports.Role = require('./access/role.model.js');
module.exports.Permission = require('./access/permission.model');

// Task management
module.exports.Task = require('./task/task.model');

// Leave management
module.exports.Leave = require('./leave/leave.model.js');
module.exports.LeaveType = require('./leave/leaveType.model');

// Performance management
module.exports.Performance = require('./performance/performance.model');

// Training management
module.exports.Training = require('./training/training.model');
module.exports.TrainingEnrollment = require('./training/trainingEnrollment.model.js');

// Asset management
module.exports.Asset = require('./asset/asset.model.js');
module.exports.AssetAssignment = require('./asset/assetAssignment.model');

// Miscellaneous
module.exports.Quote = require('./misc/quote.model.js');
module.exports.Attendance = require('./attendance/attendance.model.js');
module.exports.Holiday = require('./attendance/holiday.model.js');
module.exports.Event = require('./attendance/event.model.js');

// Notifications
module.exports.Notification = require('./notification/notification.model.js');
module.exports.Notice = require('./notification/notice.model');

// Bank Account
module.exports.BankAccount = require('./user/bankAccount.model.js');

// Payroll management
module.exports.Payroll = require('./payroll/payroll.model.js');
module.exports.Salary = require('./payroll/salary.model.js');
module.exports.PayrollReport = require('./payroll/payrollReport.model');
module.exports.Payout = require('./payroll/payout.model.js');

// Payment management
module.exports.Transaction = require('./payment/transaction.model.js');
