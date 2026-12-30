const db = require("../config/db");

const getAdminDashBoard = async (req, res) => {
    try {
        const sql =
            "select count(*) as activeStaff from users where role = ? and status = ?";
        const [staffRows] = await db.execute(sql, ["Staff", "Active"]);

        const [courseRows] = await db.execute(
            `SELECT
     COUNT(*) AS totalCourses,
     COALESCE(SUM(status = 'Ongoing'), 0) AS ongoingCourses,
     COALESCE(SUM(status = 'Planned'), 0) AS upcomingCourses
   FROM courses`,
        );
        const [scheduleRows] = await db.execute(
            `SELECT
     COUNT(*) AS totalSchedules,
     COALESCE(SUM(status = 'Completed'), 0) AS completedSchedules
   FROM schedules`,
        );
        const [logRows] = await db.execute(
            `SELECT
     COUNT(*) AS totalLogs,
     COALESCE(SUM(status = 'Pending'), 0) AS pendingLogs,
     COALESCE(SUM(status = 'Approved'), 0) AS approvedLogs,
     COALESCE(SUM(status = 'Rejected'), 0) AS rejectedLogs,
     COALESCE(SUM(CASE WHEN status = 'Approved' THEN hours_completed ELSE 0 END), 0) AS totalApprovedHours
   FROM teaching_logs`,
        );

        return res.status(200).json({
            success: true,
            data: {
                activeStaff: Number(staffRows[0].activeStaff),
                courses: {
                    total: Number(courseRows[0].totalCourses),
                    ongoing: Number(courseRows[0].ongoingCourses),
                    upcoming: Number(courseRows[0].upcomingCourses),
                },
                schedules: {
                    total: Number(scheduleRows[0].totalSchedules),
                    completed: Number(scheduleRows[0].completedSchedules),
                },
                teachingLogs: {
                    total: Number(logRows[0].totalLogs),
                    pending: Number(logRows[0].pendingLogs),
                    approved: Number(logRows[0].approvedLogs),
                    rejected: Number(logRows[0].rejectedLogs),
                },
                totalApprovedHours: Number(logRows[0].totalApprovedHours),
            },
        });
    } catch (err) {
        console.log(err);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
};

const getStaffDashboard = async (req , res) => {
    try {
        const staffId = req.user.userId;
        const [scheduleRows] = await db.execute(
      `SELECT
         COUNT(*) AS totalSchedules,
         COALESCE(SUM(status = 'Scheduled'), 0) AS upcomingSchedules,
         COALESCE(SUM(status = 'Completed'), 0) AS completedSchedules,
         COALESCE(SUM(status = 'Scheduled' AND schedule_date < CURDATE()), 0) AS missedSchedules
       FROM schedules
       WHERE staff_id = ?`,
      [staffId]
    );

    const [logRows] = await db.execute(
      `SELECT
         COUNT(*) AS totalLogs,
         COALESCE(SUM(status = 'Pending'), 0) AS pendingLogs,
         COALESCE(SUM(status = 'Approved'), 0) AS approvedLogs,
         COALESCE(SUM(status = 'Rejected'), 0) AS rejectedLogs,
         COALESCE(SUM(CASE WHEN status = 'Approved' THEN hours_completed ELSE 0 END), 0) AS approvedHours
       FROM teaching_logs
       WHERE staff_id = ?`,
      [staffId]
    );

    return res.status(200).json({
      success: true,
      data: {
        schedules: {
          total: Number(scheduleRows[0].totalSchedules),
          upcoming: Number(scheduleRows[0].upcomingSchedules),
          completed: Number(scheduleRows[0].completedSchedules),
          missed: Number(scheduleRows[0].missedSchedules),
        },
        teachingLogs: {
          total: Number(logRows[0].totalLogs),
          pending: Number(logRows[0].pendingLogs),
          approved: Number(logRows[0].approvedLogs),
          rejected: Number(logRows[0].rejectedLogs),
        },
        approvedHours: Number(logRows[0].approvedHours),
      },
    });
    }catch(err) {
        console.log(err);
        return res.status(500).json({
            success : false,
            message : "Internal Server Error"
        })
    }
}


module.exports = {getAdminDashBoard , getStaffDashboard}
