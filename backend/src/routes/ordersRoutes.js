const express = require("express");
const controller = require("../controllers/ordersController");

const router = express.Router();
router.get("/", controller.listOrders);
router.get("/:id", controller.getOrder);
router.post("/", controller.createOrder);
router.put("/:id", controller.updateOrder);

module.exports = router;
