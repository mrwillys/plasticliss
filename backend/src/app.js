const express = require("express");
const cors = require("cors");
const routes = require("./routes");
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use("/api", routes);
app.use(errorHandler);

module.exports = app;

app.get("/", (req, res) => {
  res.send("Backend Plasticliss funcionando correctamente 🚀");
});
