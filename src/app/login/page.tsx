import Link from "next/link";
import LoginForm from "@/components/LoginForm";
import { getSession } from "@/lib/auth";

export default async function LoginPage() {
  const session = await getSession();
  if (session?.user?.email) {
    return <p>Already signed in. <a href="/todos">Go to todos</a></p>;
  }

  return (
    <div className="min-h-screen bg-zinc-50 p-6">
      <main className="mx-auto max-w-xl space-y-4">
        <h1 className="text-3xl font-bold">Login</h1>
        <LoginForm />
        <p className="text-sm">
          New here? <Link href="/register" className="text-blue-600">Create an account</Link>
        </p>
      </main>
    </div>
  );
}
