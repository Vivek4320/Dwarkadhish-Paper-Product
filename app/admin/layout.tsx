import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getAdminAccess } from "../../lib/admin-access";
import AdminBottomNav from "../../components/AdminBottomNav";
import AdminBackButton from "../../components/AdminBackButton";

export const instant = false;

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const access = await getAdminAccess();
  if (!access.authenticated) redirect("/sign-in?redirect_url=%2Fadmin");
  if (!access.isAdmin) redirect("/");
  return (
    <>
      <AdminBackButton />
      {children}
      <AdminBottomNav />
    </>
  );
}
