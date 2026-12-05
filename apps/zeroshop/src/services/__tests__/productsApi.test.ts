import { configureStore } from "@reduxjs/toolkit";
import { afterEach, describe, expect, it } from "vitest";
import { mockProducts } from "../../data/mockProducts";
import { productsApi } from "../productsApi";

const store = configureStore({
  reducer: { [productsApi.reducerPath]: productsApi.reducer },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(productsApi.middleware),
});

afterEach(() => {
  store.dispatch(productsApi.util.resetApiState());
});

describe("local product service contract", () => {
  it("returns the complete local catalog", async () => {
    const products = await store.dispatch(productsApi.endpoints.getProducts.initiate()).unwrap();
    expect(products).toEqual(mockProducts);
  });

  it("returns a product by id and uses the first demo item for an unknown id", async () => {
    const product = await store.dispatch(productsApi.endpoints.getProductById.initiate("3")).unwrap();
    expect(product).toEqual(mockProducts.find((item) => item.id === 3));

    const fallback = await store.dispatch(productsApi.endpoints.getProductById.initiate("missing")).unwrap();
    expect(fallback).toEqual(mockProducts[0]);
  });

  it("returns unique categories in first-seen order", async () => {
    const categories = await store.dispatch(productsApi.endpoints.getCategories.initiate()).unwrap();
    expect(categories).toEqual([...new Set(mockProducts.map((product) => product.category))]);
  });
});
