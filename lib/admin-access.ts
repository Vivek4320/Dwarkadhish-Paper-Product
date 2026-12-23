import { auth, currentUser } from "@clerk/nextjs/server";

const DEFAULT_ADMIN_EMAILS = "vivekpankhaniya43@gmail.com";

export async function getAdminAccess() {
  const { userId } = await auth();
  if (!userId) return { authenticated: false, isAdmin: false };

  // Configure only explicitly approved, verified email addresses in ADMIN_EMAILS.
  // If the variable is unset, the single owner email above is the only administrator.
  const configuredEmails = process.env.ADMIN_EMAILS ?? DEFAULT_ADMIN_EMAILS;
  const allowedEmails = new Set(
    configuredEmails
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean),
  );

  if (allowedEmails.size === 0) {
    return { authenticated: true, isAdmin: false };
  }

  const user = await currentUser();
  const primaryEmail = user?.primaryEmailAddress;
  const email = primaryEmail?.emailAddress.trim().toLowerCase();
  const isAdmin =
    primaryEmail?.verification?.status === "verified" &&
    Boolean(email && allowedEmails.has(email));

  return { authenticated: true, isAdmin };
}

export async function isAdmin() {
  return (await getAdminAccess()).isAdmin;
}
