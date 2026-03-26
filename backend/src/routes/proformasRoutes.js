const express = require("express");
const controller = require("../controllers/proformasController");

const router = express.Router();
router.get("/", controller.listProformas);
router.get("/:id", controller.getProforma);
router.post("/", controller.createProforma);
router.put("/:id", controller.updateProforma);
router.get("/:id/pdf", controller.exportProformaPdf);

module.exports = router;
