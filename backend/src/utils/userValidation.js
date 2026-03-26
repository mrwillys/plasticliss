function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function validateEmail(email) {
  const normalized = normalizeEmail(email);
  if (!normalized || !normalized.includes("@")) {
    const error = new Error("Debes ingresar un correo valido.");
    error.status = 400;
    throw error;
  }

  return normalized;
}

function validatePassword(password, { required = true } = {}) {
  const value = String(password || "");

  if (!value && !required) {
    return null;
  }

  if (!value.trim()) {
    const error = new Error("La contraseña es obligatoria.");
    error.status = 400;
    throw error;
  }

  if (value.length < 6) {
    const error = new Error("La contraseña debe tener al menos 6 caracteres.");
    error.status = 400;
    throw error;
  }

  return value;
}

function validateUserPayload(body, { requirePassword = true } = {}) {
  const name = String(body.name || "").trim();
  if (!name) {
    const error = new Error("El nombre del usuario es obligatorio.");
    error.status = 400;
    throw error;
  }

  const role = body.role === "ADMIN" ? "ADMIN" : "EMPLEADO";

  return {
    name,
    email: validateEmail(body.email),
    role,
    isActive: body.isActive !== false,
    password: validatePassword(body.password, { required: requirePassword })
  };
}

module.exports = {
  normalizeEmail,
  validateEmail,
  validatePassword,
  validateUserPayload
};
