import Link from "next/link";
import { connection } from "next/server";
import NavLink from "@/components/NavLink";
import LogoutButton from "@/components/LogoutButton";
import { getSessionRole } from "@/lib/auth";

export default async function AccountLinks() {
  await connection();
  const session = await getSessionRole();
  if (!session) {
    return (
      <>
        <Link
          href="/login"
          className="inline-flex min-h-9 shrink-0 items-center justify-center rounded-full bg-text px-4 text-sm font-medium text-white no-underline transition hover:bg-accent active:scale-95 max-[720px]:text-[13px] max-[400px]:text-xs"
        >
          Login
        </Link>
      </>
    );
  } else {
    return (
      <>
        {session.role === "admin" && (
          <>
            <NavLink href="/admin">Admin</NavLink>
          </>
        )}
        <LogoutButton />
      </>
    );
  }
}
