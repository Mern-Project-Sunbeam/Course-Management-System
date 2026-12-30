const db = require('../config/db');

const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const TYPE_MAP = { theory: 'Theory', practical: 'Practical', lab: 'Practical', assessment: 'Assessment' };
const STATUS_MAP = { scheduled: 'Scheduled', completed: 'Completed', cancelled: 'Cancelled' };

const toMin = (t) => {
    const [h, m] = t.split(':').map(Number);
    return h * 60 + m;
};

// POST /schedule/weekly/add
const addWschedule = async (req, res) => {
    let connection;
    try {
        const { courseId, moduleId, startDate, endDate, workingDays, sessions, status = 'scheduled', createdBy } = req.body || {};
        const created_by = createdBy ?? req.user?.userId ?? 1;

        if (!courseId || !moduleId || !startDate || !endDate || !Array.isArray(workingDays) || workingDays.length === 0 || !Array.isArray(sessions) || sessions.length === 0) {
            return res.status(400).json({ success: false, message: 'Invalid or missing required fields' });
        }

        const start = new Date(`${startDate}T00:00:00Z`);
        const end = new Date(`${endDate}T00:00:00Z`);
        if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
            return res.status(400).json({ success: false, message: 'Invalid startDate or endDate format' });
        }
        if (start > end) {
            return res.status(400).json({ success: false, message: 'startDate must be less than or equal to endDate' });
        }

        if (workingDays.some((d) => typeof d !== 'string' || !DAYS.includes(d.trim().toLowerCase()))) {
            return res.status(400).json({ success: false, message: 'Invalid workingDays value' });
        }
        const allowedDays = new Set(workingDays.map((d) => d.trim().toLowerCase()));

        const dbStatus = typeof status === 'string' ? STATUS_MAP[status.trim().toLowerCase()] : null;
        if (!dbStatus) {
            return res.status(400).json({ success: false, message: 'Invalid status. Allowed: Scheduled, Completed, Cancelled' });
        }

        // Validate sessions before starting the transaction
        const preparedSessions = [];
        for (const s of sessions) {
            if (!s || typeof s !== 'object' || !Array.isArray(s.staffIds) || s.staffIds.length === 0) {
                return res.status(400).json({ success: false, message: 'Each session requires a non-empty staffIds array' });
            }
            if (!s.startTime || !s.endTime || toMin(s.endTime) <= toMin(s.startTime)) {
                return res.status(400).json({ success: false, message: 'endTime must be greater than startTime' });
            }

            let sessionType = null;
            if (s.sessionType !== undefined && s.sessionType !== null && s.sessionType !== '') {
                sessionType = typeof s.sessionType === 'string' ? TYPE_MAP[s.sessionType.trim().toLowerCase()] : null;
                if (!sessionType) {
                    return res.status(400).json({ success: false, message: 'Invalid sessionType. Allowed: Theory, Practical (or lab), Assessment' });
                }
            }

            preparedSessions.push({ ...s, sessionType });
        }

        connection = await db.getConnection();
        await connection.beginTransaction();

        const sql =
            'INSERT INTO schedules (course_id, module_id, staff_id, schedule_date, start_time, end_time, session_type, topic, status, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';

        let sessionCount = 0;
        let assignmentCount = 0;

        for (let d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
            if (!allowedDays.has(DAYS[d.getUTCDay()])) continue;

            const scheduleDate = d.toISOString().slice(0, 10);

            for (const s of preparedSessions) {
                sessionCount++;
                for (const staffId of s.staffIds) {
                    await connection.execute(sql, [
                        courseId, moduleId, staffId, scheduleDate,
                        s.startTime, s.endTime, s.sessionType, s.topic ?? null, dbStatus, created_by,
                    ]);
                    assignmentCount++;
                }
            }
        }

        await connection.commit();
        return res.status(201).json({
            success: true,
            message: 'Weekly schedule created successfully',
            data: { courseId, moduleId, startDate, endDate, sessionCount, assignmentCount },
        });
    } catch (error) {
        if (connection) await connection.rollback();
        return res.status(500).json({ success: false, message: error.message });
    } finally {
        if (connection) connection.release();
    }
};

