"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Eye, PackageCheck, SlidersHorizontal, X } from "lucide-react";

import {
  Breadcrumb,
  Card,
  Pagination,
  Search,
  Select,
} from "@/components/admin";
import { DataTable } from "@/components/admin/DataTable";
import { useAppSelector } from "@/redux/hooks";
import { apiClient } from "@/services/api-client";
import {
  type Claim,
  readable,
  reasons,
  requests,
} from "@/services/replacement";

import { Evidence } from "./Evidence";

const path = "/admin/replacements";
const field = "rounded-lg bg-white border border-slate-200 px-3 py-2";
const button =
  "rounded-lg bg-primary px-4 py-2 text-sm text-white disabled:opacity-50";
export default function Replacements() {
  const user = useAppSelector((s) => s.auth.user);
  const [rows, setRows] = useState<Claim[]>([]);
  const [selected, select] = useState("");
  const [error, setError] = useState("");
  const [query, search] = useState("");
  const [status, filter] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [expanded, show] = useState(false);
  const [reason, setReason] = useState("");
  const [from, setFrom] = useState("");
  const [until, setUntil] = useState("");
  const [message, setMessage] = useState("");
  const approval = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const admin = user?.role?.toLowerCase() === "admin";
  useEffect(() => {
    if (admin)
      requests(path)
        .then(setRows)
        .catch(() => setError("Could not load requests."))
        .finally(() => setLoading(false));
  }, [admin]);
  if (!admin) return <p>Admin access required.</p>;
  const r = rows.find((x) => x.id === selected);
  const filtered = rows.filter(
    (x) =>
      (!status || x.status === status) &&
      (!reason || x.reason === reason) &&
      (!from || new Date(x.createdAt) >= new Date(from + "T00:00:00")) &&
      (!until || new Date(x.createdAt) <= new Date(until + "T23:59:59.999")) &&
      [
        x.item.product.name,
        x.item.product.sku,
        x.item.order.orderNumber,
        x.number,
        x.item.order.user.name,
        x.item.order.user.email,
        readable(x.reason),
      ]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  async function decide(action: string) {
    if (!r) return;
    setBusy(true);
    setError("");
    try {
      await apiClient(path + "/" + r.id + "/" + action, {
        method: "POST",
        body: JSON.stringify({ message }),
      });
      setRows(await requests(path));
      setMessage("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Update failed");
    } finally {
      setBusy(false);
    }
  }
  const current = Math.min(page, Math.max(1, Math.ceil(filtered.length / 15)));
  const clear = () => {
    search("");
    filter("");
    setReason("");
    setFrom("");
    setUntil("");
    setPage(1);
  };
  return (
    <main className="min-w-0 space-y-5 text-text-custom [&_button:enabled]:cursor-pointer [&_button:disabled]:cursor-not-allowed">
      <div>
        <Breadcrumb items={[{ label: "Replacement Requests", href: path }]} />
        <h1 className="mt-1 text-2xl font-bold">Replacement Requests</h1>
      </div>
      <Card>
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="min-w-0 flex-1 basis-64">
              <Search
                value={query}
                placeholder="Search request, order, customer or product"
                onSearchChange={(v) => {
                  search(v);
                  setPage(1);
                }}
              />
            </div>
            <div className="w-48">
              <Select
                aria-label="Status"
                value={status}
                onChange={(e) => {
                  filter(e.target.value);
                  setPage(1);
                }}
                options={[
                  { label: "All statuses", value: "" },
                  ...Array.from(new Set(rows.map((x) => x.status))).map(
                    (value) => ({ value, label: readable(value) }),
                  ),
                ]}
              />
            </div>
            <button
              className={field + " flex items-center gap-2 text-sm"}
              onClick={() => show(!expanded)}
              aria-expanded={expanded}
            >
              <SlidersHorizontal size={16} />
              Filters {(reason || from || until) && "•"}
            </button>
            {(status || reason || query || from || until) && (
              <button
                className="text-sm font-semibold text-primary"
                onClick={clear}
              >
                Clear all
              </button>
            )}
          </div>
          {expanded && (
            <div className="grid gap-4 rounded-xl bg-bg-secondary p-4 sm:grid-cols-3">
              <Select
                label="Reason"
                value={reason}
                options={[
                  { value: "", label: "All reasons" },
                  ...reasons.map((value) => ({
                    value,
                    label: readable(value),
                  })),
                ]}
                onChange={(e) => {
                  setReason(e.target.value);
                  setPage(1);
                }}
              />
              <label className="text-xs font-medium">
                Submitted from
                <input
                  className={field + " mt-1 block w-full"}
                  type="date"
                  max={until}
                  value={from}
                  onChange={(e) => {
                    setFrom(e.target.value);
                    setPage(1);
                  }}
                />
              </label>
              <label className="text-xs font-medium">
                Submitted through
                <input
                  className={field + " mt-1 block w-full"}
                  type="date"
                  min={from}
                  value={until}
                  onChange={(e) => {
                    setUntil(e.target.value);
                    setPage(1);
                  }}
                />
              </label>
            </div>
          )}
          {!r && error && (
            <p role="alert" className="text-red-700">
              {error}
            </p>
          )}
          <div className="[&>div]:max-h-[clamp(14rem,50dvh,42rem)] [&_td]:py-3 [&_th]:py-3 [&_td]:px-4 [&_th]:px-4 [&_td:last-child]:sticky [&_td:last-child]:right-0 [&_td:last-child]:bg-white [&_th:last-child]:sticky [&_th:last-child]:right-0 [&_th:last-child]:bg-bg-secondary">
            <DataTable<Claim>
              isLoading={loading}
              data={filtered.slice((current - 1) * 15, current * 15)}
              columns={[
                {
                  key: "number",
                  label: "Request",
                  render: (_, x) => (
                    <>
                      <b>{x.number}</b>
                      <span
                        title={x.item.order.orderNumber}
                        className={secondary}
                      >
                        {x.item.order.orderNumber}
                      </span>
                    </>
                  ),
                },
                {
                  key: "item",
                  label: "Customer",
                  render: (_, x) => (
                    <>
                      <b>{x.item.order.user.name || "Customer"}</b>
                      <span
                        className={secondary}
                        title={x.item.order.user.email}
                      >
                        {x.item.order.user.email}
                      </span>
                    </>
                  ),
                },
                {
                  key: "quantity",
                  label: "Product",
                  render: (_, x) => (
                    <>
                      <span
                        className="block max-w-44 truncate"
                        title={x.item.product.name}
                      >
                        {x.item.product.name}
                      </span>
                      <span className={secondary}>
                        {x.item.product.sku} · Qty {x.quantity}
                      </span>
                    </>
                  ),
                },
                { key: "reason", label: "Reason", render: (v) => readable(v) },
                {
                  key: "status",
                  label: "Status",
                  render: (v) => <Status value={v} />,
                },
                {
                  key: "createdAt",
                  label: "Submitted",
                  render: (v) =>
                    new Date(v).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    }),
                },
                {
                  key: "actions",
                  label: "Review",
                  render: (_, x) => (
                    <button
                      className="flex items-center gap-1.5 rounded-lg bg-violet-50 px-3 py-2 font-semibold text-primary hover:bg-violet-100"
                      onClick={() => {
                        select(x.id);
                        setMessage("");
                        setError("");
                      }}
                    >
                      <Eye size={15} />
                      View
                    </button>
                  ),
                },
              ]}
            />
          </div>
          <p className="text-xs text-slate-500">
            {filtered.length} of {rows.length} requests
          </p>
          <Pagination
            currentPage={current}
            totalPages={Math.ceil(filtered.length / 15)}
            onPageChange={setPage}
          />
        </div>
      </Card>
      {r && (
        <Review
          title={r.number}
          close={() => {
            if (!busy) {
              select("");
              setError("");
            }
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Status value={r.status} />
            <span className="text-xs text-slate-500">
              Submitted {new Date(r.createdAt).toLocaleString()}
            </span>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <h3 className={label}>Customer</h3>
              <strong>{r.item.order.user.name}</strong>
              <p>{r.item.order.user.email}</p>
              <p className="mt-1 text-xs text-slate-500">
                {r.item.order.orderNumber}
              </p>
            </div>
            <div>
              <h3 className={label}>Product</h3>
              <strong>{r.item.product.name}</strong>
              <p>{r.item.product.sku}</p>
              <p className="mt-1 text-xs text-slate-500">
                Requested {r.quantity} of {r.item.quantity} ·{" "}
                {r.item.product.availableStock} available
              </p>
            </div>
          </div>
          <div className="rounded-xl bg-bg-secondary p-4">
            <strong>{readable(r.reason)}</strong>
            <p className="whitespace-pre-wrap">{r.description}</p>
          </div>
          <div>
            <h3 className={label}>Evidence ({r.media.length})</h3>
            <Evidence files={r.media} />
          </div>
          <details>
            <summary className="cursor-pointer font-semibold">
              Request history ({r.history.length})
            </summary>
            {r.history.map((h, i) => (
              <div
                key={i}
                className="mt-3 border-l-2 border-violet-200 pl-3 text-xs"
              >
                <b>{readable(h.status)}</b> ·{" "}
                {new Date(h.createdAt).toLocaleString()}
                <p>{h.message}</p>
              </div>
            ))}
          </details>
          {error && (
            <p role="alert" className="text-red-700">
              {error}
            </p>
          )}
          {r.replacement && (
            <Link
              className="text-primary"
              href={"/admin/orders/" + r.replacement.id}
            >
              Manage shipment · {r.replacement.orderNumber} →
            </Link>
          )}
          {["PENDING", "UNDER_REVIEW"].includes(r.status) && (
            <>
              <textarea
                className={field + " w-full"}
                maxLength={1000}
                placeholder="Customer message required for rejection or more evidence"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              <div className="flex gap-3 flex-wrap">
                {r.status === "PENDING" && (
                  <button
                    disabled={busy}
                    className={field}
                    onClick={() => decide("review")}
                  >
                    Start review
                  </button>
                )}
                <button
                  disabled={busy}
                  className={button}
                  onClick={() => approval.current?.showModal()}
                >
                  Approve replacement
                </button>
                <button
                  disabled={busy || !message.trim()}
                  className={field + " disabled:opacity-50"}
                  onClick={() => decide("request-evidence")}
                >
                  Request more evidence
                </button>
                <button
                  disabled={busy || !message.trim()}
                  className="text-red-700 disabled:opacity-50"
                  onClick={() => decide("reject")}
                >
                  Reject
                </button>
              </div>
            </>
          )}
          {r.status === "AWAITING_STOCK" && (
            <button
              disabled={busy}
              className={button}
              onClick={() => approval.current?.showModal()}
            >
              Retry stock allocation
            </button>
          )}
          <dialog
            ref={approval}
            aria-labelledby="approval-title"
            aria-describedby="approval-effect"
            className="m-auto w-[min(27rem,92vw)] rounded-2xl bg-white text-text-custom shadow-2xl backdrop:bg-slate-950/50 backdrop:backdrop-blur-sm"
          >
            <div className="p-6">
              <div className="mb-4 grid size-11 place-items-center rounded-xl bg-violet-50 text-primary">
                <PackageCheck size={24} />
              </div>
              <h2 id="approval-title" className="text-xl font-bold">
                {r.status === "AWAITING_STOCK"
                  ? "Retry stock allocation?"
                  : "Approve replacement?"}
              </h2>
              <p className="mt-1 text-xs text-slate-500">{r.number}</p>
              <div className="my-5 rounded-xl border border-border-custom bg-bg-secondary p-4 text-sm">
                <div className="flex justify-between gap-4">
                  <strong className="min-w-0 break-words">
                    {r.item.product.name}
                  </strong>
                  <span className="shrink-0 font-medium">Qty {r.quantity}</span>
                </div>
                <div className="mt-3 flex justify-between border-t border-border-custom pt-3 text-slate-600">
                  Available stock
                  <strong>{r.item.product.availableStock}</strong>
                </div>
                {r.item.product.availableStock >= r.quantity && (
                  <div className="mt-2 flex justify-between text-slate-600">
                    Expected remaining stock
                    <strong className="text-primary">
                      {r.item.product.availableStock - r.quantity}
                    </strong>
                  </div>
                )}
              </div>
              <p
                id="approval-effect"
                className="text-sm leading-6 text-slate-600"
              >
                We’ll check stock again. If enough units are available, we’ll
                create a free replacement order and deduct the quantity.
                Otherwise, the request will wait for stock.
              </p>
            </div>
            <div className="flex justify-end gap-3 border-t border-border-custom px-6 py-4">
              <button
                className={field + " text-sm font-medium hover:bg-slate-50"}
                onClick={() => approval.current?.close()}
              >
                Cancel
              </button>
              <button
                disabled={busy}
                className={button + " font-semibold hover:brightness-95"}
                onClick={() => {
                  approval.current?.close();
                  void decide("approve");
                }}
              >
                {r.status === "AWAITING_STOCK"
                  ? "Retry allocation"
                  : "Confirm approval"}
              </button>
            </div>
          </dialog>
        </Review>
      )}
    </main>
  );
}

const label =
  "mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500";
const secondary = "mt-1 block max-w-40 truncate text-xs text-slate-500";
function Status({ value }: { value: string }) {
  const color: Record<string, string> = {
    APPROVED: "bg-emerald-50 text-emerald-800",
    COMPLETED: "bg-emerald-50 text-emerald-800",
    PENDING: "bg-amber-50 text-amber-800",
    REJECTED: "bg-rose-50 text-rose-700",
    CANCELLED: "bg-slate-100 text-slate-600",
    AWAITING_STOCK: "bg-orange-50 text-orange-800",
  };
  return (
    <span
      className={
        "inline-flex rounded-full px-3 py-1 text-xs font-semibold " +
        (color[value] ?? "bg-violet-50 text-violet-700")
      }
    >
      {readable(value)}
    </span>
  );
}
function Review({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    return () => {
      dialog.close();
      document.body.style.overflow = old;
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={"Review " + title}
      onCancel={(e) => {
        if (e.target === ref.current) {
          e.preventDefault();
          close();
        }
      }}
      className="m-auto max-h-[90dvh] w-[min(46rem,94vw)] overflow-hidden rounded-2xl bg-white text-text-custom shadow-xl backdrop:bg-slate-950/50"
    >
      <div className="flex h-16 items-center justify-between border-b border-border-custom px-5">
        <h2 className="font-bold">{title}</h2>
        <button
          className="rounded-lg p-2 hover:bg-slate-100"
          aria-label="Close request"
          onClick={close}
        >
          <X size={20} />
        </button>
      </div>
      <div className="max-h-[calc(90dvh-4rem)] space-y-5 overflow-y-auto overscroll-contain p-5 text-sm wrap-anywhere sm:p-6">
        {children}
      </div>
    </dialog>
  );
}
