import { Outlet } from "react-router-dom";
import AdminNavbar from "../components/admin/AdminNavbar";

export default function AdminLayout() {
  return (
    <div className="min-h-screen">
      {/* Sidebar + mobile top bar (already fixed/sticky internally) */}
      <AdminNavbar />

      {/* Content area — offset for the fixed desktop sidebar */}
      <main className="lg:pl-[240px] xl:pl-[260px]">
        <Outlet />
      </main>
    </div>
  );
}