"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "@/app/components/admin/AdminLayout";
import { ConfirmDeleteModal } from "@/app/components/admin/ConfirmDeleteModal";
import { LoadingSpinner } from "@/app/components/ui/LoadingSpinner";
import { ErrorMessage } from "@/app/components/ui/ErrorMessage";
import { formatDate, generateWhatsAppLink } from "@/app/utils/format";
import {
  Mail,
  Phone,
  MessageCircle,
  CheckCircle2,
  Trash2,
  Clock,
  Search,
  X,
} from "lucide-react";

interface ContactMsg {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: "new" | "read" | "replied";
  createdAt: string;
}

type MsgFilter = "all" | "new" | "read" | "replied";

export default function AdminMessagesPage() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<MsgFilter>("all");
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<ContactMsg | null>(null);

  const { data, isLoading, isError, refetch } = useQuery<{ messages: ContactMsg[] }>({
    queryKey: ["admin-messages"],
    queryFn: async () => {
      const res = await fetch("/api/contact");
      if (!res.ok) throw new Error("Failed to load messages");
      return res.json();
    },
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: ContactMsg["status"] }) => {
      const res = await fetch("/api/contact", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) throw new Error("Failed to update");
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-messages"] }),
  });

  const deleteMessage = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/contact?id=${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-messages"] });
      setDeleteTarget(null);
    },
  });

  const messages = data?.messages || [];

  const counts = useMemo(
    () => ({
      all: messages.length,
      new: messages.filter((m) => m.status === "new").length,
      read: messages.filter((m) => m.status === "read").length,
      replied: messages.filter((m) => m.status === "replied").length,
    }),
    [messages]
  );

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return messages.filter((m) => {
      if (filter !== "all" && m.status !== filter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.subject.toLowerCase().includes(q) ||
        m.message.toLowerCase().includes(q)
      );
    });
  }, [messages, filter, search]);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-dark-900">Contact Messages</h1>
            <p className="text-sm text-dark-500 mt-1">
              Customer inquiries submitted from the public Contact page
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-dark-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search sender, subject..."
              className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-8 text-xs font-medium text-dark-900 placeholder:text-dark-400 focus:border-primary focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-dark-400 hover:text-dark-700 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { key: "all", label: "All", count: counts.all },
              { key: "new", label: "New", count: counts.new },
              { key: "read", label: "Read", count: counts.read },
              { key: "replied", label: "Replied", count: counts.replied },
            ] as const
          ).map((t) => {
            const active = filter === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setFilter(t.key)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  active
                    ? "border-dark-900 bg-dark-900 text-white"
                    : "border-gray-200 bg-white text-dark-600 hover:bg-gray-50"
                }`}
              >
                <span>{t.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[0.65rem] ${
                    active
                      ? "bg-white/20 text-white"
                      : t.key === "new" && t.count > 0
                      ? "bg-amber-100 text-amber-800"
                      : "bg-gray-100 text-dark-500"
                  }`}
                >
                  {t.count}
                </span>
              </button>
            );
          })}
        </div>

        {isLoading ? (
          <div className="py-12 flex justify-center">
            <LoadingSpinner />
          </div>
        ) : isError ? (
          <ErrorMessage onRetry={refetch} />
        ) : visible.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
            <Mail className="h-10 w-10 text-gray-300 mx-auto mb-3" />
            <p className="text-sm font-medium text-dark-500">
              {search ? `No messages match "${search}".` : "No messages in this folder."}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {visible.map((msg) => (
              <div
                key={msg._id}
                className={`rounded-2xl border bg-white p-5 shadow-2xs transition-all ${
                  msg.status === "new" ? "border-primary/40" : "border-gray-200"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-dark-900">{msg.subject}</h3>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[0.65rem] font-bold uppercase ${
                          msg.status === "new"
                            ? "bg-amber-100 text-amber-800"
                            : msg.status === "replied"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-gray-100 text-dark-600"
                        }`}
                      >
                        {msg.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-dark-500 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="font-semibold text-dark-800">{msg.name}</span>
                      <span>{msg.email}</span>
                      {msg.phone && <span>{msg.phone}</span>}
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatDate(msg.createdAt)}
                      </span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {msg.phone && (
                      <a
                        href={generateWhatsAppLink(
                          msg.phone,
                          `Hello ${msg.name}, thank you for reaching out to LegitAutos regarding "${msg.subject}".`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => updateStatus.mutate({ id: msg._id, status: "replied" })}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#0C513F] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#094032] transition-colors"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        WhatsApp
                      </a>
                    )}
                    <a
                      href={`mailto:${msg.email}?subject=Re: ${encodeURIComponent(msg.subject)}`}
                      onClick={() => updateStatus.mutate({ id: msg._id, status: "replied" })}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-dark-700 hover:bg-gray-50 transition-colors"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      Email
                    </a>
                    {msg.phone && (
                      <a
                        href={`tel:${msg.phone}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white p-1.5 text-dark-600 hover:bg-gray-50"
                        title="Call"
                      >
                        <Phone className="h-3.5 w-3.5" />
                      </a>
                    )}
                    {msg.status === "new" && (
                      <button
                        type="button"
                        onClick={() => updateStatus.mutate({ id: msg._id, status: "read" })}
                        className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-dark-600 hover:bg-gray-50 cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mark Read
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(msg)}
                      aria-label="Delete message"
                      className="rounded-lg p-1.5 text-dark-400 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <p className="mt-3 rounded-xl bg-gray-50 p-3.5 text-sm text-dark-700 leading-relaxed whitespace-pre-line">
                  {msg.message}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        title="Delete Contact Message"
        itemName={deleteTarget ? `${deleteTarget.name} — ${deleteTarget.subject}` : undefined}
        description="This will permanently delete this inquiry from your inbox. This cannot be undone."
        confirmLabel="Delete Message"
        isDeleting={deleteMessage.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMessage.mutate(deleteTarget._id)}
      />
    </AdminLayout>
  );
}
