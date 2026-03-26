import { useEffect, useMemo, useState } from "react";
import api from "../../api/client";
import Card from "../../components/ui/Card";
import DataTable from "../../components/ui/DataTable";
import Modal from "../../components/ui/Modal";
import StatusBadge from "../../components/ui/StatusBadge";

const initialForm = {
  sku: "",
  name: "",
  description: "",
  category: "",
  unit: "unidad",
  stock: 0,
  minimumStock: 0,
  priceWithoutTax: "",
  principalSupplierId: "",
  status: "ACTIVO"
};

const money = (value) =>
  new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD" }).format(Number(value || 0));

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadData() {
    const [productsResponse, suppliersResponse] = await Promise.all([
      api.get("/products"),
      api.get("/suppliers")
    ]);
    setProducts(productsResponse.data);
    setSuppliers(suppliersResponse.data);
  }

  useEffect(() => {
    loadData();
  }, []);

  const filtered = useMemo(() => {
    const query = search.toLowerCase();
    return products.filter(
      (product) =>
        product.name.toLowerCase().includes(query) ||
        product.sku.toLowerCase().includes(query) ||
        (product.category || "").toLowerCase().includes(query)
    );
  }, [products, search]);

  function openNew() {
    setEditingId(null);
    setForm(initialForm);
    setError("");
    setOpen(true);
  }

  function openEdit(product) {
    setEditingId(product.id);
    setForm({
      sku: product.sku,
      name: product.name,
      description: product.description || "",
      category: product.category || "",
      unit: product.unit,
      stock: product.stock,
      minimumStock: product.minimumStock,
      priceWithoutTax: product.priceWithoutTax,
      principalSupplierId: product.principalSupplierId || "",
      status: product.status
    });
    setError("");
    setOpen(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, form);
        setMessage("Producto actualizado correctamente.");
      } else {
        await api.post("/products", form);
        setMessage("Producto creado correctamente.");
      }
      setOpen(false);
      await loadData();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "No se pudo guardar el producto.");
    }
  }

  async function deactivateProduct(id) {
    await api.patch(`/products/${id}/deactivate`);
    await loadData();
  }

  async function exportInventoryExcel() {
    const response = await api.get("/products/export/excel", { responseType: "blob" });
    const url = window.URL.createObjectURL(
      new Blob([response.data], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "inventario-plasticliss.xlsx";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  }

  return (
    <div className="page-grid">
      <Card
        title="Inventario de productos"
        subtitle="Controla existencias, precios y alertas de stock."
        action={
          <div className="inline-actions">
            <button className="ghost-button" onClick={exportInventoryExcel}>Exportar inventario a Excel</button>
            <button className="primary-button" onClick={openNew}>Nuevo producto</button>
          </div>
        }
      >
        {message && <div className="alert success">{message}</div>}
        <div className="toolbar">
          <input placeholder="Buscar por nombre, codigo o categoria" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <DataTable
          columns={[
            { key: "stock", label: "Existencia" },
            { key: "sku", label: "Codigo" },
            { key: "name", label: "Producto" },
            { key: "category", label: "Categoria" },
            { key: "minimumStock", label: "Stock min." },
            { key: "priceWithoutTax", label: "P. sin IVA", render: (row) => money(row.priceWithoutTax) },
            { key: "priceWithTax", label: "P. con IVA", render: (row) => money(row.priceWithTax) },
            { key: "status", label: "Estado", render: (row) => <StatusBadge value={row.status} /> },
            {
              key: "actions",
              label: "Acciones",
              render: (row) => (
                <div className="inline-actions">
                  <button className="ghost-button" onClick={() => openEdit(row)}>Editar</button>
                  {row.status === "ACTIVO" && (
                    <button className="ghost-button danger-text" onClick={() => deactivateProduct(row.id)}>
                      Desactivar
                    </button>
                  )}
                </div>
              )
            }
          ]}
          rows={filtered}
        />
      </Card>

      <Modal open={open} title={editingId ? "Editar producto" : "Nuevo producto"} onClose={() => setOpen(false)}>
        <form className="form-grid" onSubmit={handleSubmit}>
          {error && <div className="alert error">{error}</div>}
          <label>Codigo/SKU<input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} /></label>
          <label>Nombre<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label>Descripcion<textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
          <label>Categoria<input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></label>
          <label>Unidad<input value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} /></label>
          <label>Existencia<input type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} /></label>
          <label>Stock minimo<input type="number" min="0" value={form.minimumStock} onChange={(e) => setForm({ ...form, minimumStock: Number(e.target.value) })} /></label>
          <label>Precio sin IVA<input type="number" min="0.01" step="0.01" value={form.priceWithoutTax} onChange={(e) => setForm({ ...form, priceWithoutTax: e.target.value })} /></label>
          <label>Precio con IVA<input disabled value={form.priceWithoutTax ? (Number(form.priceWithoutTax || 0) * 1.15).toFixed(2) : ""} /></label>
          <label>
            Proveedor principal
            <select value={form.principalSupplierId} onChange={(e) => setForm({ ...form, principalSupplierId: e.target.value })}>
              <option value="">Sin asignar</option>
              {suppliers.map((supplier) => (
                <option key={supplier.id} value={supplier.id}>{supplier.name}</option>
              ))}
            </select>
          </label>
          <label>
            Estado
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="ACTIVO">Activo</option>
              <option value="INACTIVO">Inactivo</option>
            </select>
          </label>
          <div className="form-actions">
            <button className="primary-button" type="submit">{editingId ? "Guardar cambios" : "Crear producto"}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
