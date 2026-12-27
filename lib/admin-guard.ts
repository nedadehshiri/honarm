import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { COOKIE, verifyToken } from './auth';

export async function isAdmin() {
  return verifyToken((await cookies()).get(COOKIE)?.value);
}
/** لایه دوم محافظت: حتی اگر middleware دور زده شود، صفحه‌های پنل بدون ورود داده نشان نمی‌دهند */
export async function requireAdminPage() {
  if (!(await isAdmin())) redirect('/admin/login');
}
