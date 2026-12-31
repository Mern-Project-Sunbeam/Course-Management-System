const db = require('../config/db');
const SCHEDULE_STATUS_MAP = {
    scheduled: 'Scheduled',
    completed: 'Completed',
    cancelled: 'Cancelled',
};

const normalizeStatus = (status) => {
    if (typeof status !== 'string') return null;
    return SCHEDULE_STATUS_MAP[status.trim().toLowerCase()] || null;
};

//schedule/add
const addSchedule = async (req, res) => {
    try {
        const {
            courseId,
            moduleId,
            staffIds,
            staffId,
            scheduleDate,
            startTime,
            endTime,
            sessionType = null,
            topic = null,
            status = 'scheduled',
            createdBy,
            created_by,
        } = req.body;

        // API doc sends staffIds as an array (e.g. [2]); schedules.staff_id stores a single INT
        const resolvedStaffId = Array.isArray(staffIds)
            ? staffIds[0]
            : (staffIds ?? staffId);

        // Once Auth is added, req.user.userId should be used instead of falling back to 1
        const resolvedCreatedBy = createdBy ?? created_by ?? req.user?.userId ?? 1;

        if (!courseId || !moduleId || !resolvedStaffId || !scheduleDate || !startTime || !endTime) {
            return res.status(400).json({
                success: false,
                message: 'courseId, moduleId, staffIds (or staffId), scheduleDate, startTime, and endTime are required',
            });
        }

        const dbStatus = normalizeStatus(status);
        if (!dbStatus) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status. Allowed values: Scheduled, Completed, Cancelled',
            });
        }

        const sql =
            'INSERT INTO schedules (course_id, module_id, staff_id, schedule_date, start_time, end_time, session_type, topic, status, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';

        const [rs] = await db.execute(sql, [
            courseId,
            moduleId,
            resolvedStaffId,
            scheduleDate,
            startTime,
            endTime,
            sessionType,
            topic,
            dbStatus,
            resolvedCreatedBy,
        ]);

        return res.status(201).json({
            success: true,
            message: 'Schedule Added Successfully',
            data: {
                scheduleId: rs.insertId,
                courseId,
                moduleId,
                staffId: resolvedStaffId,
                scheduleDate,
                startTime,
                endTime,
                sessionType,
                topic,
                status: dbStatus,
                createdBy: resolvedCreatedBy,
            },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

//schedule/all
const getSchedules = async (req, res) => {
    try {
        const sql = "select * from schedules"
        const [rs] = await db.execute(sql)

        return res.status(200).json({
            success: true,
            data: rs,
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        })
    }
}
// GET /schedule/my
const getMySchedules = async (req, res) => {
    try {
        const staffId = req.user?.userId;
        if (!staffId) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized: user ID missing in token',
            });
        }

        const sql = `
            SELECT
                s.schedule_id,
                s.course_id,
                c.course_name,
                s.module_id,
                m.module_name,
                s.staff_id,
                s.schedule_date,
                s.start_time,
                s.end_time,
                s.session_type,
                s.topic,
                s.status,
                s.created_by,
                s.created_at
            FROM schedules s
            JOIN courses c ON c.course_id = s.course_id
            JOIN modules m ON m.module_id = s.module_id
            WHERE s.staff_id = ?
            ORDER BY s.schedule_date ASC, s.start_time ASC
        `;

        const [rs] = await db.execute(sql, [staffId]);

        return res.status(200).json({
            success: true,
            data: rs,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

//schedule/:scheduleId
const getScheduleById = async (req, res) => {
    try {
        const { scheduleId } = req.params;
        const sql = "select * from schedules where schedule_id = ?"
        const [rs] = await db.execute(sql, [scheduleId])

        if (rs.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Schedule not found"
            })
        }
        return res.status(200).json({
            success: true,
            data: rs[0],
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

//schedule/:scheduleId (update)
const updateScheduleById = async (req, res) => {
    try {
        const { scheduleId } = req.params;
        
        const {
            scheduleDate,
            schedule_date,
            startTime,
            start_time,
            endTime,
            end_time,
            sessionType,
            session_type,
            topic,
            status,
        } = req.body;

        const dbStatus = status !== undefined ? normalizeStatus(status) : null;
        if (status !== undefined && !dbStatus) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status. Allowed values: Scheduled, Completed, Cancelled',
            });
        }

        const [existing] = await db.execute(
            'SELECT * FROM schedules WHERE schedule_id = ?',
            [scheduleId]
        );
        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Schedule not found',
            });
        }

        const nextScheduleDate = scheduleDate ?? schedule_date;
        const nextStartTime = startTime ?? start_time;
        const nextEndTime = endTime ?? end_time;
        const nextSessionType = sessionType ?? session_type;

        const updatedScheduleDate =
            nextScheduleDate ??  existing[0].schedule_date;
        const updatedStartTime =
            nextStartTime ??  existing[0].start_time;
        const updatedEndTime =
            nextEndTime ??  existing[0].end_time;
        const updatedSession =
            nextSessionType ?? existing[0].session_type;
        const updatedTopic =
            topic ?? existing[0].topic;
        const updatedStatus =
            dbStatus ?? existing[0].status;

        const sql =
            "UPDATE schedules SET schedule_date = ?, start_time = ?, end_time = ?, session_type = ?, topic = ?, status = ? WHERE schedule_id = ?"
        const [rs] = await db.execute(sql, [
                updatedScheduleDate,
                updatedStartTime,
                updatedEndTime,
                updatedSession,
                updatedTopic,
                updatedStatus,
                scheduleId,
            ]);

        return res.status(200).json({
            success: true,
            message: 'Schedule updated successfully',
            row: rs.affectedRows,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

//schedule/:scheduleId (delete)
const deleteScheduleById = async (req, res) => {
    try {
        const { scheduleId } = req.params;

        const [existing] = await db.execute(
            "SELECT schedule_id FROM schedules WHERE schedule_id = ?",
            [scheduleId]
        );
        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Schedule not found",
            });
        }

        const [logs] = await db.execute(
            "SELECT COUNT(*) AS count FROM teaching_logs WHERE schedule_id = ?",
            [scheduleId]
        );
        if (logs[0].count > 0) {
            return res.status(409).json({
                success: false,
                message: "Cannot delete schedule while dependent teaching logs exist",
            });
        }

        await db.execute(
            "DELETE FROM schedules WHERE schedule_id = ?",
            [scheduleId]
        );

        return res.status(200).json({
            success: true,
            message: "Schedule deleted successfully",
        });
    } catch (error) {
        if (error.code === "ER_ROW_IS_REFERENCED_2") {
            return res.status(409).json({
                success: false,
                message: "Cannot delete schedule while dependent teaching logs exist",
            });
        }
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

module.exports = {
    addSchedule,
    getSchedules,
    getMySchedules,
    getScheduleById,
    updateScheduleById,
    deleteScheduleById,
}

