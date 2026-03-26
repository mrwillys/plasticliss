const express = require("express");
const controller = require("../controllers/usersController");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();

router.get("/", requireAdmin, controller.listUsers);
router.post("/", requireAdmin, controller.createUser);
router.put("/:id", requireAdmin, controller.updateUser);
router.post("/:id/reset-password", requireAdmin, controller.resetPassword);

module.exports = router;
