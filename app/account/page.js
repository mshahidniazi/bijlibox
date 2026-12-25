import AccountForms from "@/components/AccountForms";
import { getUser } from "@/lib/auth";
export const metadata = { title: "My Account" };
export default async function Account() {
  const user = await getUser();
  if (!user) return null;
  return <><h1 className="h-page mb-6">Hello, {user.name}</h1><AccountForms user={user} /></>;
}
