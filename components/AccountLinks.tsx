import Link from "next/link";
import { connection } from "next/server";
import LogoutButton from "@/components/LogoutButton";
import { getSessionRole } from "@/lib/auth";

export default async function AccountLinks() {
  await connection();
  const session = await getSessionRole();
  if (!session) {
    return (
      <Link href="/login" className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-md bg-text px-[17px] text-sm font-medium text-white no-underline transition-colors hover:bg-[#34383d] max-[720px]:min-h-9 max-[720px]:px-3 max-[720px]:text-[13px] max-[400px]:text-xs">
        Login
      </Link>
    );
  }

  return (
    <>
      <Link href="/stats" className="inline-flex min-h-[42px] shrink-0 items-center justify-center text-sm font-medium text-muted no-underline transition-colors hover:text-text max-[720px]:text-[13px] max-[400px]:text-xs">Statistik</Link>
      {session.role !== "pelanggan" && (
        <Link href="/daily-check" className="inline-flex min-h-[42px] shrink-0 items-center justify-center text-sm font-medium text-muted no-underline transition-colors hover:text-text max-[720px]:text-[13px] max-[400px]:text-xs">
          Input Checking Harian
        </Link>
      )}
      {session.role === "admin" && (
        <>
          <Link href="/settings" className="inline-flex min-h-[42px] shrink-0 items-center justify-center text-sm font-medium text-muted no-underline transition-colors hover:text-text max-[720px]:text-[13px] max-[400px]:text-xs">Pengaturan</Link>
          <Link href="/admin" className="inline-flex min-h-[42px] shrink-0 items-center justify-center text-sm font-medium text-muted no-underline transition-colors hover:text-text max-[720px]:text-[13px] max-[400px]:text-xs">Admin</Link>
        </>
      )}
      <LogoutButton />
    </>
  );
}
