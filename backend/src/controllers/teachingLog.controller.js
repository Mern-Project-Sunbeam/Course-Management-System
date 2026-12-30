
const db = require('../config/db');

// 1. ADD TEACHING LOG
const addTeachingLog = async (req, res) => {
    try {
        const staffId = req.user.userId;

        const {
            scheduleId,
            topicsCovered,
            actualStartTime,
            actualEndTime,
            hoursCompleted,
            remarks
        } = req.body;

        if (!scheduleId || !topicsCovered || !actualStartTime ||
            !actualEndTime || !hoursCompleted) {
            return res.status(400).json({
                success: false,
                message: 'All required fields must be provided.'
            });
        }

        if (Number(hoursCompleted) <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Hours completed must be greater than zero.'
            });
        }

        // Check schedule assignment
        const [schedules] = await db.execute(
            'SELECT schedule_id, staff_id FROM schedules WHERE schedule_id = ?',
            [scheduleId]
        );

        if (schedules.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Schedule not found.'
            });
        }

        if (schedules[0].staff_id !== staffId) {
            return res.status(403).json({
                success: false,
                message: 'You are not assigned to this schedule.'
            });
        }

        // Check existing teaching log
        const [existing] = await db.execute(
            'SELECT log_id FROM teaching_logs WHERE schedule_id = ?',
            [scheduleId]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'Teaching log already exists for this schedule.'
            });
        }

        await db.execute(
            `INSERT INTO teaching_logs
            (schedule_id, staff_id, topics_covered, actual_start_time,
            actual_end_time, hours_completed, remarks, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, 'Pending')`,
            [
                scheduleId,
                staffId,
                topicsCovered,
                actualStartTime,
                actualEndTime,
                hoursCompleted,
                remarks || null
            ]
        );

        return res.status(201).json({
            success: true,
            message: 'Teaching log submitted successfully with pending status.'
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({
            success: false,
            message: 'Internal server error.'
        });
    }
};


