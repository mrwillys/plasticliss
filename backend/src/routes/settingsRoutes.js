const express = require("express");
const controller = require("../controllers/settingsController");
const { requireRole } = require("../middleware/auth");

const router = express.Router();
router.get("/", controller.readSettings);
router.put("/", requireRole(["ADMIN"]), controller.updateSettings);

module.exports = router;
