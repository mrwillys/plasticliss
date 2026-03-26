const express = require("express");
const controller = require("../controllers/productsController");

const router = express.Router();
router.get("/", controller.listProducts);
router.get("/export/excel", controller.exportInventoryExcel);
router.get("/:id", controller.getProduct);
router.post("/", controller.createProduct);
router.put("/:id", controller.updateProduct);
router.patch("/:id/deactivate", controller.deactivateProduct);

module.exports = router;
