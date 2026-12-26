import { apiClient } from "./api-client";

export async function allAdminProducts() {
  const products: any[] = [];
  let page = 1;
  while (true) {
    const res = await apiClient<{
      data: { data: any[]; meta: { hasNextPage: boolean } };
    }>(`/products?page=${page++}&limit=50`);
    products.push(...res.data.data);
    if (!res.data.meta.hasNextPage) break;
  }
  return products;
}
