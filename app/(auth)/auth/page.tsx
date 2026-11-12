import { Suspense } from "react";
import AuthForm from "@/components/AuthForm";

export default function AuthPage({ searchParams }: PageProps<"/auth">) {
  return (
    <Suspense fallback={<AuthForm />}>
      <AuthContent searchParams={searchParams} />
    </Suspense>
  );
}

async function AuthContent({
  searchParams,
}: {
  searchParams: PageProps<"/auth">["searchParams"];
}) {
  const params = await searchParams;

  return (
    <AuthForm
      initialMode={typeof params.loginError === "string" ? "login" : "signup"}
      loginError={
        typeof params.loginError === "string" ? params.loginError : undefined
      }
      signupError={
        typeof params.signupError === "string" ? params.signupError : undefined
      }
      notice={typeof params.notice === "string" ? params.notice : undefined}
    />
  );
}
