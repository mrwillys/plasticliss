const express = require("express");
const controller = require("../controllers/suppliersController");

const router = express.Router();
router.get("/", controller.listSuppliers);
router.post("/", controller.createSupplier);
router.put("/:id", controller.updateSupplier);

module.exports = router;
