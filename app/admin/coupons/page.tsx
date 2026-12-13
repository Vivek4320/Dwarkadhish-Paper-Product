import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { hasAdminSession } from "../../../lib/admin-auth";
import AdminCoupons from "../../../components/AdminCoupons";

export default function AdminCouponsPage() {
  return (
    <Suspense
      fallback={
        <main className="p-8 text-sm text-[#777]">Loading coupons…</main>
      }
    >
      <CouponsContent />
    </Suspense>
  );
}

async function CouponsContent() {
  await connection();
  if (!(await hasAdminSession())) redirect("/admin/login");
  return <AdminCoupons />;
}
