"use client";

import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { AlertCircle, Download } from "lucide-react";

import {
  Breadcrumb,
  Button,
  Card,
  type Column,
  DataTable,
  Filters,
  Input,
  Modal,
  Search,
  Select,
  StatusBadge,
} from "@/components/admin";
import { useToast } from "@/providers/toast-provider";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { setProducts } from "@/redux/slices/admin-slice";
import { allAdminProducts } from "@/services/admin-products";
import { apiClient } from "@/services/api-client";
import { type InventoryItem, type Product } from "@/types/admin";

interface AdjustmentFormValues {
  quantity: number;
  adjustmentType: "add" | "remove";
  reason: string;
}

export default function InventoryPage() {
  const [revision, refresh] = useState(0);
  const [requestId, setRequestId] = useState("");
  const dispatch = useAppDispatch();
  const {
    success: toastSuccess,
    info: toastInfo,
    error: toastError,
  } = useToast();
  const inventory = useAppSelector((state) => state.admin.inventory);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchInventoryProducts() {
      try {
        setLoading(true);
        dispatch(setProducts([]));
        const products = await allAdminProducts();
        {
          const mapped: Product[] = products.map((p) => ({
            inventories: p.inventories,
            id: p.id,
            name: p.name,
            sku: p.sku,
            category:
              p.productCategories?.[0]?.category?.name || "Uncategorized",
            price: Number(p.basePrice),
            salePrice: p.discountPrice ? Number(p.discountPrice) : undefined,
            stock: p.stock,
            reservedStock: p.reservedStock,
            availableStock: p.availableStock,
            status: p.status ? "active" : "draft",
            image:
              p.images?.[0]?.imageUrl ||
              "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=300&q=80",
            description: p.description || "",
          }));
          dispatch(setProducts(mapped));
        }
      } catch (err) {
        console.error("Error fetching inventory products:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchInventoryProducts();
  }, [dispatch, revision]);

  // Search & Filters State
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [warehouseFilter, setWarehouseFilter] = useState("all");

  // Adjustment Modal State
  const [adjustmentModalOpen, setAdjustmentModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);

  // React Hook Form
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AdjustmentFormValues>({
    defaultValues: {
      adjustmentType: "add",
      reason: "",
    },
  });

  const handleAdjustClick = (item: InventoryItem) => {
    setRequestId(crypto.randomUUID());
    setSelectedItem(item);
    reset({
      adjustmentType: "add",
      quantity: 5,
      reason: "",
    });
    setAdjustmentModalOpen(true);
  };

  const handleExportCSV = () => {
    toastInfo(
      "Exporting warehouse stock levels as CSV. The download will start shortly.",
    );

    if (!inventory || inventory.length === 0) {
      toastError("No inventory data available to export.");
      return;
    }

    const headers = [
      "SKU Code",
      "Product Details",
      "Warehouse",
      "Current Stock",
      "Reserved Units",
      "Available to Sell",
      "Status",
    ];

    const rows = inventory.map((item) => [
      `"${item.sku.replace(/"/g, '""')}"`,
      `"${item.productName.replace(/"/g, '""')}"`,
      `"${item.warehouse.replace(/"/g, '""')}"`,
      item.stock,
      item.reserved,
      item.available,
      `"${item.status.replace(/"/g, '""')}"`,
    ]);

    const csvString = [
      headers.join(","),
      ...rows.map((row) => row.join(",")),
    ].join("\n");
    const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `inventory_stock_sheet_${new Date().toISOString().split("T")[0]}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportMonthlyStock = async () => {
    toastInfo("Generating monthly stock report...");
    try {
      // The API returns the raw array directly, or wrapped in { data: ... } depending on Nest interceptors,
      // but usually NestJS returns raw arrays if no interceptor wraps it. Let's handle both.
      const rawRes = await apiClient("/products/monthly-stock");
      const res: any[] = Array.isArray(rawRes) ? rawRes : (rawRes as any)?.data;

      if (!res || !Array.isArray(res)) {
        toastError("No monthly stock data available to export.");
        return;
      }

      const headers = [
        "Product Name",
        "Product Code (SKU)",
        "Barcode",
        "From (UTC)",
        "Until (UTC, exclusive)",
        "Purchases (30 days, recorded history only)",
        "Purchase returns (30 days, recorded history only)",
        "Balance Stock",
      ];

      const rows = res.map((item) => [
        `"${String(item.name).replace(/"/g, '""')}"`,
        `"${String(item.sku).replace(/"/g, '""')}"`,
        `"${String(item.barcode).replace(/"/g, '""')}"`,
        item.start,
        item.end,
        item.purchases,
        item.returns,
        item.balanceStock,
      ]);

      const csvString = [
        headers.join(","),
        ...rows.map((row) => row.join(",")),
      ].join("\n");
      const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute(
        "download",
        `monthly_stock_report_${new Date().toISOString().split("T")[0]}.csv`,
      );
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toastSuccess("Monthly stock report generated successfully.");
    } catch (err: any) {
      console.error(err);
      toastError(err.message || "Failed to export monthly stock report.");
    }
  };

  const onSubmitAdjustment = async (data: AdjustmentFormValues) => {
    if (!selectedItem) return;

    try {
      const res = await apiClient<any>(
        `/products/${selectedItem.productId}/inventory`,
        {
          method: "PUT",
          body: JSON.stringify({
            requestId,
            inventoryId: selectedItem.id,
            type:
              data.adjustmentType === "add" ? "PURCHASE" : "PURCHASE_RETURN",
            quantity: data.quantity,
            reason: data.reason,
          }),
        },
      );
      refresh((v) => v + 1);

      setAdjustmentModalOpen(false);
      toastSuccess(
        res.message ||
          `Stock levels adjusted successfully for ${selectedItem.productName}.`,
      );
    } catch (err: any) {
      console.error(err);
      toastError(err.message || "Failed to adjust stock levels.");
    }
  };

  // Filter
  const filteredInventory = inventory.filter((item) => {
    const matchSearch =
      item.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === "all" || item.status === statusFilter;
    const matchWarehouse =
      warehouseFilter === "all" || item.warehouse === warehouseFilter;
    return matchSearch && matchStatus && matchWarehouse;
  });

  // Low stock warning items
  const lowStockItemsList = inventory.filter(
    (item) => item.status === "low_stock" || item.status === "out_of_stock",
  );

  const columns: Column<InventoryItem>[] = [
    {
      key: "sku",
      label: "SKU Code",
      render: (val) => <span className="font-bold font-mono">{val}</span>,
    },
    {
      key: "productName",
      label: "Product details",
      render: (val) => (
        <span className="font-bold text-text-custom">{val}</span>
      ),
    },
    {
      key: "stock",
      label: "Current Stock",
      render: (val) => (
        <span className="font-semibold text-text-custom">{val} units</span>
      ),
    },
    {
      key: "reserved",
      label: "Reserved units",
      render: (val) => (
        <span className="text-text-custom/50">{val} locked</span>
      ),
    },
    {
      key: "available",
      label: "Available to Sell",
      render: (val) => (
        <span className="font-bold text-primary">{val} units</span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (val) => <StatusBadge status={val} />,
    },
    {
      key: "actions",
      label: "Actions",
      render: (_, item) => (
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleAdjustClick(item)}
          className="text-2xs font-semibold hover:bg-primary/5 text-primary border-primary/20 shrink-0"
        >
          Adjust Stock
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Breadcrumb
            items={[{ label: "Inventory", href: "/admin/inventory" }]}
          />
          <h1 className="text-2xl font-bold text-text-custom mt-1">
            Inventory Management
          </h1>
        </div>
        <div className="flex gap-2 shrink-0 self-start sm:self-auto">
          <Button
            disabled={loading}
            onClick={handleExportCSV}
            variant="outline"
            className="flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            Export Stock Sheet
          </Button>
          <Button
            onClick={handleExportMonthlyStock}
            variant="outline"
            className="flex items-center gap-1.5 bg-primary/5 border-primary/20 hover:bg-primary/10 text-primary"
          >
            <Download className="w-4 h-4" />
            Export Monthly Stock
          </Button>
        </div>
      </div>

      {/* Low stock warning banner grid */}
      {lowStockItemsList.length > 0 && (
        <Card className="border-l-4 border-l-red-500 bg-red-50/10">
          <div className="flex gap-3 items-start text-xs">
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-red-700">
                Inventory Alert Warning
              </h4>
              <p className="text-text-custom/75 mt-0.5">
                The following SKU listings are either low or out of stock:{" "}
                {lowStockItemsList.map((item, idx) => (
                  <span key={item.id} className="font-bold text-red-800">
                    {item.productName} ({item.available} available)
                    {idx < lowStockItemsList.length - 1 ? ", " : ""}
                  </span>
                ))}
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Main Stock Table */}
      <Card>
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="w-full md:w-80">
              <Search
                placeholder="Search inventory by title or SKU..."
                onSearchChange={setSearchTerm}
              />
            </div>
            <div className="flex gap-2 w-full md:w-auto">
              <Filters
                onClearFilters={() => {
                  setStatusFilter("all");
                  setWarehouseFilter("all");
                  setSearchTerm("");
                }}
              >
                <Select
                  label="Warehouse"
                  value={warehouseFilter}
                  onChange={(e) => setWarehouseFilter(e.target.value)}
                  options={[
                    { value: "all", label: "All Warehouses" },
                    ...Array.from(
                      new Set(inventory.map((i) => i.warehouse)),
                    ).map((value) => ({ value, label: value })),
                  ]}
                />
                <Select
                  label="Alert Threshold"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  options={[
                    { value: "all", label: "All Statuses" },
                    { value: "in_stock", label: "In Stock" },
                    { value: "low_stock", label: "Low Stock" },
                    { value: "out_of_stock", label: "Out of Stock" },
                  ]}
                />
              </Filters>
            </div>
          </div>

          <DataTable
            columns={columns}
            data={filteredInventory}
            isLoading={loading}
          />
        </div>
      </Card>

      {/* Stock Adjustment Modal */}
      <Modal
        isOpen={adjustmentModalOpen}
        onClose={() => setAdjustmentModalOpen(false)}
        title={`Adjust Stock: ${selectedItem?.productName || ""}`}
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setAdjustmentModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              disabled={isSubmitting}
              onClick={handleSubmit(onSubmitAdjustment)}
            >
              Apply Adjustment
            </Button>
          </>
        }
      >
        <form className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-bg-secondary p-3 rounded-lg border border-border-custom text-xs">
              <p className="text-text-custom/50 font-bold uppercase tracking-wider text-3xs">
                Current Stock
              </p>
              <p className="text-lg font-bold text-text-custom mt-0.5">
                {selectedItem?.stock} units
              </p>
            </div>
            <div className="bg-bg-secondary p-3 rounded-lg border border-border-custom text-xs">
              <p className="text-text-custom/50 font-bold uppercase tracking-wider text-3xs">
                Reserved Stock
              </p>
              <p className="text-lg font-bold text-text-custom mt-0.5">
                {selectedItem?.reserved} units
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Adjustment Action"
              {...register("adjustmentType")}
              options={[
                { value: "add", label: "Purchase" },
                { value: "remove", label: "Purchase Return" },
              ]}
            />
            <Input
              label="Quantity"
              type="number"
              {...register("quantity", {
                valueAsNumber: true,
                min: 1,
                validate: (v) =>
                  (Number.isInteger(v) && v > 0) || "Enter a positive integer",
                required: "Quantity is required",
              })}
              error={errors.quantity?.message}
            />
          </div>

          <Input
            label="Adjustment Reason Description"
            {...register("reason")}
            error={errors.reason?.message}
            placeholder="e.g. Restock batch from supplier, Inventory check audit"
          />
        </form>
      </Modal>
    </div>
  );
}
