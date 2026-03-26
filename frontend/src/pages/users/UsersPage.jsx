import { useEffect, useState } from "react";
import api from "../../api/client";
import Card from "../../components/ui/Card";
import DataTable from "../../components/ui/DataTable";
import Modal from "../../components/ui/Modal";
import StatusBadge from "../../components/ui/StatusBadge";

const emptyForm = { name: "", email: "", password: "", role: "EMPLEADO", isActive: true };

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [resetForm, setResetForm] = useState({ newPassword: "" });
  const [open, setOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [resetUser, setResetUser] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadData() {
    try {
      const response = await api.get("/users");
      setUsers(response.data);
    } catch (requestError) {
      setError("Esta seccion requiere permisos de administrador.");
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setOpen(true);
  }

  function editUser(user) {
    setEditingId(user.id);
    setForm({
      name: user.name,
      email: user.email,
      password: "",
      role: user.role,
      isActive: user.isActive
    });
    setError("");
    setOpen(true);
  }

  function openReset(user) {
    setResetUser(user);
    setResetForm({ newPassword: "" });
    setError("");
    setResetOpen(true);
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    try {
      if (editingId) {
        await api.put(`/users/${editingId}`, form);
        setMessage("Usuario actualizado correctamente.");
      } else {
        await api.post("/users", form);
        setMessage("Usuario creado correctamente.");
      }

      setOpen(false);
      setEditingId(null);
      setForm(emptyForm);
      await loadData();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "No se pudo guardar el usuario.");
    }
  }

  async function submitReset(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    try {
      const response = await api.post(`/users/${resetUser.id}/reset-password`, resetForm);
      setMessage(response.data.message);
      setResetOpen(false);
      setResetUser(null);
      setResetForm({ newPassword: "" });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "No se pudo resetear la contraseña.");
    }
  }

  return (
    <div className="page-grid">
      <Card
        title="Usuarios y permisos"
        subtitle="Solo los administradores pueden crear usuarios, asignar roles y resetear contraseñas."
        action={<button className="primary-button" onClick={openCreate}>Nuevo usuario</button>}
      >
        {message && <div className="alert success">{message}</div>}
        {error && <div className="alert error">{error}</div>}
        <DataTable
          columns={[
            { key: "name", label: "Nombre" },
            { key: "email", label: "Correo" },
            { key: "role", label: "Rol", render: (row) => <StatusBadge value={row.role} /> },
            { key: "isActive", label: "Estado", render: (row) => <StatusBadge value={row.isActive ? "ACTIVO" : "INACTIVO"} /> },
            {
              key: "actions",
              label: "Acciones",
              render: (row) => (
                <div className="inline-actions">
                  <button className="ghost-button" onClick={() => editUser(row)}>Editar</button>
                  <button className="ghost-button danger-text" onClick={() => openReset(row)}>Resetear clave</button>
                </div>
              )
            }
          ]}
          rows={users}
        />
      </Card>

      <Modal open={open} title={editingId ? "Editar usuario" : "Nuevo usuario"} onClose={() => setOpen(false)}>
        <form className="form-grid" onSubmit={submit}>
          <label>Nombre<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label>Correo<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
          {!editingId && (
            <label>
              Contraseña
              <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </label>
          )}
          <label>
            Rol
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="ADMIN">ADMIN</option>
              <option value="EMPLEADO">EMPLEADO</option>
            </select>
          </label>
          <label>
            Estado
            <select value={String(form.isActive)} onChange={(e) => setForm({ ...form, isActive: e.target.value === "true" })}>
              <option value="true">Activo</option>
              <option value="false">Inactivo</option>
            </select>
          </label>
          <div className="form-actions"><button className="primary-button">{editingId ? "Guardar cambios" : "Crear usuario"}</button></div>
        </form>
      </Modal>

      <Modal open={resetOpen} title={`Resetear contraseña${resetUser ? `: ${resetUser.name}` : ""}`} onClose={() => setResetOpen(false)}>
        <form className="form-grid" onSubmit={submitReset}>
          <label>
            Nueva contraseña
            <input
              type="password"
              value={resetForm.newPassword}
              onChange={(e) => setResetForm({ newPassword: e.target.value })}
            />
          </label>
          <div className="form-actions"><button className="primary-button">Resetear contraseña</button></div>
        </form>
      </Modal>
    </div>
  );
}
