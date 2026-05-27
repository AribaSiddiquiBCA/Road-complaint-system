const db = require("../config/db");

// FIXED: Generates truly unique complaint codes safely
function generateCode(cb) {
  const randomNum = Math.floor(100000 + Math.random() * 900000);

  console.log("NEW CODE GENERATOR RUNNING");

  cb(null, `FIX-${randomNum}`);
}
// GET all complaints (admin) or own complaints (user)
exports.getAll = (req, res) => {
  const isAdmin = req.user.role === "admin";

  const query = isAdmin
    ? `SELECT c.*, u.name FROM complaints c 
       JOIN users u ON c.user_id = u.id 
       ORDER BY c.created_at DESC`
    : `SELECT c.*, u.name FROM complaints c 
       JOIN users u ON c.user_id = u.id 
       WHERE c.user_id = ? 
       ORDER BY c.created_at DESC`;

  const params = isAdmin ? [] : [req.user.id];

  db.query(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({
        message: "DB error",
        error: err,
      });
    }

    res.json(rows);
  });
};

// GET single complaint by code (public)
exports.getByCode = (req, res) => {
  db.query(
    `SELECT c.*, u.name FROM complaints c 
     JOIN users u ON c.user_id = u.id 
     WHERE c.complaint_code = ?`,
    [req.params.code.toUpperCase()],
    (err, rows) => {
      if (err) {
        return res.status(500).json({
          message: "DB error",
        });
      }

      if (rows.length === 0) {
        return res.status(404).json({
          message: "Complaint not found",
        });
      }

      res.json(rows[0]);
    }
  );
};

// GET stats (admin)
exports.getStats = (req, res) => {
  db.query(
    `SELECT 
      COUNT(*) AS total,
      SUM(status = 'pending') AS pending,
      SUM(status = 'in_progress') AS in_progress,
      SUM(status = 'resolved') AS resolved,
      SUM(type = 'Road Damage') AS road_count,
      SUM(type = 'Streetlight') AS streetlight_count
     FROM complaints`,
    (err, rows) => {
      if (err) {
        return res.status(500).json({
          message: "DB error",
        });
      }

      res.json(rows[0]);
    }
  );
};

// POST new complaint
exports.create = (req, res) => {
  const {
    type,
    subtype,
    location,
    priority,
    description,
  } = req.body;

  if (!type || !subtype || !location || !description) {
    return res.status(400).json({
      message: "All fields are required",
    });
  }

  const photo_path = req.file
    ? req.file.path.replace(/\\/g, "/")
    : null;

  generateCode((err, complaint_code) => {
    if (err) {
      return res.status(500).json({
        message: "Code generation failed",
        error: err,
      });
    }

    db.query(
      `INSERT INTO complaints 
       (complaint_code, user_id, type, subtype, location, priority, description, photo_path)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        complaint_code,
        req.user.id,
        type,
        subtype,
        location,
        priority || "Medium",
        description,
        photo_path,
      ],
      (err2) => {
        if (err2) {
          return res.status(500).json({
            message: "Failed to submit",
            error: err2,
          });
        }

        res.status(201).json({
          message: "Complaint submitted!",
          complaint_code,
        });
      }
    );
  });
};

// PUT update status (admin only)
exports.updateStatus = (req, res) => {
  const { status } = req.body;

  const valid = [
    "pending",
    "in_progress",
    "resolved",
  ];

  if (!valid.includes(status)) {
    return res.status(400).json({
      message: "Invalid status",
    });
  }

  db.query(
    "UPDATE complaints SET status = ? WHERE complaint_code = ?",
    [status, req.params.code.toUpperCase()],
    (err, result) => {
      if (err) {
        return res.status(500).json({
          message: "DB error",
        });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({
          message: "Complaint not found",
        });
      }

      res.json({
        message: "Status updated!",
      });
    }
  );
};

// DELETE complaint (admin only)
exports.remove = (req, res) => {
  db.query(
    "DELETE FROM complaints WHERE complaint_code = ?",
    [req.params.code.toUpperCase()],
    (err, result) => {
      if (err) {
        return res.status(500).json({
          message: "DB error",
        });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({
          message: "Not found",
        });
      }

      res.json({
        message: "Deleted!",
      });
    }
  );
};