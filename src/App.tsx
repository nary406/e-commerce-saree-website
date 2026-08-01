import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { CartProvider } from '@/context/CartContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import HomePage from '@/pages/HomePage';
import ShopPage from '@/pages/ShopPage';
import ProductDetailPage from '@/pages/ProductDetailPage';
import AuthPage from '@/pages/AuthPage';
import AccountPage from '@/pages/AccountPage';
import CheckoutPage from '@/pages/CheckoutPage';
import OrderSuccessPage from '@/pages/OrderSuccessPage';
import AdminLayout from '@/components/admin/AdminLayout';
import DashboardPage from '@/pages/admin/DashboardPage';
import AdminProductsPage from '@/pages/admin/AdminProductsPage';
import OrdersPage from '@/pages/admin/OrdersPage';
import CustomersPage from '@/pages/admin/CustomersPage';
import AnalyticsPage from '@/pages/admin/AnalyticsPage';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      {children}
      <Footer />
      <CartDrawer />
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <CartProvider>
        <Routes>
          <Route
            path="/"
            element={<StoreLayout><HomePage /></StoreLayout>}
          />
          <Route
            path="/shop"
            element={<StoreLayout><ShopPage /></StoreLayout>}
          />
          <Route
            path="/product/:id"
            element={<StoreLayout><ProductDetailPage /></StoreLayout>}
          />
          <Route
            path="/auth"
            element={<StoreLayout><AuthPage /></StoreLayout>}
          />
          <Route
            path="/account"
            element={<StoreLayout><AccountPage /></StoreLayout>}
          />
          <Route
            path="/checkout"
            element={<StoreLayout><CheckoutPage /></StoreLayout>}
          />
          <Route
            path="/order-success/:orderNumber"
            element={<StoreLayout><OrderSuccessPage /></StoreLayout>}
          />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="orders" element={<OrdersPage />} />
            <Route path="customers" element={<CustomersPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
          </Route>
        </Routes>
      </CartProvider>
    </BrowserRouter>
  );
}

export default App;