//schedule/weekly/all
const getAllWschedules = async (req, res) => {
    try {
        const sql = "select * from schedules"
        const [rs] = await db.execute(sql)
        return res.status(200).json({
            success: true,
            data: rs
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}
const getWscheduleById = async (req, res) => {
    try {
        const { scheduleId } = req.params
        const sql = "select * from  schedules where schedule_id = ?"
        const [rs] = await db.execute(sql, [scheduleId])

        if (rs.length === 0) {
            return res.status(404).json({
                success: false,
                message: "schedule not found"
            })
        }
        return res.status(200).json({
            success: true,
            data: rs[0]
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}
// PUT /schedule/weekly/:scheduleId
const updateWscheduleById = async (req, res) => {
    try {
        const { scheduleId } = req.params;
        const { staffId, scheduleDate, startTime, endTime, sessionType, topic, status } = req.body;

        const [existing] = await db.execute('SELECT * FROM schedules WHERE schedule_id = ?', [scheduleId]);
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: 'schedule not found' });
        }

        const dbSessionType = sessionType !== undefined
            ? (typeof sessionType === 'string' ? TYPE_MAP[sessionType.trim().toLowerCase()] : null)
            : existing[0].session_type;
        if (sessionType !== undefined && !dbSessionType) {
            return res.status(400).json({ success: false, message: 'Invalid sessionType. Allowed: Theory, Practical (or lab), Assessment' });
        }

        const dbStatus = status !== undefined
            ? (typeof status === 'string' ? STATUS_MAP[status.trim().toLowerCase()] : null)
            : existing[0].status;
        if (status !== undefined && !dbStatus) {
            return res.status(400).json({ success: false, message: 'Invalid status. Allowed: Scheduled, Completed, Cancelled' });
        }

        const nextStaffId = staffId ?? existing[0].staff_id;
        const nextDate = scheduleDate ?? existing[0].schedule_date;
        const nextStart = startTime ?? existing[0].start_time;
        const nextEnd = endTime ?? existing[0].end_time;
        const nextTopic = topic ?? existing[0].topic;

        if (toMin(nextEnd) <= toMin(nextStart)) {
            return res.status(400).json({ success: false, message: 'endTime must be greater than startTime' });
        }

        const sql =
            'UPDATE schedules SET staff_id = ?, schedule_date = ?, start_time = ?, end_time = ?, session_type = ?, topic = ?, status = ? WHERE schedule_id = ?';
        const [rs] = await db.execute(sql, [
            nextStaffId, nextDate, nextStart, nextEnd, dbSessionType, nextTopic, dbStatus, scheduleId,
        ]);

        return res.status(200).json({
            success: true,
            message: 'Schedule updated successfully',
            affectedRows: rs.affectedRows,
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};
// DELETE /schedule/weekly/:scheduleId
const deleteWscheduleById = async (req, res) => {
    try {
        const { scheduleId } = req.params;

        const [existing] = await db.execute('SELECT schedule_id FROM schedules WHERE schedule_id = ?', [scheduleId]);
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: 'schedule not found' });
        }

        const [logs] = await db.execute('SELECT COUNT(*) AS count FROM teaching_logs WHERE schedule_id = ?', [scheduleId]);
        if (logs[0].count > 0) {
            return res.status(409).json({
                success: false,
                message: 'Cannot delete schedule while dependent teaching logs exist',
            });
        }

        await db.execute('DELETE FROM schedules WHERE schedule_id = ?', [scheduleId]);
        return res.status(200).json({ success: true, message: 'Schedule deleted successfully' });
    } catch (error) {
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).json({
                success: false,
                message: 'Cannot delete schedule while dependent teaching logs exist',
            });
        }
        return res.status(500).json({ success: false, message: error.message });
    }
};
module.exports = { addWschedule, getAllWschedules, getWscheduleById, updateWscheduleById, deleteWscheduleById };