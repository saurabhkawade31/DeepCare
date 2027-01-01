import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import AdminLayout from '../components/layout/AdminLayout';
import LoginPage from '../pages/Login/LoginPage';
import DashboardPage from '../pages/Dashboard/DashboardPage';
import FarmersPage from '../pages/Farmers/FarmersPage';
import FarmerDetailPage from '../pages/Farmers/FarmerDetailPage';
import ProductsPage from '../pages/Products/ProductsPage';
import InventoryPage from '../pages/Inventory/InventoryPage';
import SubsidyPage from '../pages/Subsidy/SubsidyPage';
import SubsidyDetailPage from '../pages/Subsidy/SubsidyDetailPage';
import BillingPage from '../pages/Billing/BillingPage';
import CreateInvoicePage from '../pages/Billing/CreateInvoicePage';
import SuppliersPage from '../pages/Suppliers/SuppliersPage';
import SupplierDetailPage from '../pages/Suppliers/SupplierDetailPage';
import PurchasesPage from '../pages/Purchases/PurchasesPage';
import CreatePurchasePage from '../pages/Purchases/CreatePurchasePage';
import ExpensesPage from '../pages/Expenses/ExpensesPage';
import ReportsPage from '../pages/Reports/ReportsPage';
import SettingsPage from '../pages/Settings/SettingsPage';

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useApp();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default function AppRoutes() {
  const { isAuthenticated } = useApp();

  return (
    <Routes>
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />}
      />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="farmers" element={<FarmersPage />} />
        <Route path="farmers/:id" element={<FarmerDetailPage />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="inventory" element={<InventoryPage />} />
        <Route path="subsidy" element={<SubsidyPage />} />
        <Route path="subsidy/:id" element={<SubsidyDetailPage />} />
        <Route path="billing" element={<BillingPage />} />
        <Route path="billing/new" element={<CreateInvoicePage />} />
        <Route path="suppliers" element={<SuppliersPage />} />
        <Route path="suppliers/:id" element={<SupplierDetailPage />} />
        <Route path="purchases" element={<PurchasesPage />} />
        <Route path="purchases/new" element={<CreatePurchasePage />} />
        <Route path="expenses" element={<ExpensesPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      <Route path="*" element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />} />
    </Routes>
  );
}
