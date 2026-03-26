import { useEffect, useState } from "react";
import api from "../../api/client";
import Card from "../../components/ui/Card";
import StatusBadge from "../../components/ui/StatusBadge";

const money = (value) =>
  new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD" }).format(Number(value || 0));

export default function DashboardPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get("/dashboard").then((response) => setData(response.data));
  }, []);

  if (!data) {
    return <div>Cargando dashboard...</div>;
  }

  return (
    <div className="page-grid">
      <div className="stats-grid">
        <Card title="Total de productos"><div className="stat-value">{data.totals.totalProducts}</div></Card>
        <Card title="Bajo stock"><div className="stat-value warn">{data.totals.lowStockProducts}</div></Card>
        <Card title="Agotados"><div className="stat-value danger">{data.totals.outOfStockProducts}</div></Card>
        <Card title="Pedidos pendientes"><div className="stat-value">{data.totals.pendingOrders}</div></Card>
      </div>

      <div className="quick-grid">
        <Card title="Accesos rápidos">
          <div className="quick-actions">
            <a className="quick-link" href="/productos">Agregar nuevo producto</a>
            <a className="quick-link" href="/compras">Registrar compra</a>
            <a className="quick-link" href="/pedidos">Crear pedido</a>
            <a className="quick-link" href="/proformas">Crear proforma</a>
          </div>
        </Card>
      </div>

      <Card title="Compras recientes">
        {data.recentPurchases.map((purchase) => (
          <div key={purchase.id} className="list-row">
            <div>
              <strong>{purchase.number}</strong>
              <span>{purchase.supplier.name}</span>
            </div>
            <div>{money(purchase.total)}</div>
          </div>
        ))}
      </Card>

      <Card title="Proformas recientes">
        {data.recentProformas.map((proforma) => (
          <div key={proforma.id} className="list-row">
            <div>
              <strong>{proforma.number}</strong>
              <span>{proforma.customer.name}</span>
            </div>
            <div>{money(proforma.total)}</div>
          </div>
        ))}
      </Card>

      <Card title="Movimientos recientes">
        {data.recentMovements.map((movement) => (
          <div key={movement.id} className="list-row">
            <div>
              <strong>{movement.product.name}</strong>
              <span>{new Date(movement.createdAt).toLocaleString("es-EC")}</span>
            </div>
            <StatusBadge value={movement.type} />
          </div>
        ))}
      </Card>
    </div>
  );
}
