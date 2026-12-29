const db = require('../config/db');

// Map API status values (upcoming, ongoing, completed) to DB ENUM values (Planned, Ongoing, Completed)
const STATUS_MAP = {
  upcoming: 'Planned',
  planned: 'Planned',
  ongoing: 'Ongoing',
  completed: 'Completed',
};

const normalizeStatus = (status) => {
  if (status === undefined || status === null) return null;
  return STATUS_MAP[String(status).trim().toLowerCase()] || null;
};

// POST /module/add
const addModule = async (req, res) => {
  try {
    const {
      courseId,
      moduleName,
      description = null,
      plannedHours = null,
      status = 'Planned',
    } = req.body;

    if (!courseId || !moduleName) {
      return res.status(400).json({
        success: false,
        message: 'courseId and moduleName are required',
      });
    }

    const dbStatus = normalizeStatus(status);
    if (!dbStatus) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Allowed values: upcoming, ongoing, completed',
      });
    }

    const sql =
      'INSERT INTO modules (course_id, module_name, description, planned_hours, status) VALUES (?, ?, ?, ?, ?)';

    const [result] = await db.execute(sql, [
      courseId,
      moduleName,
      description,
      plannedHours,
      dbStatus,
    ]);

    return res.status(201).json({
      success: true,
      message: 'Module created successfully',
      data: {
        moduleId: result.insertId,
        courseId,
        moduleName,
        description,
        plannedHours,
        status: dbStatus,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET /module/course/:courseId
const getModulesByCourse = async (req, res) => {
  try {
    const { courseId } = req.params;

    const sql = 'SELECT * FROM modules WHERE course_id = ?';
    const [rows] = await db.execute(sql, [courseId]);

    return res.status(200).json({
      success: true,
      data: rows,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET /module/:moduleId
const getModuleById = async (req, res) => {
  try {
    const { moduleId } = req.params;

    const sql = 'SELECT * FROM modules WHERE module_id = ?';
    const [rows] = await db.execute(sql, [moduleId]);

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Module not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: rows[0],
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// PUT /module/:moduleId
const updateModule = async (req, res) => {
  try {
    const { moduleId } = req.params;
    const { moduleName, description, plannedHours, status } = req.body;

    if (!moduleName) {
      return res.status(400).json({
        success: false,
        message: 'moduleName is required',
      });
    }

    const dbStatus = status !== undefined ? normalizeStatus(status) : null;
    if (status !== undefined && !dbStatus) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Allowed values: upcoming, ongoing, completed',
      });
    }

    const [existing] = await db.execute(
      'SELECT * FROM modules WHERE module_id = ?',
      [moduleId]
    );
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Module not found',
      });
    }

    const updatedDescription =
      description !== undefined ? description : existing[0].description;
    const updatedPlannedHours =
      plannedHours !== undefined ? plannedHours : existing[0].planned_hours;
    const updatedStatus = dbStatus !== null ? dbStatus : existing[0].status;

    const sql =
      'UPDATE modules SET module_name = ?, description = ?, planned_hours = ?, status = ? WHERE module_id = ?';

    await db.execute(sql, [
      moduleName,
      updatedDescription,
      updatedPlannedHours,
      updatedStatus,
      moduleId,
    ]);

    return res.status(200).json({
      success: true,
      message: 'Module updated successfully',
      data: {
        moduleId: Number(moduleId),
        courseId: existing[0].course_id,
        moduleName,
        description: updatedDescription,
        plannedHours: updatedPlannedHours,
        status: updatedStatus,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE /module/:moduleId
const deleteModule = async (req, res) => {
  try {
    const { moduleId } = req.params;

    const [existing] = await db.execute(
      'SELECT module_id FROM modules WHERE module_id = ?',
      [moduleId]
    );
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Module not found',
      });
    }

    const [schedules] = await db.execute(
      'SELECT COUNT(*) AS count FROM schedules WHERE module_id = ?',
      [moduleId]
    );
    if (schedules[0].count > 0) {
      return res.status(409).json({
        success: false,
        message: 'Cannot delete module while dependent schedules exist',
      });
    }

    await db.execute('DELETE FROM modules WHERE module_id = ?', [moduleId]);

    return res.status(200).json({
      success: true,
      message: 'Module deleted successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  addModule,
  getModulesByCourse,
  getModuleById,
  updateModule,
  deleteModule,
};