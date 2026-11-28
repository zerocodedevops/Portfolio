import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import EcommerceLayout from "./layout/EcommerceLayout";
import CatalogPage from "./pages/CatalogPage";
import ProductDetailPage from "./pages/ProductDetailPage";

const CheckoutPage = lazy(() => import("./pages/CheckoutPage"));

export const EcommerceRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<EcommerceLayout />}>
        <Route index element={<CatalogPage />} />
        <Route path="producto/:id" element={<ProductDetailPage />} />
        <Route
          path="checkout"
          element={(
            <Suspense fallback={<div role="status">Cargando pago simulado...</div>}>
              <CheckoutPage />
            </Suspense>
          )}
        />
      </Route>
    </Routes>
  );
};

export default EcommerceRoutes;
