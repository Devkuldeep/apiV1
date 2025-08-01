# Attendance Stats API Documentation

## Overview
New comprehensive attendance statistics route that provides detailed analytics and insights based on user requests.

## Endpoint
```
GET /api/v1/attendance/stats
```

## Authentication & Authorization
- **Authentication**: Required (Bearer Token)
- **Authorization**: Admin, Manager roles only

## Query Parameters

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `userId` | ObjectId | No | Get stats for specific user | `64a7b8c9d1e2f3a4b5c6d7e8` |
| `startDate` | Date (ISO) | No | Custom start date | `2024-01-01` |
| `endDate` | Date (ISO) | No | Custom end date | `2024-01-31` |
| `period` | String | No | Predefined periods: `today`, `week`, `month`, `year` | `month` |
| `department` | String | No | Filter by department | `Engineering` |

## Response Structure

```json
{
  "success": true,
  "message": "Attendance statistics retrieved successfully",
  "data": {
    "dateRange": {
      "startDate": "2024-01-01T00:00:00.000Z",
      "endDate": "2024-01-31T23:59:59.999Z"
    },
    "overall": {
      "totalRecords": 450,
      "presentCount": 380,
      "absentCount": 45,
      "halfDayCount": 15,
      "lateCount": 10,
      "uniqueUserCount": 25,
      "presentPercentage": 84.44,
      "absentPercentage": 10.00
    },
    "departmentWise": [
      {
        "department": "Engineering",
        "totalRecords": 200,
        "presentCount": 170,
        "absentCount": 20,
        "halfDayCount": 8,
        "lateCount": 2,
        "uniqueUserCount": 10,
        "presentPercentage": 85.00
      }
    ],
    "dailyTrend": [
      {
        "date": "2024-01-01",
        "totalRecords": 25,
        "presentCount": 22,
        "absentCount": 2,
        "halfDayCount": 1,
        "lateCount": 0,
        "presentPercentage": 88.00
      }
    ],
    "topPerformers": [
      {
        "userId": "64a7b8c9d1e2f3a4b5c6d7e8",
        "userName": "John Doe",
        "email": "john@example.com",
        "department": "Engineering",
        "totalRecords": 20,
        "presentCount": 19,
        "absentCount": 1,
        "lateCount": 0,
        "attendancePercentage": 95.00
      }
    ],
    "holidays": 5,
    "events": 3
  }
}
```

## Example API Calls

### 1. Get Current Month Stats
```bash
GET /api/v1/attendance/stats?period=month
```

### 2. Get Today's Stats
```bash
GET /api/v1/attendance/stats?period=today
```

### 3. Get Stats for Specific User
```bash
GET /api/v1/attendance/stats?userId=64a7b8c9d1e2f3a4b5c6d7e8&period=month
```

### 4. Get Stats for Custom Date Range
```bash
GET /api/v1/attendance/stats?startDate=2024-01-01&endDate=2024-01-31
```

### 5. Get Department-wise Stats
```bash
GET /api/v1/attendance/stats?department=Engineering&period=month
```

### 6. Get Weekly Stats for All Departments
```bash
GET /api/v1/attendance/stats?period=week
```

## Features

### 📊 Overall Statistics
- Total attendance records
- Present, Absent, Half Day, Late counts
- Attendance percentages
- Unique user count

### 🏢 Department-wise Analysis
- Breakdown by department
- Individual department performance
- Comparative analysis

### 📈 Daily Trend Analysis
- Day-by-day attendance pattern
- Trend visualization data
- Performance tracking over time

### 🏆 Top Performers
- Users with highest attendance percentage
- Performance ranking
- Employee recognition data

### 📅 Contextual Information
- Holidays count in the period
- Events affecting attendance
- Working days calculation

## Use Cases

1. **HR Dashboard**: Get comprehensive overview of company attendance
2. **Department Reports**: Analyze specific department performance  
3. **Monthly Reviews**: Generate monthly attendance reports
4. **Performance Tracking**: Track employee attendance trends
5. **Compliance Monitoring**: Ensure attendance policy compliance

## Error Responses

```json
{
  "success": false,
  "message": "Error retrieving attendance statistics. Please check your input.",
  "error": "Specific error message"
}
```

## Notes

- If no period or date range is specified, defaults to current month
- Department filter works in combination with other filters
- Top performers are limited to top 10 users
- All percentages are rounded to 2 decimal places
- Weekends are automatically excluded from working days calculation
- Holidays and events that affect attendance are included in the analysis
