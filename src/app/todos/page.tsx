import TodoBoard from "@/components/TodoBoard";
import LogoutButton from "@/components/LogoutButton";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function TodosPage() {
  const session = await getSession();

  if (!session?.user?.email) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-zinc-50 p-6">
      <div className="mx-auto max-w-5xl">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-4xl font-bold">Todo Dashboard</h1>
          <LogoutButton />
        </div>
        <TodoBoard userEmail={session.user.email} />
      </div>
    </div>
  );
}
