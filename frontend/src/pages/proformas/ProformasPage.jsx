import { useEffect, useMemo, useState } from "react";
import api from "../../api/client";
import Card from "../../components/ui/Card";
import DataTable from "../../components/ui/DataTable";
import Modal from "../../components/ui/Modal";

const money = (value) =>
  new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD" }).format(Number(value || 0));

function emptyItem() {
  return { productId: "", quantity: 1, unitPriceWithoutTax: 0 };
}

export default function ProformasPage() {
  const [items, setItems] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    customerId: "",
    issueDate: new Date().toISOString().slice(0, 10),
    validityDays: 15,
    notes: "",
    items: [emptyItem()]
  });

  async function loadData() {
    const [proformasResponse, customersResponse, productsResponse] = await Promise.all([
      api.get("/proformas"),
      api.get("/customers"),
      api.get("/products")
    ]);
    setItems(proformasResponse.data);
    setCustomers(customersResponse.data);
    setProducts(productsResponse.data.filter((item) => item.status === "ACTIVO"));
  }

  useEffect(() => {
    loadData();
  }, []);

  function setLine(index, key, value) {
    setForm((current) => ({
      ...current,
      items: current.items.map((item, itemIndex) => (itemIndex === index ? { ...item, [key]: value } : item))
    }));
  }

  function addLine() {
    setForm((current) => ({ ...current, items: [...current.items, emptyItem()] }));
  }

  function removeLine(index) {
    const confirmed = window.confirm("¿Deseas eliminar esta fila de producto?");
    if (!confirmed) return;

    setForm((current) => ({
      ...current,
      items: current.items.length === 1 ? [emptyItem()] : current.items.filter((_, itemIndex) => itemIndex !== index)
    }));
  }

  const totals = useMemo(() => {
    const subtotal = form.items.reduce((sum, item) => sum + Number(item.quantity || 0) * Number(item.unitPriceWithoutTax || 0), 0);
    const iva = subtotal * 0.15;
    return { subtotal, iva, total: subtotal + iva };
  }, [form.items]);

  function openNew() {
    setEditingId(null);
    setForm({
      customerId: "",
      issueDate: new Date().toISOString().slice(0, 10),
      validityDays: 15,
      notes: "",
      items: [emptyItem()]
    });
    setOpen(true);
  }

  function openEdit(item) {
    setEditingId(item.id);
    setForm({
      customerId: item.customerId,
      issueDate: item.issueDate.slice(0, 10),
      validityDays: item.validityDays,
      notes: item.notes || "",
      items: item.items.map((line) => ({
        productId: line.productId,
        quantity: line.quantity,
        unitPriceWithoutTax: line.unitPriceWithoutTax
      }))
    });
    setOpen(true);
  }

  async function submit(event) {
    event.preventDefault();
    if (editingId) {
      await api.put(`/proformas/${editingId}`, form);
    } else {
      await api.post("/proformas", form);
    }
    setOpen(false);
    await loadData();
  }

  async function downloadPdf(id, number) {
    const response = await api.get(`/proformas/${id}/pdf`, { responseType: "blob" });
    const url = window.URL.createObjectURL(new Blob([response.data], { type: "application/pdf" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `proforma-${number}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  }

  return (
    <div className="page-grid">
      <Card title="Proformas" action={<button className="primary-button" onClick={openNew}>Nueva proforma</button>}>
        <DataTable
          columns={[
            { key: "number", label: "Numero" },
            { key: "issueDate", label: "Fecha", render: (row) => new Date(row.issueDate).toLocaleDateString("es-EC") },
            { key: "customer", label: "Cliente", render: (row) => row.customer.name },
            { key: "validityDays", label: "Vigencia" },
            { key: "total", label: "Total", render: (row) => money(row.total) },
            {
              key: "actions",
              label: "Acciones",
              render: (row) => (
                <div className="inline-actions">
                  <button className="ghost-button" onClick={() => openEdit(row)}>Editar</button>
                  <button className="primary-button" onClick={() => downloadPdf(row.id, row.number)}>
                    Descargar PDF
                  </button>
                </div>
              )
            }
          ]}
          rows={items}
        />
      </Card>

      <Modal open={open} title={editingId ? "Editar proforma" : "Nueva proforma"} onClose={() => setOpen(false)}>
        <form className="form-grid" onSubmit={submit}>
          <label>
            Cliente
            <select value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })}>
              <option value="">Seleccione</option>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>{customer.name}</option>
              ))}
            </select>
          </label>
          <label>Fecha<input type="date" value={form.issueDate} onChange={(e) => setForm({ ...form, issueDate: e.target.value })} /></label>
          <label>Vigencia (dias)<input type="number" value={form.validityDays} onChange={(e) => setForm({ ...form, validityDays: Number(e.target.value) })} /></label>
          <label>Observaciones<textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label>
          <div className="line-items">
            {form.items.map((item, index) => (
              <div key={index} className="line-item">
                <select
                  value={item.productId}
                  onChange={(e) => {
                    const product = products.find((row) => row.id === Number(e.target.value));
                    setLine(index, "productId", e.target.value);
                    setLine(index, "unitPriceWithoutTax", product?.priceWithoutTax || 0);
                  }}
                >
                  <option value="">Producto</option>
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>{product.name}</option>
                  ))}
                </select>
                <input type="number" min="1" value={item.quantity} onChange={(e) => setLine(index, "quantity", Number(e.target.value))} />
                <input type="number" min="0.01" step="0.01" value={item.unitPriceWithoutTax} onChange={(e) => setLine(index, "unitPriceWithoutTax", e.target.value)} />
                <button type="button" className="ghost-button danger-text" onClick={() => removeLine(index)}>
                  Eliminar
                </button>
              </div>
            ))}
            <button type="button" className="ghost-button" onClick={addLine}>Agregar linea</button>
          </div>
          <div className="totals-box">
            <span>Subtotal: {money(totals.subtotal)}</span>
            <span>IVA: {money(totals.iva)}</span>
            <strong>Total: {money(totals.total)}</strong>
          </div>
          <div className="form-actions"><button className="primary-button">Guardar proforma</button></div>
        </form>
      </Modal>
    </div>
  );
}
