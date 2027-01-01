import React, { useState, useMemo } from 'react';
import { Download, BarChart3, Calendar } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { useApp } from '../../context/AppContext';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import { exportToCSV } from '../../utils/csvExport';
import { formatCompactINR, formatDate, formatINR } from '../../utils/formatters';

const REPORT_TABS = [
  { id: 'daily_sales', label: 'Daily Sales' },
  { id: 'monthly_sales', label: 'Monthly Sales' },
  { id: 'annual_sales', label: 'Annual Sales' },
  { id: 'gst', label: 'GST Reports' },
  { id: 'product_profit', label: 'Product Profit' },
  { id: 'stock', label: 'Stock Reports' },
  { id: 'farmer_purchases', label: 'Farmer Purchases' },
  { id: 'subsidy', label: 'Subsidy Applications' },
  { id: 'supplier_outstanding', label: 'Supplier Outstanding' },
  { id: 'expenses', label: 'Expense Reports' },
];

export default function ReportsPage() {
  const {
    invoices,
    products,
    farmers,
    subsidies,
    suppliers,
    expenses,
    monthlyAnalytics,
    notify,
  } = useApp();

  const [activeReport, setActiveReport] = useState('daily_sales');
  const [fromDate, setFromDate] = useState('2026-01-01');
  const [toDate, setToDate] = useState('2026-12-31');

  const inRange = (d) => {
    if (!d) return true;
    return (!fromDate || d >= fromDate) && (!toDate || d <= toDate);
  };

  const reportConfig = useMemo(() => {
    switch (activeReport) {
      case 'daily_sales': {
        const rows = invoices
          .filter((i) => inRange(i.date))
          .map((i) => ({
            id: i.id,
            date: formatDate(i.date),
            farmer: i.farmerName,
            method: i.paymentMethod,
            taxable: i.subtotal,
            gst: i.gstTotal,
            total: i.grandTotal,
            status: i.paymentStatus,
          }));
        return {
          title: 'Daily Sales Report',
          summary: `Total Sales: ${formatINR(rows.reduce((s, r) => s + r.total, 0))} across ${rows.length} invoices`,
          chartData: rows.slice(0, 8).map((r) => ({ name: r.id.slice(-7), value: r.total })),
          columns: [
            { key: 'id', label: 'Invoice #' },
            { key: 'date', label: 'Date' },
            { key: 'farmer', label: 'Farmer' },
            { key: 'method', label: 'Method' },
            { key: 'taxable', label: 'Taxable', align: 'right', render: (r) => formatINR(r.taxable) },
            { key: 'gst', label: 'GST', align: 'right', render: (r) => formatINR(r.gst) },
            { key: 'total', label: 'Grand Total', align: 'right', render: (r) => <span className="font-bold">{formatINR(r.total)}</span> },
            { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} size="xs" /> },
          ],
          rows,
        };
      }

      case 'monthly_sales': {
        const rows = monthlyAnalytics.map((m) => ({
          id: m.month,
          month: `${m.month} 2026`,
          orders: m.orders,
          revenue: m.revenue,
          purchases: m.purchases,
          margin: m.revenue - m.purchases,
        }));
        return {
          title: 'Monthly Sales Report (2026)',
          summary: `Total Annual Billing: ${formatINR(rows.reduce((s, r) => s + r.revenue, 0))}`,
          chartData: rows.map((r) => ({ name: r.id, value: r.revenue })),
          columns: [
            { key: 'month', label: 'Month' },
            { key: 'orders', label: 'Orders', align: 'right' },
            { key: 'revenue', label: 'Sales Revenue', align: 'right', render: (r) => <span className="font-bold">{formatINR(r.revenue)}</span> },
            { key: 'purchases', label: 'Purchases', align: 'right', render: (r) => formatINR(r.purchases) },
            { key: 'margin', label: 'Gross Cash Surplus', align: 'right', render: (r) => <span className="font-semibold text-[#159B62]">{formatINR(r.margin)}</span> },
          ],
          rows,
        };
      }

      case 'annual_sales': {
        const byYear = {};
        invoices.forEach((inv) => {
          const yr = (inv.date || '').slice(0, 4) || '2026';
          if (!byYear[yr]) byYear[yr] = { id: yr, year: `Year ${yr}`, orders: 0, revenue: 0, gst: 0 };
          byYear[yr].orders += 1;
          byYear[yr].revenue += Number(inv.grandTotal || 0);
          byYear[yr].gst += Number(inv.gstTotal || 0);
        });
        const rows = Object.values(byYear).sort((a, b) => b.id.localeCompare(a.id));
        return {
          title: 'Annual Sales Summary',
          summary: `Cumulative Turnover: ${formatCompactINR(rows.reduce((s, r) => s + r.revenue, 0))}`,
          chartData: rows.map((r) => ({ name: r.year, value: r.revenue })),
          columns: [
            { key: 'year', label: 'Year' },
            { key: 'orders', label: 'Total Orders', align: 'right' },
            { key: 'revenue', label: 'Annual Sales', align: 'right', render: (r) => <span className="font-bold">{formatINR(r.revenue)}</span> },
            { key: 'gst', label: 'GST Collected', align: 'right', render: (r) => formatINR(r.gst) },
          ],
          rows,
        };
      }

      case 'gst': {
        const rows = invoices
          .filter((i) => inRange(i.date))
          .map((i) => ({
            id: i.id,
            date: formatDate(i.date),
            farmer: i.farmerName,
            taxable: i.subtotal,
            cgst: Math.round(i.gstTotal / 2),
            sgst: Math.round(i.gstTotal / 2),
            totalGst: i.gstTotal,
          }));
        return {
          title: 'GST Output Tax Report (CGST / SGST)',
          summary: `Total Output GST: ${formatINR(rows.reduce((s, r) => s + r.totalGst, 0))}`,
          chartData: rows.map((r) => ({ name: r.id.slice(-7), value: r.totalGst })),
          columns: [
            { key: 'id', label: 'Invoice #' },
            { key: 'date', label: 'Date' },
            { key: 'farmer', label: 'Customer' },
            { key: 'taxable', label: 'Taxable Value', align: 'right', render: (r) => formatINR(r.taxable) },
            { key: 'cgst', label: 'CGST', align: 'right', render: (r) => formatINR(r.cgst) },
            { key: 'sgst', label: 'SGST', align: 'right', render: (r) => formatINR(r.sgst) },
            { key: 'totalGst', label: 'Total GST', align: 'right', render: (r) => <span className="font-bold text-[#123B2A]">{formatINR(r.totalGst)}</span> },
          ],
          rows,
        };
      }

      case 'product_profit': {
        const soldMap = {};
        invoices.filter((i) => inRange(i.date)).forEach((inv) => {
          inv.items.forEach((it) => {
            soldMap[it.productId] = (soldMap[it.productId] || 0) + Number(it.qty);
          });
        });
        const rows = products.map((p) => {
          const soldQty = soldMap[p.id] || 0;
          const unitMargin = p.sellingPrice - p.purchasePrice;
          const estProfit = soldQty * unitMargin;
          return {
            id: p.sku,
            name: p.name,
            category: p.category,
            soldQty,
            unitMargin,
            estProfit,
          };
        });
        return {
          title: 'Product Profit & Margin Report',
          summary: `Realized Gross Profit on Billed Items: ${formatINR(rows.reduce((s, r) => s + r.estProfit, 0))}`,
          chartData: rows.filter((r) => r.estProfit > 0).map((r) => ({ name: r.id, value: r.estProfit })),
          columns: [
            { key: 'id', label: 'SKU' },
            { key: 'name', label: 'Product Name' },
            { key: 'category', label: 'Category' },
            { key: 'soldQty', label: 'Units Sold', align: 'right' },
            { key: 'unitMargin', label: 'Margin / Unit', align: 'right', render: (r) => formatINR(r.unitMargin) },
            { key: 'estProfit', label: 'Gross Profit', align: 'right', render: (r) => <span className="font-bold text-[#159B62]">{formatINR(r.estProfit)}</span> },
          ],
          rows,
        };
      }

      case 'stock': {
        const rows = products.map((p) => ({
          id: p.sku,
          name: p.name,
          category: p.category,
          stock: p.stock,
          minStock: p.minStock,
          valuation: p.stock * p.purchasePrice,
          status: p.stock === 0 ? 'Out of Stock' : p.stock <= p.minStock ? 'Low Stock' : 'In Stock',
        }));
        return {
          title: 'Inventory Valuation & Stock Report',
          summary: `Total Stock Valuation: ${formatINR(rows.reduce((s, r) => s + r.valuation, 0))}`,
          chartData: rows.slice(0, 8).map((r) => ({ name: r.id, value: r.valuation })),
          columns: [
            { key: 'id', label: 'SKU' },
            { key: 'name', label: 'Product' },
            { key: 'category', label: 'Category' },
            { key: 'stock', label: 'Available', align: 'right' },
            { key: 'minStock', label: 'Min Level', align: 'right' },
            { key: 'valuation', label: 'Stock Value', align: 'right', render: (r) => <span className="font-bold">{formatINR(r.valuation)}</span> },
            { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} size="xs" /> },
          ],
          rows,
        };
      }

      case 'farmer_purchases': {
        const rows = farmers.map((f) => {
          const famInvs = invoices.filter((i) => i.farmerId === f.id && inRange(i.date));
          const spent = famInvs.reduce((s, i) => s + i.grandTotal, 0);
          return {
            id: f.id,
            name: f.fullName,
            village: `${f.village}, ${f.district}`,
            invoicesCount: famInvs.length,
            totalSpent: spent,
          };
        });
        return {
          title: 'Farmer Purchase Summary Report',
          summary: `Active Buying Farmers: ${rows.filter((r) => r.totalSpent > 0).length} of ${rows.length}`,
          chartData: rows.filter((r) => r.totalSpent > 0).map((r) => ({ name: r.name.split(' ')[0], value: r.totalSpent })),
          columns: [
            { key: 'id', label: 'Farmer ID' },
            { key: 'name', label: 'Farmer Name' },
            { key: 'village', label: 'Location' },
            { key: 'invoicesCount', label: 'Invoices', align: 'right' },
            { key: 'totalSpent', label: 'Total Purchases', align: 'right', render: (r) => <span className="font-bold">{formatINR(r.totalSpent)}</span> },
          ],
          rows,
        };
      }

      case 'subsidy': {
        const rows = subsidies
          .filter((s) => inRange(s.appliedDate))
          .map((s) => ({
            id: s.applicationNumber,
            farmer: s.farmerName,
            scheme: s.scheme,
            appliedDate: formatDate(s.appliedDate),
            status: s.status,
            estimated: s.estimatedSubsidy,
            approved: s.approvedSubsidy,
          }));
        return {
          title: 'Subsidy Application Tracking Report',
          summary: `Tracked Applications: ${rows.length} • Est. Total: ${formatINR(rows.reduce((s, r) => s + r.estimated, 0))}`,
          chartData: rows.map((r) => ({ name: r.farmer.split(' ')[0], value: r.estimated })),
          columns: [
            { key: 'id', label: 'App #' },
            { key: 'farmer', label: 'Farmer' },
            { key: 'scheme', label: 'Scheme' },
            { key: 'appliedDate', label: 'Applied Date' },
            { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} size="xs" /> },
            { key: 'estimated', label: 'Estimated', align: 'right', render: (r) => formatINR(r.estimated) },
            { key: 'approved', label: 'Approved', align: 'right', render: (r) => <span className="font-bold text-[#159B62]">{formatINR(r.approved)}</span> },
          ],
          rows,
        };
      }

      case 'supplier_outstanding': {
        const rows = suppliers.map((s) => ({
          id: s.id,
          company: s.companyName,
          contact: s.name,
          gstin: s.gstin || '—',
          totalPurchases: s.totalPurchases,
          outstanding: s.outstandingBalance,
        }));
        return {
          title: 'Supplier Outstanding Payables Report',
          summary: `Total Payables Due: ${formatINR(rows.reduce((s, r) => s + r.outstanding, 0))}`,
          chartData: rows.map((r) => ({ name: r.company.split(' ')[0], value: r.outstanding })),
          columns: [
            { key: 'company', label: 'Supplier Company' },
            { key: 'contact', label: 'Contact' },
            { key: 'gstin', label: 'GSTIN' },
            { key: 'totalPurchases', label: 'Total Purchases', align: 'right', render: (r) => formatINR(r.totalPurchases) },
            { key: 'outstanding', label: 'Outstanding', align: 'right', render: (r) => <span className={`font-bold ${r.outstanding > 0 ? 'text-rose-600' : 'text-[#159B62]'}`}>{formatINR(r.outstanding)}</span> },
          ],
          rows,
        };
      }

      case 'expenses':
      default: {
        const rows = expenses
          .filter((e) => inRange(e.date))
          .map((e) => ({
            id: e.id,
            date: formatDate(e.date),
            category: e.category,
            method: e.paymentMethod,
            description: e.description,
            amount: e.amount,
            status: e.status,
          }));
        return {
          title: 'Shop Expense Report',
          summary: `Total Expenses in Period: ${formatINR(rows.reduce((s, r) => s + r.amount, 0))}`,
          chartData: rows.map((r) => ({ name: r.category.split(' ')[0], value: r.amount })),
          columns: [
            { key: 'date', label: 'Date' },
            { key: 'category', label: 'Category' },
            { key: 'description', label: 'Description' },
            { key: 'method', label: 'Method' },
            { key: 'amount', label: 'Amount', align: 'right', render: (r) => <span className="font-bold">{formatINR(r.amount)}</span> },
            { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} size="xs" /> },
          ],
          rows,
        };
      }
    }
  }, [
    activeReport,
    fromDate,
    toDate,
    invoices,
    products,
    farmers,
    subsidies,
    suppliers,
    expenses,
    monthlyAnalytics,
  ]);

  const handleExportCSV = () => {
    const ok = exportToCSV(
      `dripcare-${activeReport}-${new Date().toISOString().slice(0, 10)}.csv`,
      reportConfig.rows,
      reportConfig.columns.map((c) => ({ key: c.key, label: c.label }))
    );
    if (ok) notify(`Exported ${reportConfig.title} to CSV.`);
    else notify('No rows to export for current filter.', 'error');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Analytics"
        subtitle="10 comprehensive ERP financial, GST, stock, farmer, and subsidy reports with CSV export"
        actions={
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#159B62] hover:bg-[#118252] text-white text-sm font-semibold shadow-sm"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        }
      />

      {/* Report Selector Pills + Date Filters */}
      <div className="card-surface p-4 space-y-4">
        <div className="flex flex-wrap gap-2">
          {REPORT_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveReport(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeReport === tab.id
                  ? 'bg-[#123B2A] text-white shadow-sm'
                  : 'bg-[#F5F7F5] text-[#516258] hover:text-[#123B2A] hover:bg-[#EBF7F1]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E5EBE6]">
          <div className="flex items-center gap-2 text-xs text-[#516258]">
            <BarChart3 className="w-4 h-4 text-[#159B62]" />
            <span className="font-semibold text-[#1B2B22]">{reportConfig.title}:</span>
            <span>{reportConfig.summary}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Calendar className="w-4 h-4 text-[#718078]" />
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-[#E5EBE6] bg-white"
            />
            <span className="text-[#718078]">to</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-[#E5EBE6] bg-white"
            />
          </div>
        </div>
      </div>

      {/* Visual Bar Chart */}
      {reportConfig.chartData.length > 0 && (
        <div className="card-surface p-5">
          <h3 className="text-sm font-semibold text-[#1B2B22] mb-3">
            Visual Summary — {reportConfig.title}
          </h3>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={reportConfig.chartData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EBE6" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#718078' }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v) => formatCompactINR(v)} tick={{ fontSize: 11, fill: '#718078' }} axisLine={false} tickLine={false} width={64} />
                <Tooltip
                  formatter={(v) => [formatINR(v), 'Amount']}
                  contentStyle={{
                    backgroundColor: '#123B2A',
                    border: 'none',
                    borderRadius: '10px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="value" fill="#159B62" radius={[8, 8, 0, 0]} maxBarSize={42} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Report Data Table */}
      <div className="card-surface overflow-hidden">
        <DataTable columns={reportConfig.columns} data={reportConfig.rows} />
      </div>
    </div>
  );
}
