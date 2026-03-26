import { NavLink } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

const baseItems = [
  ["Dashboard", "/"],
  ["Productos", "/productos"],
  ["Inventario", "/inventario"],
  ["Pedidos", "/pedidos"],
  ["Compras", "/compras"],
  ["Proformas", "/proformas"],
  ["Clientes", "/clientes"],
  ["Proveedores", "/proveedores"],
  ["Movimientos", "/movimientos"],
  ["Configuracion", "/configuracion"]
];

export default function Sidebar() {
  const { user } = useAuth();
  const items = user?.role === "ADMIN" ? [...baseItems, ["Usuarios", "/usuarios"]] : baseItems;

  return (
    <aside className="sidebar">
      <div className="brand">
        <img
          src="/logo.png"
          alt="Logo Plasticliss"
          onError={(event) => {
            event.currentTarget.style.display = "none";
            event.currentTarget.nextSibling.style.display = "block";
          }}
        />
        <span style={{ display: "none" }}>Plasticliss</span>
      </div>
      <nav className="nav-list">
        {items.map(([label, to]) => (
          <NavLink key={to} to={to} className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
