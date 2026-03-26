const app = require("./app");
const PORT = process.env.PORT || 4000;
const { ensureInitialAdmin } = require("./services/bootstrapService");

ensureInitialAdmin()
  .then(() => {
   app.listen(PORT, () => {
  console.log(`Backend Plasticliss iniciado en puerto ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("No se pudo iniciar el backend:", error);
    process.exit(1);
  });
