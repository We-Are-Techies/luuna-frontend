"use client";
import React, { useState } from "react";

import { getS3AssetUrl } from "@/config";
import { type Bill, billingService } from "@/services/billing";

export const DEFAULT_BILLING_LOGO_URL = getS3AssetUrl(
  "/assets/Luuna%20Logo-02.png",
);

interface Props {
  bill: Bill;
  invoiceId?: string;
  onClose: () => void;
  logoUrl?: string;
}

function fmt(n: number | string) {
  return `₹${Number(n).toFixed(2)}`;
}

export function BillPrintView({
  bill,
  invoiceId,
  onClose,
  logoUrl = DEFAULT_BILLING_LOGO_URL,
}: Props) {
  const handlePrint = () => window.print();
  const [sendingEmail, setSendingEmail] = useState(false);
  const [emailSubmitted, setEmailSubmitted] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);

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
    const w = window.open("", "_blank")!;
    w.document.write(`
      <html><head><title>${bill.billNumber}</title>
      <base href="${typeof window !== "undefined" ? window.location.origin : ""}">
      <style>
        body { font-family: monospace; font-size: 12px; max-width: 320px; margin: 0 auto; padding: 16px; }
        .logo-wrap { width: 150px; height: 50px; margin: 0 auto 6px auto; overflow: hidden; display: flex; align-items: center; justify-content: center; }
        .logo-wrap img { width: 150px; height: 150px; object-fit: contain; display: block; }
        .center { text-align: center; }
        .divider { border-top: 1px dashed #000; margin: 8px 0; }
        table { width: 100%; border-collapse: collapse; }
        th, td { font-size: 11px; padding: 4px; vertical-align: top; }
        .center { text-align: center; }
        .right { text-align: right; }
        .nowrap { white-space: nowrap; }
        .bold { font-weight: bold; }
        .total-row td { font-size: 14px; font-weight: bold; }
        @media print { button { display: none; } }
      </style></head><body>
      <div class="logo-wrap">
        <img id="bill-logo" src="${logoUrl}" alt="LUUNA" onerror="this.onerror=null;this.src='/images/luuna.png';" />
      </div>
      <p class="center">Tax Invoice</p>
      <div class="divider"></div>
      <p>Bill No: <b>${bill.billNumber}</b></p>
      <p>Date: ${new Date(bill.createdAt).toLocaleString()}</p>
      ${bill.customerName ? `<p>Customer: ${bill.customerName}</p>` : ""}
      ${bill.customerMobile ? `<p>Mobile: ${bill.customerMobile}</p>` : ""}
      <div class="divider"></div>
      <table>
        <tr><th>Item</th><th class="center nowrap">Qty</th><th class="right nowrap">Price</th><th class="right nowrap">Total</th></tr>
        ${bill.billItems
          .map(
            (it) => `<tr>
          <td>${it.productName}<br/><small>${it.sku || ""}</small></td>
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
      <p class="center">Payment: ${bill.paymentMethod}</p>
      <p class="center">Thank you for shopping!</p>
      <script>
        var printed = false;
        function triggerPrint() {
          if (printed) return;
          printed = true;
          window.focus();
          window.print();
        }
        window.addEventListener('load', function() {
          var img = document.getElementById('bill-logo');
          if (img && !img.complete) {
            img.onload = function() { setTimeout(triggerPrint, 100); };
            img.onerror = function() { setTimeout(triggerPrint, 100); };
          } else {
            setTimeout(triggerPrint, 100);
          }
        });
        setTimeout(triggerPrint, 1000);
      </script>
      </body></html>`);
    w.document.close();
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
              onClick={handleDownload}
              className="px-3 py-1.5 text-xs font-semibold bg-primary text-white rounded-lg hover:bg-primary/90 transition-all"
            >
              Print / Download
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
            <div className="flex items-center justify-center h-12 w-36 mx-auto overflow-hidden">
              <img
                src={logoUrl}
                alt="LUUNA"
                className="w-36 h-36 object-contain shrink-0"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "/images/luuna.png";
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
            {bill.billedBy && (
              <div className="flex justify-between">
                <span className="text-text-custom/60">Cashier:</span>
                <span>{bill.billedBy}</span>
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
                      {it.sku && (
                        <>
                          <br />
                          <span className="text-text-custom/40">{it.sku}</span>
                        </>
                      )}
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
            <div className="flex justify-between text-text-custom/60">
              <span>Subtotal</span>
              <span>{fmt(bill.subtotal)}</span>
            </div>
            {Number(bill.discount) > 0 && (
              <div className="flex justify-between text-emerald-600">
                <span>
                  Discount
                  {bill.discountRate != null && Number(bill.discountRate) > 0
                    ? ` (${Number(bill.discountRate)}%)`
                    : ""}
                </span>
                <span>-{fmt(bill.discount)}</span>
              </div>
            )}
            {Number(bill.tax) > 0 && (
              <div className="flex justify-between text-text-custom/60">
                <span>
                  Tax
                  {bill.taxRate != null && Number(bill.taxRate) > 0
                    ? ` (${Number(bill.taxRate)}%)`
                    : ""}
                </span>
                <span>{fmt(bill.tax)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-sm border-t border-dashed border-border-custom pt-2 mt-2">
              <span>TOTAL</span>
              <span>{fmt(bill.totalAmount)}</span>
            </div>
          </div>
          <div className="border-t border-dashed border-border-custom pt-3 text-center space-y-1">
            <p className="text-text-custom/60">
              Payment:{" "}
              <span className="font-bold text-text-custom">
                {bill.paymentMethod}
              </span>
            </p>
            <p className="text-text-custom/40 text-2xs">
              Thank you for shopping with us!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
