const express = require("express");
const controller = require("../controllers/customersController");

const router = express.Router();
router.get("/", controller.listCustomers);
router.post("/", controller.createCustomer);
router.put("/:id", controller.updateCustomer);

module.exports = router;
