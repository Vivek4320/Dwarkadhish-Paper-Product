import { auth, currentUser } from "@clerk/nextjs/server";

// Add another address here only after the owner explicitly provides it.
const ADMIN_EMAILS = new Set([
  "vivekpankhaniya43@gmail.com",
  "dwarkadhishpaperproducts@gmail.com",
  "kedarthakar5278@gmail.com",
]);

export async function getAdminAccess() {
  const { userId } = await auth();
  if (!userId) return { authenticated: false, isAdmin: false };

  const user = await currentUser();
  const primaryEmail = user?.primaryEmailAddress;
  const email = primaryEmail?.emailAddress.trim().toLowerCase();
  const isAdmin =
    primaryEmail?.verification?.status === "verified" &&
    Boolean(email && ADMIN_EMAILS.has(email));

  return { authenticated: true, isAdmin };
}

export async function isAdmin() {
  return (await getAdminAccess()).isAdmin;
}
