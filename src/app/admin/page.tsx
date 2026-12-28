"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, Package, ShoppingCart, Users } from "lucide-react";

import { Breadcrumb, Card, StatsCard } from "@/components/admin";
import { AdminLoading } from "@/components/admin/LoadingSkeleton";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { setProducts } from "@/redux/slices/admin-slice";
import { allAdminProducts } from "@/services/admin-products";
import { apiClient } from "@/services/api-client";
import { getCustomers } from "@/services/customer";
import { type Product } from "@/types/admin";

export default function DashboardPage() {
  const dispatch = useAppDispatch();
  const { products } = useAppSelector((state) => state.admin);

  const [loading, setLoading] = useState(true);
  const [totalOrders, setTotalOrders] = useState(0);
  const [pendingOrders, setPendingOrders] = useState(0);
  const [totalCustomers, setTotalCustomers] = useState(0);
  const [totalProductsCount, setTotalProductsCount] = useState(0);

  useEffect(() => {
    async function loadDashboardData() {
      try {
        const [productsRes, ordersRes, customersRes] = await Promise.allSettled(
          [
            allAdminProducts(),
            apiClient<{ data: any[] }>("/orders"),
            getCustomers({ page: 1, limit: 1 }),
          ],
        );

        if (productsRes.status === "fulfilled") {
          const mapped: Product[] = productsRes.value.map((p) => ({
            id: p.id,
            name: p.name,
            sku: p.sku,
            category:
              p.productCategories?.[0]?.category?.name || "Uncategorized",
            price: Number(p.basePrice),
            salePrice: p.discountPrice ? Number(p.discountPrice) : undefined,
            stock: p.stock ?? p.availableStock ?? 0,
            availableStock: p.availableStock ?? p.stock ?? 0,
            reservedStock: p.reservedStock,
            inventories: p.inventories,
            status: p.status?.slug || "active",
            image:
              p.images?.[0]?.displayUrl ||
              p.images?.[0]?.imageUrl ||
              "/images/luuna.png",
            description: p.description || "",
          }));
          dispatch(setProducts(mapped));
          setTotalProductsCount(mapped.length);
        }

        if (
          ordersRes.status === "fulfilled" &&
          Array.isArray(ordersRes.value?.data)
        ) {
          const ordersList = ordersRes.value.data;
          setTotalOrders(ordersList.length);
          setPendingOrders(
            ordersList.filter(
              (o: any) => String(o.orderStatus).toUpperCase() === "PENDING",
            ).length,
          );
        }

        if (customersRes.status === "fulfilled" && customersRes.value) {
          setTotalCustomers(customersRes.value.pagination?.total ?? 0);
        }
      } catch (err) {
        console.error("Error loading dashboard data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadDashboardData();
  }, [dispatch]);

  const lowStockProductsList = products.filter(
    (p) => (p.availableStock ?? p.stock) <= 10,
  );
  const lowStockItems = lowStockProductsList.length;
  const lowStockProducts = lowStockProductsList.slice(0, 4);

  if (loading) return <AdminLoading />;

  return (
    <div className="space-y-6">
      {/* Top Welcome Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <Breadcrumb items={[]} />
        </div>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        <StatsCard
          title="Total Orders"
          value={totalOrders}
          icon={<ShoppingCart className="w-4 h-4" />}
        />
        <StatsCard
          title="Customers"
          value={totalCustomers}
          icon={<Users className="w-4 h-4" />}
        />
        <StatsCard
          title="Products"
          value={totalProductsCount || products.length}
          icon={<Package className="w-4 h-4" />}
        />
        <StatsCard
          title="Pending Orders"
          value={pendingOrders}
          icon={<ShoppingCart className="w-4 h-4 text-amber-500" />}
        />
        <StatsCard
          title="Low Stock Alert"
          value={lowStockItems}
          icon={<AlertTriangle className="w-4 h-4 text-red-500" />}
        />
      </div>

      {/* Stock warnings */}
      <div className="w-full">
        {/* Low Stock Warn panel */}
        <Card
          title="Low Stock Items Warning"
          extra={
            <Link
              href="/admin/inventory"
              className="text-xs font-semibold text-primary hover:text-primary-hover transition-colors"
            >
              Adjust Stock
            </Link>
          }
        >
          <div className="space-y-4 mt-2">
            {lowStockProducts.length > 0 ? (
              lowStockProducts.map((prod) => (
                <div
                  key={prod.id}
                  className="flex items-center justify-between border-b border-border-custom/35 last:border-0 pb-3 last:pb-0"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={prod.image}
                      alt={prod.name}
                      className="w-10 h-10 object-cover rounded-lg border border-border-custom shrink-0 bg-bg-secondary"
                    />
                    <div>
                      <p className="text-xs font-bold text-text-custom line-clamp-1">
                        {prod.name}
                      </p>
                      <span className="text-3xs text-text-custom/50 font-bold uppercase tracking-wider font-mono">
                        SKU: {prod.sku}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`text-3xs font-semibold px-2 py-0.5 rounded-full ${
                      (prod.availableStock ?? prod.stock) === 0
                        ? "bg-red-50 text-red-600 border border-red-200"
                        : "bg-amber-50 text-amber-600 border border-amber-200"
                    }`}
                  >
                    {(prod.availableStock ?? prod.stock) === 0
                      ? "Out of stock"
                      : `${prod.availableStock ?? prod.stock} left`}
                  </span>
                </div>
              ))
            ) : (
              <div className="text-center py-6 text-xs text-text-custom/50">
                All items are sufficiently stocked.
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
