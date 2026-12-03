import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
  Navigate,
} from "react-router-dom";
import { CartProvider } from "./context/CartContext";
import { AlertProvider } from "./context/AlertContext";

import Navbar from "./components/Navbar";
import ProtectedAdminRoute from "./components/admin/ProtectedAdminRoute";
import AdminLayout from "./layouts/AdminLayout";

import Products from "./pages/Products";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import Checkout from "./pages/Checkout";
import MyOrders from "./pages/MyOrders";
import OrderDetails from "./pages/OrderDetails";

import AdminOrders from "./pages/admin/AdminOrders";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminOrderDetails from "./pages/admin/AdminOrderDetails";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminCategories from "./pages/admin/AdminCategories";
import AdminCustomers from "./pages/admin/AdminCustomers";
import AIDesigner from "./pages/AIDesigner";
import AIDesignerChat from "./components/AIDesignerChat";
import SavedDesigns from "./pages/SavedDesigns";
import AdminCustomRequests from "./pages/admin/AdminCustomRequests";
import CustomOrderDetails from "./pages/CustomOrderDetails";

function AppContent() {
  const location = useLocation();
  const isAdminPage = location.pathname.startsWith("/admin");
  const token = localStorage.getItem("token");

  let loggedInUser = null;

  try {
    loggedInUser = JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    loggedInUser = null;
  }

  const isCustomer =
    Boolean(token) && loggedInUser?.role === "CUSTOMER";

  return (
    <>
      {/* ✅ Only show the storefront navbar on non-admin pages */}
      {!isAdminPage && <Navbar />}

      <Routes>
        {/* ───── Customer pages ───── */}
        <Route path="/" element={<Products />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/profile" element={<Profile />} />

        <Route path="/products" element={<Products />} />
        <Route path="/products/:id" element={<ProductDetails />} />

        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />

        <Route path="/my-orders" element={<MyOrders />} />
        <Route
          path="/my-orders/custom/:id"
          element={<CustomOrderDetails />}
        />
        <Route path="/my-orders/:id" element={<OrderDetails />} />

        {/* AI Designer */}
        <Route
          path="/ai-designer"
          element={
            isCustomer ? <AIDesigner /> : <Navigate to="/login" replace />
          }
        />
        <Route
          path="/saved-designs"
          element={
            isCustomer ? <SavedDesigns /> : <Navigate to="/login" replace />
          }
        />

        {/* ───── Admin pages ───── */}
        {/* AdminLayout renders <AdminNavbar /> + <Outlet /> with sidebar offset */}
        <Route path="/admin" element={<AdminLayout />}>
          {/* ✅ ProtectedAdminRoute wraps everything inside, using <Outlet /> */}
          <Route element={<ProtectedAdminRoute />}>
            {/* ✅ No leading /admin/ on nested routes — they're relative */}
            <Route index element={<AdminDashboard />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="orders/:id" element={<AdminOrderDetails />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="customers" element={<AdminCustomers />} />
            <Route path="custom-requests" element={<AdminCustomRequests />} />
          </Route>
        </Route>
      </Routes>

      {/* ✅ AI chat bubble only on non-admin pages */}
      {!isAdminPage && isCustomer && <AIDesignerChat />}
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <AlertProvider>
          <AppContent />
        </AlertProvider>
      </CartProvider>
    </BrowserRouter>
  );
}

export default App;