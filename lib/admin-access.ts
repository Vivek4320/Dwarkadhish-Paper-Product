import { auth, currentUser } from "@clerk/nextjs/server";

const DEFAULT_ADMIN_EMAILS = "vivekpankhaniya43@gmail.com";

export async function getAdminAccess() {
  const { userId } = await auth();
  if (!userId) return { authenticated: false, isAdmin: false };

  const configuredEmails = process.env.ADMIN_EMAILS ?? DEFAULT_ADMIN_EMAILS;
  const allowedEmails = new Set(
    configuredEmails
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean),
  );
  if (allowedEmails.size === 0) return { authenticated: true, isAdmin: false };

  const user = await currentUser();
  const isAdmin = Boolean(
    user?.emailAddresses.some(
      (email) =>
        email.verification?.status === "verified" &&
        allowedEmails.has(email.emailAddress.trim().toLowerCase()),
    ),
  );

  return { authenticated: true, isAdmin };
}

export async function isAdmin() {
  return (await getAdminAccess()).isAdmin;
}