// 2. GET MY TEACHING LOGS
const getMyLogs = async (req, res) => {
    try {
        const [logs] = await db.execute(
            `SELECT * FROM teaching_logs
             WHERE staff_id = ?
             ORDER BY submitted_at DESC`,
            [req.user.userId]
        );

        return res.status(200).json({
            success: true,
            data: logs
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({
            success: false,
            message: 'Internal server error.'
        });
    }
};


// 3. GET ALL TEACHING LOGS (ADMIN)
const getAllLogs = async (req, res) => {
    try {
        const [logs] = await db.execute(
            `SELECT tl.*, u.name AS staff_name,
                    s.schedule_date, s.topic
             FROM teaching_logs tl
             JOIN users u ON tl.staff_id = u.user_id
             JOIN schedules s ON tl.schedule_id = s.schedule_id
             ORDER BY tl.submitted_at DESC`
        );

        return res.status(200).json({
            success: true,
            data: logs
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({
            success: false,
            message: 'Internal server error.'
        });
    }
};


// 4. GET TEACHING LOG BY ID
const getLogById = async (req, res) => {
    try {
        const { logId } = req.params;

        const [logs] = await db.execute(
            'SELECT * FROM teaching_logs WHERE log_id = ?',
            [logId]
        );

        if (logs.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Teaching log not found.'
            });
        }

        const log = logs[0];

        if (
            req.user.role.toLowerCase() === 'staff' &&
            log.staff_id !== req.user.userId
        ) {
            return res.status(403).json({
                success: false,
                message: 'You can only view your own teaching logs.'
            });
        }

        return res.status(200).json({
            success: true,
            data: log
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({
            success: false,
            message: 'Internal server error.'
        });
    }
};


// 5. UPDATE TEACHING LOG
const updateTeachingLog = async (req, res) => {
    try {
        const { logId } = req.params;

        const {
            topicsCovered,
            actualStartTime,
            actualEndTime,
            hoursCompleted,
            remarks
        } = req.body;

        const [logs] = await db.execute(
            'SELECT * FROM teaching_logs WHERE log_id = ?',
            [logId]
        );

        if (logs.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Teaching log not found.'
            });
        }

        const log = logs[0];

        if (log.staff_id !== req.user.userId) {
            return res.status(403).json({
                success: false,
                message: 'You can only update your own teaching logs.'
            });
        }

        if (log.status === 'Approved') {
            return res.status(409).json({
                success: false,
                message: 'Approved teaching logs cannot be updated.'
            });
        }

        if (!topicsCovered || !actualStartTime ||
            !actualEndTime || hoursCompleted === undefined ||
            Number(hoursCompleted) <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields with valid values.'
            });
        }

        await db.execute(
            `UPDATE teaching_logs
             SET topics_covered = ?,
                 actual_start_time = ?,
                 actual_end_time = ?,
                 hours_completed = ?,
                 remarks = ?,
                 status = 'Pending',
                 reviewed_by = NULL,
                 rejection_reason = NULL,
                 reviewed_at = NULL
             WHERE log_id = ?`,
            [
                topicsCovered,
                actualStartTime,
                actualEndTime,
                hoursCompleted,
                remarks || null,
                logId
            ]
        );

        return res.status(200).json({
            success: true,
            message: 'Teaching log updated successfully and set to pending.'
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({
            success: false,
            message: 'Internal server error.'
        });
    }
};


// 6. DELETE TEACHING LOG
const deleteTeachingLog = async (req, res) => {
    try {
        const { logId } = req.params;

        const [logs] = await db.execute(
            'SELECT * FROM teaching_logs WHERE log_id = ?',
            [logId]
        );

        if (logs.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Teaching log not found.'
            });
        }

        const log = logs[0];

        if (log.staff_id !== req.user.userId) {
            return res.status(403).json({
                success: false,
                message: 'You can only delete your own teaching logs.'
            });
        }

        if (log.status === 'Approved') {
            return res.status(409).json({
                success: false,
                message: 'Approved teaching logs cannot be deleted.'
            });
        }

        await db.execute(
            'DELETE FROM teaching_logs WHERE log_id = ?',
            [logId]
        );

        return res.status(200).json({
            success: true,
            message: 'Teaching log deleted successfully.'
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({
            success: false,
            message: 'Internal server error.'
        });
    }
};


// 7. REVIEW TEACHING LOG (ADMIN)
const reviewTeachingLog = async (req, res) => {
    try {
        const { logId } = req.params;
        const { status, rejectionReason } = req.body;

        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Status must be approved or rejected.'
            });
        }

        if (status === 'rejected' && !rejectionReason?.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Rejection reason is required.'
            });
        }

        const [logs] = await db.execute(
            'SELECT * FROM teaching_logs WHERE log_id = ?',
            [logId]
        );

        if (logs.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Teaching log not found.'
            });
        }

        if (logs[0].status !== 'Pending') {
            return res.status(409).json({
                success: false,
                message: 'Only pending teaching logs can be reviewed.'
            });
        }

        const newStatus =
            status === 'approved' ? 'Approved' : 'Rejected';

        await db.execute(
            `UPDATE teaching_logs
             SET status = ?,
                 reviewed_by = ?,
                 rejection_reason = ?,
                 reviewed_at = CURRENT_TIMESTAMP
             WHERE log_id = ?`,
            [
                newStatus,
                req.user.userId,
                status === 'rejected' ? rejectionReason : null,
                logId
            ]
        );

        // One staff member per schedule in the current database.
        // Mark schedule completed when its log is approved.
        if (newStatus === 'Approved') {
            await db.execute(
                `UPDATE schedules
                 SET status = 'Completed'
                 WHERE schedule_id = ?`,
                [logs[0].schedule_id]
            );
        }

        return res.status(200).json({
            success: true,
            message: `Teaching log ${status} successfully.`
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({
            success: false,
            message: 'Internal server error.'
        });
    }
};


module.exports = {
    addTeachingLog,
    getMyLogs,
    getAllLogs,
    getLogById,
    updateTeachingLog,
    deleteTeachingLog,
    reviewTeachingLog
};
