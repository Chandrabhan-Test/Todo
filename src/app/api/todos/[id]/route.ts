import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = session.user.id;

  const { id } = params;
  const data = await request.json();
  const { title, description, dueDate, priority, isCompleted } = data;

  const todo = await prisma.todo.findFirst({ where: { id, userId } });
  if (!todo) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const updated = await prisma.todo.update({
    where: { id },
    data: {
      title: title ?? todo.title,
      description: description !== undefined ? description : todo.description,
      dueDate: dueDate !== undefined ? (dueDate ? new Date(dueDate) : null) : todo.dueDate,
      priority: priority ?? todo.priority,
      isCompleted: isCompleted ?? todo.isCompleted,
    },
  });

  return NextResponse.json(updated);
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = session.user.id;

  const { id } = params;
  const todo = await prisma.todo.findFirst({ where: { id, userId } });
  if (!todo) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.todo.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
