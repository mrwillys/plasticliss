import { useState } from "react";
import api from "../../api/client";
import { useAuth } from "../../hooks/useAuth";
import Modal from "../ui/Modal";

export default function Topbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ currentPassword: "", newPassword: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submitPassword(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      const response = await api.post("/auth/change-password", form);
      setMessage(response.data.message);
      setForm({ currentPassword: "", newPassword: "" });
      setOpen(false);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "No se pudo actualizar la contraseña.");
    }
  }

  return (
    <>
      <header className="topbar">
        <div>
          <h1>Sistema de Gestion Plasticliss</h1>
          <p>Operacion local en USD con IVA configurable</p>
        </div>
        <div className="topbar-user">
          <div>
            <strong>{user?.name}</strong>
            <span>{user?.role === "ADMIN" ? "Administrador" : "Empleado"}</span>
          </div>
          <button className="ghost-button" onClick={() => setOpen(true)}>
            Cambiar contraseña
          </button>
          <button className="secondary-button" onClick={logout}>
            Cerrar sesion
          </button>
        </div>
      </header>

      <Modal open={open} title="Cambiar contraseña" onClose={() => setOpen(false)}>
        <form className="form-grid" onSubmit={submitPassword}>
          {error && <div className="alert error">{error}</div>}
          {message && <div className="alert success">{message}</div>}
          <label>
            Contraseña actual
            <input
              type="password"
              value={form.currentPassword}
              onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
            />
          </label>
          <label>
            Nueva contraseña
            <input
              type="password"
              value={form.newPassword}
              onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
            />
          </label>
          <div className="form-actions">
            <button className="primary-button">Actualizar contraseña</button>
          </div>
        </form>
      </Modal>
    </>
  );
}
