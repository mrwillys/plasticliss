import { useEffect, useState } from "react";
import api from "../../api/client";
import Card from "../../components/ui/Card";

export default function SettingsPage() {
  const [form, setForm] = useState({
    companyName: "",
    commercialName: "",
    identification: "",
    phone: "",
    email: "",
    address: "",
    taxRate: 15,
    currency: "USD"
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/settings").then((response) => setForm(response.data));
  }, []);

  async function submit(event) {
    event.preventDefault();
    setMessage("");
    setError("");
    try {
      await api.put("/settings", form);
      setMessage("Configuración actualizada.");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "No se pudo guardar la configuración.");
    }
  }

  return (
    <div className="page-grid">
      <Card title="Configuración del negocio" subtitle="Estos datos se usan en proformas y valores por defecto.">
        <form className="form-grid" onSubmit={submit}>
          {message && <div className="alert success">{message}</div>}
          {error && <div className="alert error">{error}</div>}
          <label>Nombre de la empresa<input value={form.companyName || ""} onChange={(e) => setForm({ ...form, companyName: e.target.value })} /></label>
          <label>Nombre comercial<input value={form.commercialName || ""} onChange={(e) => setForm({ ...form, commercialName: e.target.value })} /></label>
          <label>RUC / identificación<input value={form.identification || ""} onChange={(e) => setForm({ ...form, identification: e.target.value })} /></label>
          <label>Teléfono<input value={form.phone || ""} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
          <label>Correo<input value={form.email || ""} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
          <label>Dirección<textarea value={form.address || ""} onChange={(e) => setForm({ ...form, address: e.target.value })} /></label>
          <label>IVA por defecto<input type="number" step="0.01" value={form.taxRate || 15} onChange={(e) => setForm({ ...form, taxRate: Number(e.target.value) })} /></label>
          <label>Moneda<input value={form.currency || "USD"} onChange={(e) => setForm({ ...form, currency: e.target.value })} /></label>
          <div className="form-actions"><button className="primary-button">Guardar configuración</button></div>
        </form>
      </Card>

      <Card title="Logo de la empresa">
        <p>Coloca tu archivo en <code>frontend/public/logo.png</code>. Si no existe, la app mostrará el nombre de Plasticliss sin romperse.</p>
      </Card>
    </div>
  );
}
