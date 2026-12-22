"use client";
import React, { useEffect, useState } from "react";

import { type Bill, billingService } from "@/services/billing";

export const DEFAULT_BILLING_LOGO_URL = "/images/luuna-billing-logo.png";

interface Props {
  bill: Bill;
  invoiceId?: string;
  onClose: () => void;
  logoUrl?: string;
}

function fmt(n: number | string) {
  return `₹${Number(n).toFixed(2)}`;
}

function escapeHtml(value: string) {
  return value.replace(
    /[&<>"']/g,
    (ch) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        ch
      ]!,
  );
}

export function BillPrintView({
  bill,
  invoiceId,
  onClose,
  logoUrl = DEFAULT_BILLING_LOGO_URL,
}: Props) {
  const [sendingEmail, setSendingEmail] = useState(false);
  const [emailSubmitted, setEmailSubmitted] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [printing, setPrinting] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const handleSendEmail = async () => {
    if (!invoiceId || !bill.customerEmail || sendingEmail || emailSubmitted)
      return;
    setSendingEmail(true);
    setEmailError(null);
    try {
      await billingService.sendInvoiceEmail(invoiceId, bill.customerEmail);
      setEmailSubmitted(true);
    } catch (error) {
      setEmailError(
        error instanceof Error ? error.message : "Could not email the invoice.",
      );
    } finally {
      setSendingEmail(false);
    }
  };

  const handleDownload = () => {
    if (printing) return;
    setPrinting(true);

    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    iframe.setAttribute("aria-hidden", "true");
    document.body.appendChild(iframe);

    const previousTitle = document.title;
    let titleRestored = false;
    const restoreTitle = () => {
      if (!titleRestored) {
        titleRestored = true;
        document.title = previousTitle;
      }
    };

    const cleanup = () => {
      restoreTitle();
      setPrinting(false);
      window.setTimeout(() => {
        if (iframe.parentNode) {
          iframe.parentNode.removeChild(iframe);
        }
      }, 500);
    };

    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const resolvedLogoUrl = logoUrl.startsWith("/")
      ? `${origin}${logoUrl}`
      : logoUrl;
    const fallbackLogo = `${origin}/images/luuna-billing-logo.png`;

    const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(bill.billNumber)}</title>
  <base href="${escapeHtml(origin)}" />
  <style>
    @page { margin: 10mm; }
    body { font-family: monospace; font-size: 12px; max-width: 320px; margin: 0 auto; padding: 16px; color: #111; }
    .logo-wrap { display: flex; align-items: center; justify-content: center; margin: 0 auto 6px auto; }
    .logo-wrap img { max-width: 140px; max-height: 44px; width: auto; height: auto; object-fit: contain; display: block; }
    .center { text-align: center; }
    .divider { border-top: 1px dashed #000; margin: 8px 0; }
    table { width: 100%; border-collapse: collapse; }
    th, td { font-size: 11px; padding: 4px; vertical-align: top; }
    .right { text-align: right; }
    .nowrap { white-space: nowrap; }
    .total-row td { font-size: 14px; font-weight: bold; }
  </style>
</head>
<body>
  <div class="logo-wrap">
    <img id="bill-logo" src="${escapeHtml(resolvedLogoUrl)}" alt="LUUNA" onerror="this.onerror=null;this.src='${escapeHtml(fallbackLogo)}';" />
  </div>
  <p class="center">Tax Invoice</p>
  <div class="divider"></div>
  <p>Bill No: <b>${escapeHtml(bill.billNumber)}</b></p>
  <p>Date: ${escapeHtml(new Date(bill.createdAt).toLocaleString())}</p>
  ${bill.customerName ? `<p>Customer: ${escapeHtml(bill.customerName)}</p>` : ""}
  ${bill.customerMobile ? `<p>Mobile: ${escapeHtml(bill.customerMobile)}</p>` : ""}
  <div class="divider"></div>
  <table>
    <tr><th>Item</th><th class="center nowrap">Qty</th><th class="right nowrap">Price</th><th class="right nowrap">Total</th></tr>
    ${bill.billItems
      .map(
        (it) => `<tr>
      <td>${escapeHtml(it.productName)}</td>
      <td class="center nowrap">${it.quantity}</td>
      <td class="right nowrap">₹${Number(it.unitPrice).toFixed(2)}</td>
      <td class="right nowrap">₹${Number(it.total ?? Number(it.unitPrice) * it.quantity).toFixed(2)}</td>
    </tr>`,
      )
      .join("")}
  </table>
  <div class="divider"></div>
  <table>
    <tr><td>Subtotal</td><td class="right">₹${Number(bill.subtotal).toFixed(2)}</td></tr>
    ${Number(bill.discount) > 0 ? `<tr><td>Discount</td><td class="right">-₹${Number(bill.discount).toFixed(2)}</td></tr>` : ""}
    ${Number(bill.tax) > 0 ? `<tr><td>Tax</td><td class="right">₹${Number(bill.tax).toFixed(2)}</td></tr>` : ""}
    <tr class="total-row"><td>TOTAL</td><td class="right">₹${Number(bill.totalAmount).toFixed(2)}</td></tr>
  </table>
  <div class="divider"></div>
  <p class="center">Payment: ${escapeHtml(bill.paymentMethod)}</p>
  <p class="center">Thank you for shopping!</p>
</body>
</html>`;

    const doc = iframe.contentDocument ?? iframe.contentWindow?.document;
    const win = iframe.contentWindow;
    if (!doc || !win) {
      cleanup();
      return;
    }

    doc.open();
    doc.write(html);
    doc.close();

    let printed = false;
    const triggerPrint = () => {
      if (printed) return;
      printed = true;
      try {
        document.title = bill.billNumber;
        win.focus();
        win.print();
      } finally {
        cleanup();
      }
    };

    win.addEventListener("afterprint", cleanup, { once: true });

    const img = doc.getElementById("bill-logo") as HTMLImageElement | null;
    if (img && !img.complete) {
      img.addEventListener("load", () => setTimeout(triggerPrint, 80), {
        once: true,
      });
      img.addEventListener("error", () => setTimeout(triggerPrint, 80), {
        once: true,
      });
      setTimeout(triggerPrint, 1500);
    } else {
      setTimeout(triggerPrint, 80);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-border-custom flex items-center justify-between">
          <div>
            <h3 className="font-bold text-text-custom">{bill.billNumber}</h3>
            <p className="text-2xs text-text-custom/50">
              {new Date(bill.createdAt).toLocaleString()}
            </p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleDownload}
              disabled={printing}
              className="px-3 py-1.5 text-xs font-semibold bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-60 transition-all"
            >
              {printing ? "Preparing…" : "Print / Download"}
            </button>
            {invoiceId && bill.customerEmail && (
              <button
                type="button"
                onClick={handleSendEmail}
                disabled={sendingEmail || emailSubmitted}
                title={bill.customerEmail}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-primary text-white hover:bg-primary/90 disabled:opacity-60"
              >
                {sendingEmail
                  ? "Sending…"
                  : emailSubmitted
                    ? "Email submitted"
                    : "Send Invoice Email"}
              </button>
            )}
            {emailError && (
              <p role="alert" className="basis-full text-xs text-red-600">
                {emailError}
              </p>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-xs font-semibold border border-border-custom rounded-lg hover:bg-bg-secondary transition-all"
            >
              Close
            </button>
          </div>
        </div>

        {/* Receipt Body */}
        <div className="p-6 overflow-y-auto flex-1 font-mono text-xs space-y-3">
          <div className="text-center space-y-1">
            <div className="flex items-center justify-center mx-auto">
              <img
                src={logoUrl}
                alt="LUUNA"
                className="max-h-11 w-auto max-w-[140px] object-contain"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.onerror = null;
                  target.src = "/images/luuna-billing-logo.png";
                }}
              />
            </div>
            <p className="text-text-custom/50 text-2xs">Tax Invoice</p>
          </div>
          <div className="border-t border-dashed border-border-custom pt-3 space-y-1">
            <div className="flex justify-between">
              <span className="text-text-custom/60">Bill No:</span>
              <span className="font-bold">{bill.billNumber}</span>
            </div>
            {bill.customerName && (
              <div className="flex justify-between">
                <span className="text-text-custom/60">Customer:</span>
                <span>{bill.customerName}</span>
              </div>
            )}
            {bill.customerMobile && (
              <div className="flex justify-between">
                <span className="text-text-custom/60">Mobile:</span>
                <span>{bill.customerMobile}</span>
              </div>
            )}
          </div>
          <div className="border-t border-dashed border-border-custom pt-3">
            <table className="w-full text-2xs tabular-nums">
              <thead>
                <tr className="border-b border-border-custom/40">
                  <th className="text-left pb-1.5 pr-2">Item</th>
                  <th className="text-center pb-1.5 px-2 whitespace-nowrap">
                    Qty
                  </th>
                  <th className="text-right pb-1.5 px-2 whitespace-nowrap">
                    Price
                  </th>
                  <th className="text-right pb-1.5 pl-2 whitespace-nowrap">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody>
                {bill.billItems.map((it, i) => (
                  <tr key={i} className="border-b border-border-custom/20">
                    <td className="py-1.5 pr-2 leading-tight align-top">
                      <span className="font-semibold">{it.productName}</span>
                    </td>
                    <td className="py-1.5 px-2 text-center align-top whitespace-nowrap">
                      {it.quantity}
                    </td>
                    <td className="py-1.5 px-2 text-right align-top whitespace-nowrap">
                      {fmt(it.unitPrice)}
                    </td>
                    <td className="py-1.5 pl-2 text-right align-top font-bold whitespace-nowrap">
                      {fmt(it.total ?? Number(it.unitPrice) * it.quantity)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-dashed border-border-custom pt-3 space-y-1">
            <div className="flex justify-between">
              <span className="text-text-custom/60">Subtotal</span>
              <span>{fmt(bill.subtotal)}</span>
            </div>
            {Number(bill.discount) > 0 && (
              <div className="flex justify-between text-emerald-600">
                <span>
                  Discount{" "}
                  {bill.discountRate && Number(bill.discountRate) > 0
                    ? `(${Number(bill.discountRate)}%)`
                    : ""}
                </span>
                <span>-{fmt(bill.discount)}</span>
              </div>
            )}
            {Number(bill.tax) > 0 && (
              <div className="flex justify-between text-text-custom/60">
                <span>
                  Tax{" "}
                  {bill.taxRate && Number(bill.taxRate) > 0
                    ? `(${Number(bill.taxRate)}%)`
                    : ""}
                </span>
                <span>{fmt(bill.tax)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-sm border-t border-border-custom pt-2">
              <span>TOTAL</span>
              <span>{fmt(bill.totalAmount)}</span>
            </div>
          </div>
          <div className="border-t border-dashed border-border-custom pt-3 text-center text-text-custom/50 space-y-1">
            <p>
              Payment:{" "}
              <span className="font-bold text-text-custom">
                {bill.paymentMethod}
              </span>
            </p>
            <p>Thank you for shopping with us!</p>
          </div>
        </div>
      </div>
    </div>
  );
}
