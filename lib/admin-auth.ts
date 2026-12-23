import { isAdmin } from "./admin-access";

export async function hasAdminSession() {
  return isAdmin();
}
