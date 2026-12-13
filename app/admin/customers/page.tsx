import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { hasAdminSession } from "../../../lib/admin-auth";
import AdminCustomers from "../../../components/AdminCustomers";

export default function AdminCustomersPage() {
  return (
    <Suspense
      fallback={
        <main className="p-8 text-sm text-[#777]">Loading customers…</main>
      }
    >
      <CustomersContent />
    </Suspense>
  );
}

async function CustomersContent() {
  await connection();
  if (!(await hasAdminSession())) redirect("/admin/login");
  return <AdminCustomers />;
}
