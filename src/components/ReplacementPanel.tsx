"use client";
import { useEffect, useState } from "react";

import { apiClient } from "@/services/api-client";
import type { Order } from "@/services/order";
import {
  type Claim,
  readable,
  reasons,
  requests,
} from "@/services/replacement";

const button =
  "rounded-xl bg-violet-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50";
const field =
  "block mt-1 w-full rounded-xl border border-violet-200 p-2 bg-white";
export default function ReplacementPanel({ order }: { order: Order }) {
  const [rows, setRows] = useState<Claim[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [target, setTarget] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const path = "/replacements?orderId=" + order.id;
  useEffect(() => {
    let active = true;
    requests(path)
      .then((data) => {
        if (active) {
          setRows(data);
          setLoaded(true);
        }
      })
      .catch(() => {
        if (active) setError("Unable to load replacement history.");
      });
    return () => {
      active = false;
    };
  }, [path]);
  const delivered = order.shipment.find(
    (s) => s.shipmentStatus === "DELIVERED",
  )?.deliveredDate;
  const deadline = delivered ? Date.parse(delivered) + 72 * 3600000 : 0;
  const canApply =
    loaded && order.orderStatus === "DELIVERED" && Date.now() < deadline;
  async function send(url: string, body?: FormData) {
    setBusy(true);
    setError("");
    try {
      await apiClient(url, { method: "POST", body: body ?? null });
      setTarget("");
      setRows(await requests(path));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }
  function form(id: string, qty?: number) {
    const extra = qty === undefined;
    return (
      <form
        className="space-y-3 pt-3"
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          const files = data
            .getAll("files")
            .filter((f): f is File => typeof f !== "string" && f.size > 0);
          if (
            !files.length ||
            files.length > 6 ||
            files.some(
              (f) => f.size > (f.type.startsWith("video") ? 50 : 5) * 1024 ** 2,
            )
          ) {
            setError(
              "Check file sizes and include up to five photos and one video.",
            );
            return;
          }
          data.delete("files");
          files.forEach((f) => data.append("files", f));
          if (!extra) data.set("itemId", id);
          void send(
            extra ? "/replacements/" + id + "/evidence" : "/replacements",
            data,
          );
        }}
      >
        {!extra && (
          <>
            <label className="block">
              Quantity
              <input
                className={field}
                type="number"
                min={1}
                max={qty}
                defaultValue={1}
                required
                name="quantity"
              />
            </label>
            <label className="block">
              Reason
              <select
                name="reason"
                required
                className={field}
                onChange={(e) => setReason(e.target.value)}
                defaultValue=""
              >
                <option disabled value="">
                  Choose a reason
                </option>
                {reasons.map((r) => (
                  <option key={r} value={r}>
                    {readable(r)}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              Describe the issue{" "}
              {reason === "OTHER" ? "(required)" : "(optional)"}
              <textarea
                required={reason === "OTHER"}
                maxLength={1000}
                name="description"
                className={field}
              />
            </label>
          </>
        )}
        <label className="block">
          1–5 photos · JPG, PNG or WebP · 5 MB each
          <input
            className={field}
            type="file"
            multiple
            required
            name="files"
            accept="image/jpeg,image/png,image/webp"
          />
        </label>
        <label className="block">
          Optional video · MP4 or MOV · 50 MB
          <input
            className={field}
            type="file"
            name="files"
            accept="video/mp4,video/quicktime"
          />
        </label>
        <p>Approved items ship free to the original address.</p>
        <button disabled={busy} className={button}>
          {busy ? "Submitting…" : extra ? "Send evidence" : "Submit request"}
        </button>
        <button type="button" className="ml-4" onClick={() => setTarget("")}>
          Close
        </button>
      </form>
    );
  }
  return (
    <section className="space-y-3 rounded-2xl bg-violet-50 p-4 text-sm text-slate-800">
      <h4 className="font-bold">Replacements</h4>
      {error && (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      )}
      {rows.map((r) => (
        <div key={r.id} className="rounded-xl bg-white p-3 space-y-2">
          <strong>
            {r.item.product.name} × {r.quantity}
          </strong>
          <p>
            {r.number} · {readable(r.status)}
          </p>
          {r.history.map((h, i) => (
            <p key={i} className="border-l-2 border-violet-300 pl-2 text-xs">
              {new Date(h.createdAt).toLocaleString()} · {readable(h.status)}{" "}
              {h.message}
            </p>
          ))}
          {r.replacement && (
            <p>
              {r.replacement.orderNumber} ·{" "}
              {readable(r.replacement.orderStatus)}{" "}
              {r.replacement.shipment[0]?.courierName}{" "}
              {r.replacement.shipment[0]?.trackingNumber}
            </p>
          )}
          {r.status === "MORE_INFO_REQUIRED" &&
            (target === r.id ? (
              form(r.id)
            ) : (
              <button className={button} onClick={() => setTarget(r.id)}>
                Add evidence
              </button>
            ))}
          {["PENDING", "UNDER_REVIEW", "MORE_INFO_REQUIRED"].includes(
            r.status,
          ) && (
            <button
              className="block text-red-700"
              disabled={busy}
              onClick={() => {
                if (confirm("Cancel this request?"))
                  void send("/replacements/" + r.id + "/cancel");
              }}
            >
              Cancel request
            </button>
          )}
        </div>
      ))}
      {canApply ? (
        <>
          <p>
            Request within 3 days of delivery, by{" "}
            {new Date(deadline).toLocaleString()}.
          </p>
          {order.orderItems.map((item) => {
            const remaining =
              item.quantity -
              rows
                .filter(
                  (r) =>
                    r.itemId === item.id &&
                    !["CANCELLED", "REJECTED"].includes(r.status),
                )
                .reduce((n, r) => n + r.quantity, 0);
            return (
              remaining > 0 && (
                <div key={item.id}>
                  <b>{item.product.name}</b>
                  {target === item.id ? (
                    form(item.id, remaining)
                  ) : (
                    <button
                      className={button + " block mt-2"}
                      onClick={() => {
                        setTarget(item.id);
                        setReason("");
                        setError("");
                      }}
                    >
                      Request replacement
                    </button>
                  )}
                </div>
              )
            );
          })}
        </>
      ) : (
        loaded && (
          <p>
            {deadline
              ? "The 3-day replacement window has closed."
              : "Delivery date unavailable. Contact support."}
          </p>
        )
      )}
    </section>
  );
}
