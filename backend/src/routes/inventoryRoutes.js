const express = require("express");
const controller = require("../controllers/inventoryController");

const router = express.Router();
router.get("/movements", controller.listMovements);
router.post("/adjust", controller.adjustInventory);

module.exports = router;
