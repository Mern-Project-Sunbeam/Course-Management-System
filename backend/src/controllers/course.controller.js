const db = require('../config/db')

// -- POST : Adding Courses

const addCourse = async (req, res) => {
    try {
        const {
            courseName,
            description = null,
            startDate = null,
            endDate = null,
            totalPlannedHours = null,
            status = 'Planned',
        } = req.body
        if (!courseName) {
            return res.status(400).json({
                success: false,
                message: "courseName is required"
            })

        }
        const allowedStatuses = ['Planned', 'Ongoing', 'Completed']
        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid Status. Allowed values : Planned ,Ongoing ,Completed'
            })
        }

        const sql = 'insert into courses(course_name,description,start_date,end_date,total_planned_hours,status) values(?,?,?,?,?,?)'
        const [result] = await db.execute(sql, [courseName, description, startDate, endDate, totalPlannedHours, status])

        return res.status(201).json({
            success: true,
            message: 'Course Created Successfully',
            data: {
                courseId: result.insertId,
                courseName,
                description,
                startDate,
                endDate,
                totalPlannedHours,
                status
            }
        })
    } catch (err) {
        console.log('Error :', err)
        return res.status(500).json({
            success: false,
            message: err.message,
        })
    }

}
// -- GET : View All Courses

const getAllCourses = async (req, res) => {
    try {

        const sql = 'select * from courses'
        const [rows] = await db.execute(sql)
        return res.status(200).json({
            success: true,
            data: rows,
        })

    } catch (err) {
        console.log("Error", err)
        return res.status(500).json({
            success: false,
            message: err.message
        })


    }
}


// -- GET : get by course Id

const getCourseById = async (req, res) => {
    try {
        const { courseId } = req.params;

        const sql = 'SELECT * FROM courses WHERE course_id = ?';
        const [rows] = await db.execute(sql, [courseId]);

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Course not found',
            });
        }

        return res.status(200).json({
            success: true,
            data: rows[0],
        });
    } catch (err) {
        console.log('Error : ', err);
        return res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};

// -- PUT : update the course
const updateCourseById = async (req, res) => {
    try {
        const { courseId } = req.params;
        const {
            courseName,
            description,
            startDate,
            endDate,
            totalPlannedHours,
            status, } = req.body

        if (!courseName) {
            return res.status(400).json({
                success: false,
                message: "CourseName is required"
            })
        }

        const allowedStatuses = ['Planned', 'Ongoing', 'Completed']
        if (status !== undefined && !allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status. Allowed values: Planned, Ongoing, Completed',
            })
        }
        const [existing] = await db.execute(
            'SELECT * FROM courses WHERE course_id = ?',
            [courseId]
        );
        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Course not found',
            });
        }
        const updatedDescription =
            description !== undefined ? description : existing[0].description;
        const updatedStartDate =
            startDate !== undefined ? startDate : existing[0].start_date;
        const updatedEndDate =
            endDate !== undefined ? endDate : existing[0].end_date;
        const updatedHours =
            totalPlannedHours !== undefined
                ? totalPlannedHours
                : existing[0].total_planned_hours;
        const updatedStatus = status !== undefined ? status : existing[0].status;

        const sql =
            'UPDATE courses SET course_name = ?, description = ?, start_date = ?, end_date = ?, total_planned_hours = ?, status = ? WHERE course_id = ?';

        await db.execute(sql, [
            courseName,
            updatedDescription,
            updatedStartDate,
            updatedEndDate,
            updatedHours,
            updatedStatus,
            courseId,
        ]);

        return res.status(200).json({
            success: true,
            message: 'Course updated successfully',
            data: {
                courseId: Number(courseId),
                courseName,
                description: updatedDescription,
                startDate: updatedStartDate,
                endDate: updatedEndDate,
                totalPlannedHours: updatedHours,
                status: updatedStatus,
            }

        })
    } catch (err) {
        console.log("Error : ", err)
        if (err.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).json({
                success: false,
                message: 'Cannot delete course while dependent schedules or modules exist',
            })
        }
        return res.status(500).json({
            success: false,
            message: err.message
        })
    }
}

// -- DELETE : delete by Id

const deleteById = async (req, res) => {
    try {
        const { courseId } = req.params;
        const sql = 'SELECT course_id FROM courses WHERE course_id = ?';
        const [existing] = await db.execute(sql, [courseId]);
        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            })
        }
        const [modules] = await db.execute(
            'SELECT COUNT(*) AS count FROM modules WHERE course_id = ?',
            [courseId]
        );
        if (modules[0].count > 0) {
            return res.status(409).json({
                success: false,
                message: 'Cannot delete course while dependent modules exist',
            })
        }
        await db.execute('DELETE FROM courses WHERE course_id = ?', [courseId]);

        return res.status(200).json({
            success: true,
            message: 'Course deleted successfully',
        })
    } catch (err) {
        console.log("Error : ", err)
        if (err.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).json({
                success: false,
                message: 'Cannot delete course while dependent schedules or modules exist',
            })
        }
        return res.status(500).json({
            success: false,
            message: err.message
        })
    }
}

module.exports = {
    addCourse,
    getAllCourses,
    getCourseById,
    updateCourseById,
    deleteById



}