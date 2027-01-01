import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Users,
  Package,
  ShoppingBag,
  IndianRupee,
  FileBadge2,
  AlertTriangle,
  Plus,
  ArrowUpRight,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import RevenueCharts from '../../components/dashboard/RevenueCharts';
import SubsidyOverviewWidget from '../../components/dashboard/SubsidyOverviewWidget';
import LowStockWidget from '../../components/dashboard/LowStockWidget';
import RecentActivityWidget from '../../components/dashboard/RecentActivityWidget';
import { formatCompactINR, formatDate, formatINR } from '../../utils/formatters';

export default function DashboardPage() {
  const {
    adminUser,
    farmers,
    products,
    invoices,
    subsidies,
    activities,
    monthlyAnalytics,
  } = useApp();
  const navigate = useNavigate();

  const metrics = useMemo(() => {
    const totalRevenue = invoices.reduce((s, inv) => s + Number(inv.grandTotal || 0), 0);
    const pendingSubsidies = subsidies.filter(
      (s) => !['Approved', 'Subsidy Received', 'Rejected'].includes(s.status)
    ).length;
    const lowStock = products.filter((p) => p.stock <= p.minStock).length;
    return {
      totalFarmers: farmers.length,
      totalProducts: products.length,
      totalSalesCount: invoices.length,
      totalRevenue,
      pendingSubsidies,
      lowStock,
    };
  }, [farmers, products, invoices, subsidies]);

  return (
    <div className="space-y-6">
      {/* Greeting Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#1B2B22] tracking-tight">
            Good afternoon, {adminUser.name.split(' ')[0]}
          </h1>
          <p className="text-sm text-[#718078] mt-0.5">
            Here&apos;s what&apos;s happening across your DripCare irrigation store &amp; subsidy pipeline today.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/farmers"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E5EBE6] bg-white text-xs sm:text-sm font-semibold text-[#1B2B22] hover:bg-[#F5F7F5] transition-colors"
          >
            <Plus className="w-4 h-4 text-[#159B62]" />
            Add Farmer
          </Link>
          <Link
            to="/billing/new"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#159B62] hover:bg-[#118252] text-white text-xs sm:text-sm font-semibold shadow-sm shadow-[#159B62]/20 transition-colors"
          >
            <Plus className="w-4 h-4" />
            New GST Invoice
          </Link>
        </div>
      </div>

      {/* 6 Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          variant="featured"
          title="Total Revenue"
          value={formatCompactINR(metrics.totalRevenue)}
          icon={IndianRupee}
          onClick={() => navigate('/billing')}
        />
        <StatCard
          title="Total Farmers"
          value={metrics.totalFarmers}
          icon={Users}
          accent="emerald"
          onClick={() => navigate('/farmers')}
        />
        <StatCard
          title="Total Products"
          value={metrics.totalProducts}
          icon={Package}
          accent="forest"
          onClick={() => navigate('/products')}
        />
        <StatCard
          title="Total Sales"
          value={metrics.totalSalesCount}
          icon={ShoppingBag}
          accent="sky"
          onClick={() => navigate('/billing')}
        />
        <StatCard
          title="Pending Subsidies"
          value={metrics.pendingSubsidies}
          icon={FileBadge2}
          accent="amber"
          onClick={() => navigate('/subsidy')}
        />
        <StatCard
          title="Low Stock Alerts"
          value={metrics.lowStock}
          icon={AlertTriangle}
          accent="rose"
          onClick={() => navigate('/inventory')}
        />
      </div>

      {/* A. Revenue Analytics & Sales Comparison */}
      <RevenueCharts monthlyAnalytics={monthlyAnalytics} />

      {/* B. Subsidy Overview + D. Low Stock + E. Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <SubsidyOverviewWidget subsidies={subsidies} />
        <LowStockWidget products={products} />
        <RecentActivityWidget activities={activities} />
      </div>

      {/* C. Recent Sales Table */}
      <div className="card-surface overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E5EBE6] flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-[#1B2B22]">Recent Sales</h3>
            <p className="text-xs text-[#718078]">
              Latest GST invoices issued to farmers
            </p>
          </div>
          <Link
            to="/billing"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#159B62] hover:text-[#123B2A]"
          >
            View All Invoices
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FAFBF9] border-b border-[#E5EBE6]">
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#718078]">
                  Invoice Number
                </th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#718078]">
                  Farmer Name
                </th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#718078]">
                  Date
                </th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#718078]">
                  Method
                </th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#718078] text-right">
                  Amount
                </th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#718078] text-center">
                  Payment Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5EBE6]/70">
              {invoices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-xs text-[#718078]">
                    No sales invoices yet. Click &ldquo;New GST Invoice&rdquo; above to create your first bill.
                  </td>
                </tr>
              ) : (
                invoices.slice(0, 5).map((inv) => (
                  <tr
                    key={inv.id}
                    onClick={() => navigate('/billing')}
                    className="hover:bg-[#F5F8F6] cursor-pointer transition-colors"
                  >
                    <td className="px-5 py-3.5 text-sm font-semibold text-[#123B2A]">
                      {inv.id}
                    </td>
                    <td className="px-5 py-3.5 text-sm text-[#1B2B22] font-medium">
                      {inv.farmerName}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#718078]">
                      {formatDate(inv.date)}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#516258]">
                      {inv.paymentMethod}
                    </td>
                    <td className="px-5 py-3.5 text-sm font-semibold text-[#1B2B22] text-right tabular-nums">
                      {formatINR(inv.grandTotal)}
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <StatusBadge status={inv.paymentStatus} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
