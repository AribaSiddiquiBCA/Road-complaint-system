const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const auth = require("../middleware/auth");
const c = require("../controllers/complaintController");

// File upload setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = "uploads/complaints";
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, `complaint_${Date.now()}${path.extname(file.originalname)}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    ["image/jpeg", "image/png", "image/gif"].includes(file.mimetype)
      ? cb(null, true)
      : cb(new Error("Images only"));
  },
});

// Public route - track by code
router.get("/track/:code", c.getByCode);

// Protected routes
router.get("/", auth, c.getAll);
router.get("/stats", auth, c.getStats);
router.post("/", auth, upload.single("photo"), (req, res, next) => {
  console.log("POST /complaints HIT");
  next();
}, c.create);
router.put("/:code/status", auth, c.updateStatus);
router.delete("/:code", auth, c.remove);

module.exports = router;