import { useEffect, useState } from "react";
import api from "../../api/client";
import Card from "../../components/ui/Card";
import DataTable from "../../components/ui/DataTable";
import Modal from "../../components/ui/Modal";
import StatusBadge from "../../components/ui/StatusBadge";

export default function InventoryPage({ onlyMovements = false }) {
  const [movements, setMovements] = useState([]);
  const [products, setProducts] = useState([]);
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [form, setForm] = useState({ productId: "", quantity: 0, observation: "" });

  async function loadData() {
    const [movementsResponse, productsResponse] = await Promise.all([
      api.get("/inventory/movements"),
      api.get("/products")
    ]);
    setMovements(movementsResponse.data);
    setProducts(productsResponse.data);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function submitAdjustment(event) {
    event.preventDefault();
    await api.post("/inventory/adjust", form);
    setAdjustOpen(false);
    setForm({ productId: "", quantity: 0, observation: "" });
    await loadData();
  }

  return (
    <div className="page-grid">
      {!onlyMovements && (
        <Card
          title="Resumen de inventario"
          subtitle="Detecta productos agotados y con bajo stock."
          action={<button className="primary-button" onClick={() => setAdjustOpen(true)}>Ajuste manual</button>}
        >
          <div className="stats-grid">
            <div className="mini-stat"><strong>{products.length}</strong><span>Productos</span></div>
            <div className="mini-stat"><strong>{products.filter((item) => item.stock === 0).length}</strong><span>Agotados</span></div>
            <div className="mini-stat"><strong>{products.filter((item) => item.stock <= item.minimumStock).length}</strong><span>Bajo stock</span></div>
          </div>
        </Card>
      )}
      <Card title={onlyMovements ? "Movimientos de inventario" : "Historial de movimientos"}>
        <DataTable
          columns={[
            { key: "createdAt", label: "Fecha", render: (row) => new Date(row.createdAt).toLocaleString("es-EC") },
            { key: "type", label: "Tipo", render: (row) => <StatusBadge value={row.type} /> },
            { key: "product", label: "Producto", render: (row) => row.product.name },
            { key: "quantity", label: "Cantidad" },
            { key: "previousStock", label: "Anterior" },
            { key: "newStock", label: "Nuevo" },
            { key: "observation", label: "Observación" }
          ]}
          rows={movements}
        />
      </Card>

      <Modal open={adjustOpen} title="Ajuste manual de inventario" onClose={() => setAdjustOpen(false)}>
        <form className="form-grid" onSubmit={submitAdjustment}>
          <label>
            Producto
            <select value={form.productId} onChange={(e) => setForm({ ...form, productId: e.target.value })}>
              <option value="">Seleccione</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>{product.name}</option>
              ))}
            </select>
          </label>
          <label>Cantidad (+/-)<input type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })} /></label>
          <label>Observación<textarea value={form.observation} onChange={(e) => setForm({ ...form, observation: e.target.value })} /></label>
          <div className="form-actions"><button className="primary-button">Aplicar ajuste</button></div>
        </form>
      </Modal>
    </div>
  );
}
