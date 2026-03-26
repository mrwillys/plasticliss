const express = require("express");
const controller = require("../controllers/purchasesController");

const router = express.Router();
router.get("/", controller.listPurchases);
router.get("/:id", controller.getPurchase);
router.post("/", controller.createPurchase);
router.put("/:id", controller.updatePurchase);

module.exports = router;
