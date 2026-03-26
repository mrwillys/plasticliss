import { useEffect, useState } from "react";
import api from "../../api/client";
import Card from "../../components/ui/Card";
import DataTable from "../../components/ui/DataTable";
import Modal from "../../components/ui/Modal";

const emptyForm = { name: "", identification: "", phone: "", email: "", address: "", notes: "" };

export default function SuppliersPage() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  async function loadData() {
    const response = await api.get("/suppliers");
    setItems(response.data);
  }

  useEffect(() => {
    loadData();
  }, []);

  function editItem(item) {
    setEditingId(item.id);
    setForm(item);
    setOpen(true);
  }

  async function submit(event) {
    event.preventDefault();
    if (editingId) {
      await api.put(`/suppliers/${editingId}`, form);
    } else {
      await api.post("/suppliers", form);
    }
    setOpen(false);
    setEditingId(null);
    setForm(emptyForm);
    await loadData();
  }

  return (
    <div className="page-grid">
      <Card title="Proveedores" action={<button className="primary-button" onClick={() => setOpen(true)}>Nuevo proveedor</button>}>
        <DataTable
          columns={[
            { key: "name", label: "Nombre / Razón social" },
            { key: "identification", label: "Identificación" },
            { key: "phone", label: "Teléfono" },
            { key: "email", label: "Correo" },
            { key: "actions", label: "Acciones", render: (row) => <button className="ghost-button" onClick={() => editItem(row)}>Editar</button> }
          ]}
          rows={items}
        />
      </Card>
      <Modal open={open} title={editingId ? "Editar proveedor" : "Nuevo proveedor"} onClose={() => setOpen(false)}>
        <form className="form-grid" onSubmit={submit}>
          <label>Nombre<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label>Identificación<input value={form.identification || ""} onChange={(e) => setForm({ ...form, identification: e.target.value })} /></label>
          <label>Teléfono<input value={form.phone || ""} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
          <label>Correo<input value={form.email || ""} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
          <label>Dirección<textarea value={form.address || ""} onChange={(e) => setForm({ ...form, address: e.target.value })} /></label>
          <label>Observaciones<textarea value={form.notes || ""} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label>
          <div className="form-actions"><button className="primary-button">Guardar</button></div>
        </form>
      </Modal>
    </div>
  );
}
