import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { initialShopSettings } from '../data/seedData';
import { apiClient } from '../services/apiClient';
import { storageService } from '../services/storageService';

const AppContext = createContext(null);
const AUTH_KEY = 'dripcare_auth_v1';

function loadAuth() {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return {
    isAuthenticated: false,
    rememberMe: true,
    adminUser: {
      name: 'Rajesh Kulkarni',
      role: 'Store Administrator',
      email: 'admin@dripcare.in',
      mobile: '9822045120',
    },
  };
}

function getEmptyDataState() {
  return {
    passwordIsSet: false,
    settings: initialShopSettings,
    farmers: [],
    products: [],
    suppliers: [],
    invoices: [],
    purchases: [],
    stockTransactions: [],
    subsidies: [],
    expenses: [],
    activities: [],
  };
}

export function AppProvider({ children }) {
  const [auth, setAuth] = useState(loadAuth);
  const [data, setData] = useState(getEmptyDataState);
  const [loading, setLoading] = useState(true);
  const [apiConnected, setApiConnected] = useState(true);
  const [toasts, setToasts] = useState([]);

  // Clear legacy client-only storage keys so DB is the single source of truth
  useEffect(() => {
    storageService.clearState();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(AUTH_KEY, JSON.stringify(auth));
    } catch {
      // ignore
    }
  }, [auth]);

  const notify = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshBootstrap = useCallback(async () => {
    try {
      const payload = await apiClient.bootstrap();
      setData({
        passwordIsSet: Boolean(payload.passwordIsSet),
        settings: payload.settings || initialShopSettings,
        farmers: payload.farmers || [],
        products: payload.products || [],
        suppliers: payload.suppliers || [],
        invoices: payload.invoices || [],
        purchases: payload.purchases || [],
        stockTransactions: payload.stockTransactions || [],
        subsidies: payload.subsidies || [],
        expenses: payload.expenses || [],
        activities: payload.activities || [],
      });
      setApiConnected(true);
    } catch {
      setApiConnected(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshBootstrap();
  }, [refreshBootstrap]);

  // Auth Actions
  const checkEmail = async (identifier) => {
    try {
      const res = await apiClient.checkEmail({ identifier });
      setData((prev) => ({ ...prev, passwordIsSet: Boolean(res.passwordIsSet) }));
      return { ok: true, ...res };
    } catch (err) {
      const msg = err?.message || 'Account not found.';
      notify(msg, 'error');
      return { ok: false, error: msg };
    }
  };

  const sendOtp = async (email, purpose = 'login') => {
    try {
      const res = await apiClient.sendOtp({ email, purpose });
      notify(res.message || `OTP sent to ${email}`);
      return { ok: true, ...res };
    } catch (err) {
      const msg = err?.message || 'Failed to send OTP.';
      notify(msg, 'error');
      return { ok: false, error: msg };
    }
  };

  const verifyOtp = async (email, otp, remember = true, autoEnter = false) => {
    try {
      const res = await apiClient.verifyOtp({ email, otp });
      setData((prev) => ({ ...prev, passwordIsSet: Boolean(res.passwordIsSet) }));
      setAuth((prev) => ({
        ...prev,
        isAuthenticated: autoEnter,
        rememberMe: remember,
        adminUser: res.adminUser || prev.adminUser,
      }));
      if (autoEnter) {
        await refreshBootstrap();
      }
      notify('OTP verified successfully!');
      return { ok: true, ...res };
    } catch (err) {
      const msg = err?.message || 'Invalid or expired OTP.';
      notify(msg, 'error');
      return { ok: false, error: msg };
    }
  };

  const setInitialPassword = async (newPassword, remember = true) => {
    try {
      await apiClient.setPassword({ newPassword });
      setData((prev) => ({ ...prev, passwordIsSet: true }));
      setAuth((prev) => ({
        ...prev,
        isAuthenticated: true,
        rememberMe: remember,
      }));
      await refreshBootstrap();
      notify('Password saved! Next time you can sign in directly with email and password.');
      return { ok: true };
    } catch (err) {
      const msg = err?.message || 'Failed to save password.';
      notify(msg, 'error');
      return { ok: false, error: msg };
    }
  };

  const completeOnboardingWithoutPassword = async (remember = true) => {
    setAuth((prev) => ({
      ...prev,
      isAuthenticated: true,
      rememberMe: remember,
    }));
    await refreshBootstrap();
  };

  const resetPasswordWithOtp = async (email, otp, newPassword) => {
    try {
      await apiClient.resetPassword({ email, otp, newPassword });
      setData((prev) => ({ ...prev, passwordIsSet: true }));
      notify('Password updated successfully! Sign in with your new password.');
      return { ok: true };
    } catch (err) {
      const msg = err?.message || 'Failed to reset password.';
      notify(msg, 'error');
      return { ok: false, error: msg };
    }
  };

  const login = async (identifier, password, remember = true) => {
    try {
      const res = await apiClient.login({ identifier, password });
      setData((prev) => ({ ...prev, passwordIsSet: true }));
      setAuth((prev) => ({
        ...prev,
        isAuthenticated: true,
        rememberMe: remember,
        adminUser: res.adminUser || prev.adminUser,
      }));
      await refreshBootstrap();
      notify('Welcome back to DripCare Admin Portal!');
      return { ok: true };
    } catch (err) {
      const msg = err?.message || 'Invalid email/mobile or password.';
      notify(msg, 'error');
      return { ok: false, error: msg };
    }
  };

  const changePassword = async (currentPassword, newPassword) => {
    try {
      await apiClient.changePassword({ currentPassword, newPassword });
      setData((prev) => ({ ...prev, passwordIsSet: true }));
      notify('Admin password updated successfully. Use your new password next login.');
      return { ok: true };
    } catch (err) {
      const msg = err?.message || 'Failed to update password.';
      notify(msg, 'error');
      return { ok: false, error: msg };
    }
  };

  const logout = () => {
    setAuth((prev) => ({ ...prev, isAuthenticated: false }));
    notify('Signed out safely.', 'info');
  };

  const handleApiError = (err) => {
    notify(err?.message || 'Unable to reach Django API server.', 'error');
  };

  // Farmers
  const addFarmer = async (farmer) => {
    try {
      const created = await apiClient.createFarmer(farmer);
      await refreshBootstrap();
      notify(`Farmer ${created.fullName} saved to database.`);
      return created;
    } catch (err) {
      handleApiError(err);
    }
  };

  const updateFarmer = async (id, updates) => {
    try {
      await apiClient.updateFarmer(id, updates);
      await refreshBootstrap();
      notify('Farmer record updated.');
    } catch (err) {
      handleApiError(err);
    }
  };

  const deleteFarmer = async (id) => {
    try {
      await apiClient.deleteFarmer(id);
      await refreshBootstrap();
      notify('Farmer deleted from database.', 'info');
    } catch (err) {
      handleApiError(err);
    }
  };

  // Products
  const addProduct = async (product) => {
    try {
      const created = await apiClient.createProduct(product);
      await refreshBootstrap();
      notify(`Product "${created.name}" added.`);
      return created;
    } catch (err) {
      handleApiError(err);
    }
  };

  const updateProduct = async (id, updates) => {
    try {
      await apiClient.updateProduct(id, updates);
      await refreshBootstrap();
      notify('Product details updated.');
    } catch (err) {
      handleApiError(err);
    }
  };

  const deleteProduct = async (id) => {
    try {
      await apiClient.deleteProduct(id);
      await refreshBootstrap();
      notify('Product removed from catalog.', 'info');
    } catch (err) {
      handleApiError(err);
    }
  };

  // Stock Adjustments
  const recordStockMovement = async (payload) => {
    try {
      await apiClient.adjustStock(payload);
      await refreshBootstrap();
      notify(`Stock ${String(payload.type || 'movement').toLowerCase()} recorded.`);
    } catch (err) {
      handleApiError(err);
    }
  };

  // Invoices & Billing
  const createInvoice = async (invoiceData) => {
    try {
      const created = await apiClient.createInvoice(invoiceData);
      await refreshBootstrap();
      notify(`Invoice ${created.id} saved and stock updated.`);
      return created;
    } catch (err) {
      handleApiError(err);
    }
  };

  const recordInvoicePayment = async (invoiceId, paymentData) => {
    try {
      await apiClient.payInvoice(invoiceId, paymentData);
      await refreshBootstrap();
      notify('Invoice payment recorded.');
    } catch (err) {
      handleApiError(err);
    }
  };

  // Suppliers
  const addSupplier = async (supplier) => {
    try {
      const created = await apiClient.createSupplier(supplier);
      await refreshBootstrap();
      notify(`Supplier ${created.companyName} added.`);
      return created;
    } catch (err) {
      handleApiError(err);
    }
  };

  const updateSupplier = async (id, updates) => {
    try {
      await apiClient.updateSupplier(id, updates);
      await refreshBootstrap();
      notify('Supplier updated.');
    } catch (err) {
      handleApiError(err);
    }
  };

  const deleteSupplier = async (id) => {
    try {
      await apiClient.deleteSupplier(id);
      await refreshBootstrap();
      notify('Supplier deleted.', 'info');
    } catch (err) {
      handleApiError(err);
    }
  };

  const recordSupplierPayment = async (supplierId, paymentData) => {
    try {
      await apiClient.paySupplier(supplierId, paymentData);
      await refreshBootstrap();
      notify('Supplier payment recorded.');
    } catch (err) {
      handleApiError(err);
    }
  };

  // Purchases
  const createPurchase = async (purchaseData) => {
    try {
      const created = await apiClient.createPurchase(purchaseData);
      await refreshBootstrap();
      notify(
        `Purchase ${created.id} saved${created.status === 'Completed' ? ' & stock replenished' : ''}.`
      );
      return created;
    } catch (err) {
      handleApiError(err);
    }
  };

  const completePurchaseOrder = async (poId) => {
    try {
      await apiClient.completePurchase(poId);
      await refreshBootstrap();
      notify(`Purchase ${poId} marked Completed and stock added.`);
    } catch (err) {
      handleApiError(err);
    }
  };

  // Subsidies
  const addSubsidy = async (subData) => {
    try {
      const created = await apiClient.createSubsidy(subData);
      await refreshBootstrap();
      notify('Subsidy tracking record created.');
      return created;
    } catch (err) {
      handleApiError(err);
    }
  };

  const updateSubsidy = async (id, updates) => {
    try {
      await apiClient.updateSubsidy(id, updates);
      await refreshBootstrap();
      notify('Subsidy record updated.');
    } catch (err) {
      handleApiError(err);
    }
  };

  const updateSubsidyStatus = async (id, newStatus, remark = '') => {
    try {
      await apiClient.updateSubsidyStatus(id, { status: newStatus, remark });
      await refreshBootstrap();
      notify(`Status updated to ${newStatus}.`);
    } catch (err) {
      handleApiError(err);
    }
  };

  const addSubsidyNote = async (id, text) => {
    try {
      await apiClient.addSubsidyNote(id, { text, author: auth.adminUser.name });
      await refreshBootstrap();
      notify('Follow-up note added.');
    } catch (err) {
      handleApiError(err);
    }
  };

  const addSubsidyDocument = async (id, doc) => {
    try {
      await apiClient.addSubsidyDocument(id, doc);
      await refreshBootstrap();
      notify(`Document "${doc.name}" attached.`);
    } catch (err) {
      handleApiError(err);
    }
  };

  const removeSubsidyDocument = async (id, docId) => {
    try {
      await apiClient.deleteSubsidyDocument(id, docId);
      await refreshBootstrap();
      notify('Document removed.', 'info');
    } catch (err) {
      handleApiError(err);
    }
  };

  // Expenses
  const addExpense = async (exp) => {
    try {
      const created = await apiClient.createExpense(exp);
      await refreshBootstrap();
      notify('Expense entry saved.');
      return created;
    } catch (err) {
      handleApiError(err);
    }
  };

  const updateExpense = async (id, updates) => {
    try {
      await apiClient.updateExpense(id, updates);
      await refreshBootstrap();
      notify('Expense updated.');
    } catch (err) {
      handleApiError(err);
    }
  };

  const deleteExpense = async (id) => {
    try {
      await apiClient.deleteExpense(id);
      await refreshBootstrap();
      notify('Expense deleted.', 'info');
    } catch (err) {
      handleApiError(err);
    }
  };

  // Settings & Clear All Data
  const updateSettings = async (updates) => {
    try {
      const saved = await apiClient.updateSettings(updates);
      setData((prev) => ({ ...prev, settings: saved }));
      setAuth((prev) => ({
        ...prev,
        adminUser: {
          ...prev.adminUser,
          name: updates.ownerName || prev.adminUser.name,
          email: updates.email || prev.adminUser.email,
          mobile: updates.mobile || prev.adminUser.mobile,
        },
      }));
      notify('Settings saved to database.');
    } catch (err) {
      handleApiError(err);
    }
  };

  const computeMonthlyAnalytics = (invoices, purchases) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const map = months.map((month) => ({ month, revenue: 0, purchases: 0, orders: 0 }));

    invoices.forEach((inv) => {
      const idx = new Date(inv.date).getMonth();
      if (!Number.isNaN(idx) && map[idx]) {
        map[idx].revenue += Number(inv.grandTotal || 0);
        map[idx].orders += 1;
      }
    });

    purchases.forEach((po) => {
      const idx = new Date(po.date).getMonth();
      if (!Number.isNaN(idx) && map[idx]) {
        map[idx].purchases += Number(po.grandTotal || 0);
      }
    });

    return map;
  };

  const monthlyAnalytics = computeMonthlyAnalytics(data.invoices, data.purchases);

  return (
    <AppContext.Provider
      value={{
        ...auth,
        ...data,
        loading,
        apiConnected,
        monthlyAnalytics,
        toasts,
        notify,
        dismissToast,
        refreshBootstrap,
        checkEmail,
        sendOtp,
        verifyOtp,
        setInitialPassword,
        completeOnboardingWithoutPassword,
        resetPasswordWithOtp,
        login,
        changePassword,
        logout,
        addFarmer,
        updateFarmer,
        deleteFarmer,
        addProduct,
        updateProduct,
        deleteProduct,
        recordStockMovement,
        createInvoice,
        recordInvoicePayment,
        addSupplier,
        updateSupplier,
        deleteSupplier,
        recordSupplierPayment,
        createPurchase,
        completePurchaseOrder,
        addSubsidy,
        updateSubsidy,
        updateSubsidyStatus,
        addSubsidyNote,
        addSubsidyDocument,
        removeSubsidyDocument,
        addExpense,
        updateExpense,
        deleteExpense,
        updateSettings,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
