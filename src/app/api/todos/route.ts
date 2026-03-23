import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import type { TodoWhereInput } from "@/generated/prisma/models/Todo";

const PAGE_SIZE = 8;

export async function GET(request: Request) {
  const session = await getSession();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const status = url.searchParams.get("status") ?? "all";
  const search = url.searchParams.get("search") ?? "";
  const page = Number(url.searchParams.get("page") ?? "1");

  const filters: TodoWhereInput = { user: { email: session.user.email } };
  if (status === "completed") filters.isCompleted = true;
  if (status === "pending") filters.isCompleted = false;
  if (search) filters.title = { contains: search };

  const total = await prisma.todo.count({ where: filters });
  const todos = await prisma.todo.findMany({
    where: filters,
    orderBy: [{ dueDate: "asc" }, { createdAt: "desc" }],
    skip: (Math.max(page, 1) - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
  });

  return NextResponse.json({ todos, total, page, pageSize: PAGE_SIZE });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = session.user.id;

  const data = await request.json();
  const { title, description, dueDate, priority } = data;
  if (!title) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }

  const todo = await prisma.todo.create({
    data: {
      title,
      description: description ?? null,
      dueDate: dueDate ? new Date(dueDate) : null,
      priority: priority ?? "MEDIUM",
      userId,
    },
  });

  return NextResponse.json(todo, { status: 201 });
}
