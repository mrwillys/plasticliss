import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/layout/ProtectedRoute";
import AppLayout from "./components/layout/AppLayout";
import LoginPage from "./pages/auth/LoginPage";
import DashboardPage from "./pages/dashboard/DashboardPage";
import ProductsPage from "./pages/products/ProductsPage";
import InventoryPage from "./pages/inventory/InventoryPage";
import OrdersPage from "./pages/orders/OrdersPage";
import PurchasesPage from "./pages/purchases/PurchasesPage";
import ProformasPage from "./pages/proformas/ProformasPage";
import CustomersPage from "./pages/customers/CustomersPage";
import SuppliersPage from "./pages/suppliers/SuppliersPage";
import UsersPage from "./pages/users/UsersPage";
import SettingsPage from "./pages/settings/SettingsPage";

function Shell({ children, roles }) {
  return (
    <ProtectedRoute roles={roles}>
      <AppLayout>{children}</AppLayout>
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<Shell><DashboardPage /></Shell>} />
      <Route path="/productos" element={<Shell><ProductsPage /></Shell>} />
      <Route path="/inventario" element={<Shell><InventoryPage /></Shell>} />
      <Route path="/movimientos" element={<Shell><InventoryPage onlyMovements /></Shell>} />
      <Route path="/pedidos" element={<Shell><OrdersPage /></Shell>} />
      <Route path="/compras" element={<Shell><PurchasesPage /></Shell>} />
      <Route path="/proformas" element={<Shell><ProformasPage /></Shell>} />
      <Route path="/clientes" element={<Shell><CustomersPage /></Shell>} />
      <Route path="/proveedores" element={<Shell><SuppliersPage /></Shell>} />
      <Route path="/usuarios" element={<Shell roles={["ADMIN"]}><UsersPage /></Shell>} />
      <Route path="/configuracion" element={<Shell><SettingsPage /></Shell>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
