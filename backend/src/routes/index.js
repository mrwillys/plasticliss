const express = require("express");
const authRoutes = require("./authRoutes");
const dashboardRoutes = require("./dashboardRoutes");
const productsRoutes = require("./productsRoutes");
const customersRoutes = require("./customersRoutes");
const suppliersRoutes = require("./suppliersRoutes");
const settingsRoutes = require("./settingsRoutes");
const inventoryRoutes = require("./inventoryRoutes");
const usersRoutes = require("./usersRoutes");
const purchasesRoutes = require("./purchasesRoutes");
const ordersRoutes = require("./ordersRoutes");
const proformasRoutes = require("./proformasRoutes");
const { authenticate } = require("../middleware/auth");

const router = express.Router();

router.use("/auth", authRoutes);
router.use(authenticate);
router.use("/dashboard", dashboardRoutes);
router.use("/products", productsRoutes);
router.use("/customers", customersRoutes);
router.use("/suppliers", suppliersRoutes);
router.use("/settings", settingsRoutes);
router.use("/inventory", inventoryRoutes);
router.use("/users", usersRoutes);
router.use("/purchases", purchasesRoutes);
router.use("/orders", ordersRoutes);
router.use("/proformas", proformasRoutes);

module.exports = router;
