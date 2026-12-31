const db = require('../config/db');
const bcrypt = require('bcryptjs')
const addStaff = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      phone = null,
      designation = null,
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'name, email, and password are required',
      });
    }

    // TODO: Re-enable bcrypt.hash(password, 10) after testing
    const sql =
      "INSERT INTO users (name, email, password, phone, designation, role, status) VALUES (?, ?, ?, ?, ?, 'Staff', 'Active')";
    const hashPass = await bcrypt.hash(password , 10);
    const [result] = await db.execute(sql, [
      name,
      email,
      hashPass,
      phone,
      designation,
    ]);

    return res.status(201).json({
      success: true,
      message: 'Staff created successfully',
      data: {
        userId: result.insertId,
        name,
        email,
        phone,
        designation,
        role: 'Staff',
        status: 'Active',
      },
    });
  } catch (err) {
    console.log('Error : ', err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'Email already exists',
      });
    }
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// GET - getAllStaff

 const getAllStaff =async(req,res)=>{
    try {
        const sql = "Select user_id ,name,email,phone,designation,role,status FROM users where role = 'Staff'";
        const[rows] = await db.execute(sql)
        return res.status(200).json({
            success:true,
            data : rows,
        })
    } catch (error) {
        console.log("Error : ",error)
        return res.status(500).json({
            success : false,
            message : error.message,
        })
    }
 }


const getStaffById = async(req,res)=>{
    try {
        const {staffId} = req.params
        const sql =
      "SELECT user_id, name, email, phone, designation, role, status FROM users WHERE user_id = ? AND role = 'Staff'";
      const [ rows] = await db.execute(sql,[staffId])
      if (rows.length === 0)
        return res.status(404).json({
            success : false,
            message : "Staff Member Not Found " 
      })
      return res.status(200).json({
        success : true,
        data : rows[0],
      })
        
    } catch (err) {
        console.log("Error : ",err)
        return res.status(500).json({
            success : false,
            message : err.message
        })
    }
}


// PUT -- updateStaffById 

const updateStaffById = async (req, res) => {
  try {
    const { staffId } = req.params;
    const { name, email, phone, designation } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: 'name and email are required',
      });
    }

    const [existing] = await db.execute(
      "SELECT * FROM users WHERE user_id = ? AND role = 'Staff'",
      [staffId]
    );
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Staff member not found',
      });
    }

    const updatedPhone = phone !== undefined ? phone : existing[0].phone;
    const updatedDesignation =
      designation !== undefined ? designation : existing[0].designation;

    const sql =
      "UPDATE users SET name = ?, email = ?, phone = ?, designation = ? WHERE user_id = ? AND role = 'Staff'";

    await db.execute(sql, [
      name,
      email,
      updatedPhone,
      updatedDesignation,
      staffId,
    ]);

    return res.status(200).json({
      success: true,
      message: 'Staff updated successfully',
      data: {
        userId: Number(staffId),
        name,
        email,
        phone: updatedPhone,
        designation: updatedDesignation,
        role: 'Staff',
        status: existing[0].status,
      },
    });
  } catch (err) {
    console.log('Error : ', err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'Email already exists',
      });
    }
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// DELETE -- deactivateStaff

const deactivateStaff = async (req, res) => {
  try {
    const { staffId } = req.params;

    const [result] = await db.execute(
      "UPDATE users SET status = 'Inactive' WHERE user_id = ? AND role = 'Staff'",
      [staffId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Staff member not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Staff deactivated successfully',
    });
  } catch (err) {
    console.log('Error : ', err);
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

const activateStaff = async (req, res) => {
  try {
    const { staffId } = req.params;

    const [result] = await db.execute(
      "UPDATE users SET status = 'Active' WHERE user_id = ? AND role = 'Staff'",
      [staffId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Staff member not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Staff reactivated successfully',
    });
  } catch (err) {
    console.log('Error : ', err);
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

module.exports = { addStaff ,
    getAllStaff,
    getStaffById,
    updateStaffById,
    deactivateStaff,
    activateStaff

};
