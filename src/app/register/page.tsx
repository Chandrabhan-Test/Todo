import Link from "next/link";
import RegisterForm from "@/components/RegisterForm";
import { getSession } from "@/lib/auth";

export default async function RegisterPage() {
  const session = await getSession();
  if (session?.user?.email) {
    return <p>Already signed in. <a href="/todos">Go to todos</a></p>;
  }

  return (
    <div className="min-h-screen bg-zinc-50 p-6">
      <main className="mx-auto max-w-xl space-y-4">
        <h1 className="text-3xl font-bold">Create account</h1>
        <RegisterForm />
        <p className="text-sm">
          Already have an account? <Link href="/login" className="text-blue-600">Login</Link>
        </p>
      </main>
    </div>
  );
}
