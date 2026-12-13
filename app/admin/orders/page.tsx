import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { hasAdminSession } from "../../../lib/admin-auth";
import AdminOrders from "../../../components/AdminOrders";

export default function AdminOrdersPage() {
  return (
    <Suspense
      fallback={
        <main className="p-8 text-sm text-[#777]">Loading orders…</main>
      }
    >
      <OrdersContent />
    </Suspense>
  );
}

async function OrdersContent() {
  await connection();
  if (!(await hasAdminSession())) redirect("/admin/login");
  return <AdminOrders />;
}
