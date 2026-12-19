"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

import { DataTable } from "@/components/admin/DataTable";
import { appConfig } from "@/config";
import { useAppSelector } from "@/redux/hooks";
import { apiClient } from "@/services/api-client";
import { type Claim, readable, requests } from "@/services/replacement";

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
  const [page, setPage] = useState(0);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const admin = user?.role?.toLowerCase() === "admin";
  useEffect(() => {
    if (admin)
      requests(path)
        .then(setRows)
        .catch(() => setError("Could not load requests."));
  }, [admin]);
  if (!admin) return <p>Admin access required.</p>;
  const r = rows.find((x) => x.id === selected);
  const filtered = rows.filter(
    (x) =>
      (!status || x.status === status) &&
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
    if (
      action === "approve" &&
      !confirm(
        "Approve " +
          r.quantity +
          " × " +
          r.item.product.name +
          "? Available stock: " +
          r.item.product.availableStock +
          ". This creates a free order if stock is available.",
      )
    )
      return;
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
  return (
    <main className="space-y-5 text-slate-900">
      <h1 className="text-2xl font-bold">Replacement Requests</h1>
      <div className="flex flex-wrap gap-3">
        <input
          aria-label="Search requests"
          className={field + " flex-1"}
          placeholder="Search order, customer, product or reason"
          value={query}
          onChange={(e) => {
            search(e.target.value);
            setPage(0);
          }}
        />
        <select
          aria-label="Status"
          className={field}
          value={status}
          onChange={(e) => {
            filter(e.target.value);
            setPage(0);
          }}
        >
          <option value="">All statuses ({rows.length})</option>
          {Array.from(new Set(rows.map((x) => x.status))).map((s) => (
            <option key={s} value={s}>
              {readable(s)} ({rows.filter((x) => x.status === s).length})
            </option>
          ))}
        </select>
      </div>
      <DataTable<Claim>
        data={filtered.slice(page * 15, page * 15 + 15)}
        columns={[
          {
            key: "number",
            label: "Request",
            render: (v, x) => (
              <>
                {v}
                <br />
                {x.item.order.orderNumber}
              </>
            ),
          },
          {
            key: "item",
            label: "Customer",
            render: (_, x) => x.item.order.user.email,
          },
          {
            key: "quantity",
            label: "Product",
            render: (v, x) => x.item.product.name + " × " + v,
          },
          { key: "reason", label: "Reason", render: (v) => readable(v) },
          {
            key: "status",
            label: "Status",
            render: (v) => (
              <span className="rounded-full bg-violet-50 px-3 py-1 text-violet-800">
                {readable(v)}
              </span>
            ),
          },
          {
            key: "createdAt",
            label: "Submitted",
            render: (v) => new Date(v).toLocaleDateString(),
          },
          {
            key: "actions",
            label: "Review",
            render: (_, x) => (
              <button
                className="font-semibold text-primary"
                onClick={() => {
                  select(x.id);
                  setMessage("");
                  setError("");
                }}
              >
                View
              </button>
            ),
          },
        ]}
      />
      <div className="flex justify-end gap-4">
        <button disabled={!page} onClick={() => setPage(page - 1)}>
          Previous
        </button>
        {page + 1}
        <button
          disabled={(page + 1) * 15 >= filtered.length}
          onClick={() => setPage(page + 1)}
        >
          Next
        </button>
      </div>
      {error && (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      )}
      {r && (
        <section className="space-y-4 rounded-2xl bg-white p-6 shadow-sm border border-slate-200">
          <button className="float-right" onClick={() => select("")}>
            Close ×
          </button>
          <h2 className="font-bold text-lg">
            {r.number} · {readable(r.status)}
          </h2>
          <p>
            {r.item.order.user.name} · {r.item.order.user.email} ·{" "}
            {r.item.order.orderNumber}
          </p>
          <p>
            {r.item.product.name} ({r.item.product.sku}) · Requested{" "}
            {r.quantity} of {r.item.quantity} · Available{" "}
            {r.item.product.availableStock}
          </p>
          <p className="break-words">
            <b>{readable(r.reason)}</b> {r.description}
          </p>
          <div className="flex flex-wrap gap-3">
            {r.media.map((m) => {
              const src = appConfig.apiBaseUrl + "/replacements/media/" + m.id;
              return m.mime.startsWith("video") ? (
                <video key={m.id} className="w-72" src={src} controls />
              ) : (
                <a key={m.id} href={src} target="_blank" rel="noreferrer">
                  <img
                    src={src}
                    alt="Customer evidence"
                    className="h-36 rounded-lg"
                  />
                </a>
              );
            })}
          </div>
          {r.history.map((h, i) => (
            <p key={i} className="text-sm text-slate-600">
              {new Date(h.createdAt).toLocaleString()} · {readable(h.status)}{" "}
              {h.message}
            </p>
          ))}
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
                  onClick={() => decide("approve")}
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
              onClick={() => decide("approve")}
            >
              Retry stock allocation
            </button>
          )}
        </section>
      )}
    </main>
  );
}
