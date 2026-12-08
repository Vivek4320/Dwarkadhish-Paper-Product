import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import Link from "next/link";
import { hasAdminSession } from "../../../lib/admin-auth";
import AdminOperations from "../../../components/AdminOperations";

export default function OperationsPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#f7f7f7] p-10 text-sm text-[#666]">
          Loading operations...
        </main>
      }
    >
      <OperationsContent />
    </Suspense>
  );
}

async function OperationsContent() {
  await connection();
  if (!(await hasAdminSession())) redirect("/admin/login");
  return (
    <main className="min-h-screen bg-[#f7f7f7] p-5 text-[#171717] sm:p-10">
      <div className="mx-auto max-w-5xl">
        <Link href="/admin" className="text-sm font-semibold text-[#d71920]">
          ← Admin dashboard
        </Link>
        <h1 className="mt-5 text-3xl font-bold">Inventory and coupons</h1>
        <p className="mt-2 text-sm text-[#666]">
          Stock is tracked by notebook page count. Until a stock entry is added,
          that option is treated as untracked.
        </p>
        <AdminOperations />
      </div>
    </main>
  );
}
