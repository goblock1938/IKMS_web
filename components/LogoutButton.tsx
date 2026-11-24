import { logout } from "@/app/actions/auth";

export default function LogoutButton() {
  return (
    <form action={logout}>
      <button className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-center border-0 bg-transparent text-sm font-medium text-muted transition-colors hover:text-text max-[720px]:text-[13px] max-[400px]:text-xs" type="submit">
        Keluar
      </button>
    </form>
  );
}
