import { useEffect, useMemo, useState } from "react";
import api from "../../api/client";
import Card from "../../components/ui/Card";
import DataTable from "../../components/ui/DataTable";
import Modal from "../../components/ui/Modal";
import StatusBadge from "../../components/ui/StatusBadge";

const money = (value) =>
  new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD" }).format(Number(value || 0));

function emptyItem() {
  return { productId: "", quantity: 1, unitPriceWithoutTax: 0 };
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    customerId: "",
    orderDate: new Date().toISOString().slice(0, 10),
    status: "PENDIENTE",
    notes: "",
    items: [emptyItem()]
  });

  async function loadData() {
    const [ordersResponse, customersResponse, productsResponse] = await Promise.all([
      api.get("/orders"),
      api.get("/customers"),
      api.get("/products")
    ]);
    setOrders(ordersResponse.data);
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
      orderDate: new Date().toISOString().slice(0, 10),
      status: "PENDIENTE",
      notes: "",
      items: [emptyItem()]
    });
    setError("");
    setOpen(true);
  }

  function openEdit(order) {
    setEditingId(order.id);
    setForm({
      customerId: order.customerId,
      orderDate: order.orderDate.slice(0, 10),
      status: order.status,
      notes: order.notes || "",
      items: order.items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        unitPriceWithoutTax: item.unitPriceWithoutTax
      }))
    });
    setOpen(true);
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    try {
      if (editingId) {
        await api.put(`/orders/${editingId}`, form);
      } else {
        await api.post("/orders", form);
      }
      setOpen(false);
      await loadData();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "No se pudo guardar el pedido.");
    }
  }

  return (
    <div className="page-grid">
      <Card title="Pedidos de clientes" action={<button className="primary-button" onClick={openNew}>Nuevo pedido</button>}>
        <DataTable
          columns={[
            { key: "number", label: "Pedido" },
            { key: "orderDate", label: "Fecha", render: (row) => new Date(row.orderDate).toLocaleDateString("es-EC") },
            { key: "customer", label: "Cliente", render: (row) => row.customer.name },
            { key: "total", label: "Total", render: (row) => money(row.total) },
            { key: "status", label: "Estado", render: (row) => <StatusBadge value={row.status} /> },
            { key: "actions", label: "Acciones", render: (row) => <button className="ghost-button" onClick={() => openEdit(row)}>Editar</button> }
          ]}
          rows={orders}
        />
      </Card>

      <Modal open={open} title={editingId ? "Editar pedido" : "Nuevo pedido"} onClose={() => setOpen(false)}>
        <form className="form-grid" onSubmit={submit}>
          {error && <div className="alert error">{error}</div>}
          <label>
            Cliente
            <select value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })}>
              <option value="">Seleccione</option>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>{customer.name}</option>
              ))}
            </select>
          </label>
          <label>Fecha<input type="date" value={form.orderDate} onChange={(e) => setForm({ ...form, orderDate: e.target.value })} /></label>
          <label>
            Estado
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="PENDIENTE">Pendiente</option>
              <option value="APROBADO">Aprobado</option>
              <option value="ENTREGADO">Entregado</option>
              <option value="CANCELADO">Cancelado</option>
            </select>
          </label>
          <label>Observaciones<textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label>
          <div className="line-items">
            {form.items.map((item, index) => {
              const selected = products.find((product) => product.id === Number(item.productId));
              return (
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
                      <option key={product.id} value={product.id}>{product.name} ({product.stock})</option>
                    ))}
                  </select>
                  <input type="number" min="1" value={item.quantity} onChange={(e) => setLine(index, "quantity", Number(e.target.value))} />
                  <input type="number" min="0.01" step="0.01" value={item.unitPriceWithoutTax} onChange={(e) => setLine(index, "unitPriceWithoutTax", e.target.value)} />
                  <span className="stock-text">Stock: {selected?.stock ?? "-"}</span>
                  <button type="button" className="ghost-button danger-text" onClick={() => removeLine(index)}>
                    Eliminar
                  </button>
                </div>
              );
            })}
            <button type="button" className="ghost-button" onClick={addLine}>Agregar línea</button>
          </div>
          <div className="totals-box">
            <span>Subtotal: {money(totals.subtotal)}</span>
            <span>IVA: {money(totals.iva)}</span>
            <strong>Total: {money(totals.total)}</strong>
          </div>
          <div className="form-actions"><button className="primary-button">Guardar pedido</button></div>
        </form>
      </Modal>
    </div>
  );
}
