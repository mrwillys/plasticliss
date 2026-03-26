import { useEffect, useMemo, useState } from "react";
import api from "../../api/client";
import Card from "../../components/ui/Card";
import DataTable from "../../components/ui/DataTable";
import Modal from "../../components/ui/Modal";
import StatusBadge from "../../components/ui/StatusBadge";

const money = (value) =>
  new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD" }).format(Number(value || 0));

function emptyItem() {
  return { productId: "", quantity: 1, unitCostWithoutTax: 0 };
}

export default function PurchasesPage() {
  const [purchases, setPurchases] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    supplierId: "",
    purchaseDate: new Date().toISOString().slice(0, 10),
    invoiceNumber: "",
    status: "BORRADOR",
    notes: "",
    items: [emptyItem()]
  });

  async function loadData() {
    const [purchasesResponse, suppliersResponse, productsResponse] = await Promise.all([
      api.get("/purchases"),
      api.get("/suppliers"),
      api.get("/products")
    ]);
    setPurchases(purchasesResponse.data);
    setSuppliers(suppliersResponse.data);
    setProducts(productsResponse.data);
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
    const subtotal = form.items.reduce((sum, item) => sum + Number(item.quantity || 0) * Number(item.unitCostWithoutTax || 0), 0);
    const iva = subtotal * 0.15;
    return { subtotal, iva, total: subtotal + iva };
  }, [form.items]);

  function openNew() {
    setEditingId(null);
    setForm({
      supplierId: "",
      purchaseDate: new Date().toISOString().slice(0, 10),
      invoiceNumber: "",
      status: "BORRADOR",
      notes: "",
      items: [emptyItem()]
    });
    setOpen(true);
  }

  function openEdit(purchase) {
    setEditingId(purchase.id);
    setForm({
      supplierId: purchase.supplierId,
      purchaseDate: purchase.purchaseDate.slice(0, 10),
      invoiceNumber: purchase.invoiceNumber || "",
      status: purchase.status,
      notes: purchase.notes || "",
      items: purchase.items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        unitCostWithoutTax: item.unitCostWithoutTax
      }))
    });
    setOpen(true);
  }

  async function submit(event) {
    event.preventDefault();
    if (editingId) {
      await api.put(`/purchases/${editingId}`, form);
    } else {
      await api.post("/purchases", form);
    }
    setOpen(false);
    await loadData();
  }

  return (
    <div className="page-grid">
      <Card title="Compras y restock" action={<button className="primary-button" onClick={openNew}>Nueva compra</button>}>
        <DataTable
          columns={[
            { key: "number", label: "Número" },
            { key: "purchaseDate", label: "Fecha", render: (row) => new Date(row.purchaseDate).toLocaleDateString("es-EC") },
            { key: "supplier", label: "Proveedor", render: (row) => row.supplier.name },
            { key: "total", label: "Total", render: (row) => money(row.total) },
            { key: "status", label: "Estado", render: (row) => <StatusBadge value={row.status} /> },
            { key: "actions", label: "Acciones", render: (row) => <button className="ghost-button" onClick={() => openEdit(row)}>Editar</button> }
          ]}
          rows={purchases}
        />
      </Card>

      <Modal open={open} title={editingId ? "Editar compra" : "Nueva compra"} onClose={() => setOpen(false)}>
        <form className="form-grid" onSubmit={submit}>
          <label>
            Proveedor
            <select value={form.supplierId} onChange={(e) => setForm({ ...form, supplierId: e.target.value })}>
              <option value="">Seleccione</option>
              {suppliers.map((supplier) => (
                <option key={supplier.id} value={supplier.id}>{supplier.name}</option>
              ))}
            </select>
          </label>
          <label>Fecha<input type="date" value={form.purchaseDate} onChange={(e) => setForm({ ...form, purchaseDate: e.target.value })} /></label>
          <label>Factura / referencia<input value={form.invoiceNumber} onChange={(e) => setForm({ ...form, invoiceNumber: e.target.value })} /></label>
          <label>
            Estado
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="BORRADOR">Borrador</option>
              <option value="REGISTRADA">Registrada</option>
              <option value="RECIBIDA">Recibida</option>
              <option value="ANULADA">Anulada</option>
            </select>
          </label>
          <label>Observaciones<textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label>
          <div className="line-items">
            {form.items.map((item, index) => (
              <div key={index} className="line-item">
                <select value={item.productId} onChange={(e) => setLine(index, "productId", e.target.value)}>
                  <option value="">Producto</option>
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>{product.name}</option>
                  ))}
                </select>
                <input type="number" min="1" value={item.quantity} onChange={(e) => setLine(index, "quantity", Number(e.target.value))} />
                <input type="number" min="0.01" step="0.01" value={item.unitCostWithoutTax} onChange={(e) => setLine(index, "unitCostWithoutTax", e.target.value)} />
                <button type="button" className="ghost-button danger-text" onClick={() => removeLine(index)}>
                  Eliminar
                </button>
              </div>
            ))}
            <button type="button" className="ghost-button" onClick={addLine}>Agregar línea</button>
          </div>
          <div className="totals-box">
            <span>Subtotal: {money(totals.subtotal)}</span>
            <span>IVA: {money(totals.iva)}</span>
            <strong>Total: {money(totals.total)}</strong>
          </div>
          <div className="form-actions"><button className="primary-button">Guardar compra</button></div>
        </form>
      </Modal>
    </div>
  );
}
