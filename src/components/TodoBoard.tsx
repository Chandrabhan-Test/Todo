"use client";

import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { ChevronLeft, ChevronRight, Plus, Trash2, Edit, CheckCircle2 } from "lucide-react";

type Priority = "LOW" | "MEDIUM" | "HIGH";

type Todo = {
  id: string;
  title: string;
  description?: string | null;
  isCompleted: boolean;
  dueDate?: string | null;
  priority: Priority;
  createdAt: string;
  updatedAt: string;
};

type TodosResponse = {
  todos: Todo[];
  total: number;
  page: number;
  pageSize: number;
};

const priorityOptions: Priority[] = ["LOW", "MEDIUM", "HIGH"];

export default function TodoBoard({ userEmail }: { userEmail: string }) {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({ title: "", description: "", dueDate: "", priority: "MEDIUM" });
  const [editingId, setEditingId] = useState<string | null>(null);

  const pageCount = useMemo(() => Math.ceil(total / 8), [total]);

  async function loadTodos() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("status", filter);
      if (search) params.set("search", search);
      params.set("page", String(page));

      const response = await fetch(`/api/todos?${params.toString()}`);
      if (!response.ok) throw new Error("Could not load todos");

      const data: TodosResponse = await response.json();
      setTodos(data.todos);
      setTotal(data.total);
    } catch {
      toast.error("Failed to fetch todos");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTodos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, search, page]);

  const clearForm = () => setForm({ title: "", description: "", dueDate: "", priority: "MEDIUM" });

  const submitTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error("Title cannot be empty");
      return;
    }

    const payload = {
      title: form.title,
      description: form.description,
      dueDate: form.dueDate || null,
      priority: form.priority,
    };

    try {
      if (editingId) {
        const response = await fetch(`/api/todos/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...payload }),
        });
        if (!response.ok) throw new Error("Failed updating");
        const updatedTodo = await response.json();
        setTodos((prev) => prev.map((item) => (item.id === updatedTodo.id ? updatedTodo : item)));
        setEditingId(null);
        toast.success("Todo updated");
      } else {
        const response = await fetch("/api/todos", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!response.ok) throw new Error("Failed creating");
        const created = await response.json();
        setTodos((prev) => [created, ...prev]);
        setTotal((prev) => prev + 1);
        toast.success("Todo created");
      }
      clearForm();
    } catch {
      toast.error("Could not save todo");
    }
  };

  const deleteTodo = async (id: string) => {
    const confirm = window.confirm("Delete this todo?");
    if (!confirm) return;
    const old = [...todos];
    setTodos((prev) => prev.filter((item) => item.id !== id));
    setTotal((prev) => prev - 1);

    try {
      const response = await fetch(`/api/todos/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Failed delete");
      toast.success("Todo deleted");
    } catch {
      setTodos(old);
      setTotal((prev) => prev + 1);
      toast.error("Could not delete todo");
    }
  };

  const toggleComplete = async (todo: Todo) => {
    const old = [...todos];
    setTodos((prev) => prev.map((item) => (item.id === todo.id ? { ...item, isCompleted: !item.isCompleted } : item)));

    try {
      const response = await fetch(`/api/todos/${todo.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isCompleted: !todo.isCompleted }),
      });
      if (!response.ok) throw new Error();
      toast.success("Updated status");
    } catch {
      setTodos(old);
      toast.error("Could not update");
    }
  };

  const startEdit = (todo: Todo) => {
    setEditingId(todo.id);
    setForm({
      title: todo.title,
      description: todo.description || "",
      dueDate: todo.dueDate ? todo.dueDate.split("T")[0] : "",
      priority: todo.priority,
    });
  };

  return (
    <div className="space-y-6 py-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Your Todos</h1>
          <p className="text-sm text-gray-500">Logged in as <strong>{userEmail}</strong></p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setFilter("all")} className={`rounded-md px-3 py-1 ${filter === "all" ? "bg-indigo-600 text-white" : "bg-white"}`}>
            All
          </button>
          <button onClick={() => setFilter("pending")} className={`rounded-md px-3 py-1 ${filter === "pending" ? "bg-indigo-600 text-white" : "bg-white"}`}>
            Pending
          </button>
          <button onClick={() => setFilter("completed")} className={`rounded-md px-3 py-1 ${filter === "completed" ? "bg-indigo-600 text-white" : "bg-white"}`}>
            Completed
          </button>
        </div>
      </header>

      <form onSubmit={submitTodo} className="rounded-xl border p-4 bg-white shadow-sm">
        <div className="grid gap-3 md:grid-cols-2">
          <input
            className="rounded-md border p-2"
            placeholder="Title"
            value={form.title}
            onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
            required
          />
          <select
            className="rounded-md border p-2"
            value={form.priority}
            onChange={(e) => setForm((prev) => ({ ...prev, priority: e.target.value }))}
          >
            {priorityOptions.map((priority) => (
              <option key={priority} value={priority}>{priority}</option>
            ))}
          </select>
          <input
            className="rounded-md border p-2 col-span-2"
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
          />
          <input
            className="rounded-md border p-2"
            type="date"
            value={form.dueDate}
            onChange={(e) => setForm((prev) => ({ ...prev, dueDate: e.target.value }))}
          />
          <button type="submit" className="rounded-md bg-green-600 px-4 py-2 text-white md:col-span-1">
            {editingId ? "Update" : "Add"} Todo <Plus className="inline-block h-4 w-4 align-middle" />
          </button>
        </div>
      </form>

      <div className="flex items-center gap-3">
        <input
          className="flex-1 rounded-md border p-2"
          placeholder="Search todos"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="rounded-xl border bg-white p-4 shadow-sm">
        {loading ? (
          <p>Loading todos...</p>
        ) : todos.length === 0 ? (
          <p>No todos found.</p>
        ) : (
          <ul className="space-y-3">
            {todos.map((todo) => (
              <li key={todo.id} className="rounded-lg border p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className={`text-lg font-semibold ${todo.isCompleted ? "line-through text-gray-400" : ""}`}>
                      {todo.title}
                    </p>
                    {todo.description && <p className="text-sm text-gray-600">{todo.description}</p>}
                    <div className="mt-1 flex flex-wrap gap-2 text-xs text-gray-500">
                      <span>Priority: {todo.priority}</span>
                      {todo.dueDate && <span>Due: {new Date(todo.dueDate).toLocaleDateString()}</span>}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => toggleComplete(todo)} title="Toggle complete" className="rounded-md p-1 hover:bg-gray-100">
                      <CheckCircle2 className={`h-5 w-5 ${todo.isCompleted ? "text-green-500" : "text-gray-400"}`} />
                    </button>
                    <button onClick={() => startEdit(todo)} title="Edit" className="rounded-md p-1 hover:bg-gray-100">
                      <Edit className="h-5 w-5" />
                    </button>
                    <button onClick={() => deleteTodo(todo.id)} title="Delete" className="rounded-md p-1 hover:bg-gray-100">
                      <Trash2 className="h-5 w-5 text-red-500" />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex items-center justify-between">
        <button
          onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
          disabled={page <= 1}
          className="rounded-md border px-3 py-1"
        >
          <ChevronLeft className="inline h-4 w-4" /> Prev
        </button>

        <p className="text-sm">
          Page {page} of {pageCount || 1}, {total} items
        </p>

        <button
          onClick={() => setPage((prev) => Math.min(prev + 1, pageCount || 1))}
          disabled={page >= pageCount}
          className="rounded-md border px-3 py-1"
        >
          Next <ChevronRight className="inline h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
