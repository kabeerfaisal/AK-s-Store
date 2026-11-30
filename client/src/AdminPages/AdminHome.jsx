import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DollarSign,
  ShoppingCart,
  Users,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  RefreshCw,
  AlertTriangle,
  Package,
  ExternalLink
} from 'lucide-react';
import { useAdminDashboard } from '../hooks/AdminDashboardHook';

 const STATUS_BADGE_STYLES = {
  delivered: 'bg-green-50 text-green-700 border-green-200',
  completed: 'bg-green-50 text-green-700 border-green-200',
  pending: 'bg-[#FAF8F5] text-[#D97706] border-[#D97706]/30',
  processing: 'bg-blue-50 text-blue-700 border-blue-200',
  shipped: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  cancelled: 'bg-red-50 text-red-700 border-red-200',
};

const PROGRESS_BAR_COLORS = {
  delivered: 'bg-green-600',
  shipped: 'bg-indigo-600',
  processing: 'bg-blue-600',
  pending: 'bg-[#D97706]',
  cancelled: 'bg-[#8C1515]',
};

function AdminDashboard() {

  const navigate = useNavigate()
  const { data, loading, refreshing, error, refresh } = useAdminDashboard();

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-14 bg-white rounded-xl border border-[#E8DFD1]" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-36 bg-white rounded-xl border border-[#E8DFD1]" />
          ))}
        </div>
        <div className="h-80 bg-white rounded-xl border border-[#E8DFD1]" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white p-8 rounded-xl border border-red-200 text-center space-y-3">
        <p className="text-sm font-medium text-red-600">{error}</p>
        <button
          onClick={refresh}
          className="px-4 py-2 text-xs font-semibold bg-[#8C1515] text-white rounded-lg hover:bg-[#701010] transition"
        >
          Retry
        </button>
      </div>
    );
  }


  const {
    totalRevenue = 0,
    totalOrders = 0,
    totalCustomers = 0,
    totalProducts = 0,
    avgOrderValue = 0,
    trends = {},
    statusBreakdown = [],
    monthlyRevenue = [],
    recentOrders = [],
    lowStockProducts = [],
  } = data ?? {};

  const statCards = [
    {
      title: 'Total Revenue',
      value: `PKR ${totalRevenue.toLocaleString()}`,
      trend: `${trends.revenue >= 0 ? '+' : ''}${trends.revenue ?? 0}%`,
      isPositive: (trends.revenue ?? 0) >= 0,
      subLabel: 'vs last month',
      icon: DollarSign,
    },
    {
      title: 'Total Orders',
      value: totalOrders.toLocaleString(),
      trend: `${trends.orders >= 0 ? '+' : ''}${trends.orders ?? 0}%`,
      isPositive: (trends.orders ?? 0) >= 0,
      subLabel: 'vs last month',
      icon: ShoppingCart,
    },
    {
      title: 'Active Customers',
      value: totalCustomers.toLocaleString(),
      trend: `${trends.customers >= 0 ? '+' : ''}${trends.customers ?? 0}%`,
      isPositive: (trends.customers ?? 0) >= 0,
      subLabel: 'vs last month',
      icon: Users,
    },
    {
      title: 'Avg. Order Value',
      value: `PKR ${avgOrderValue.toLocaleString()}`,
      trend: `${totalProducts} Products`,
      isPositive: true,
      subLabel: 'in catalog',
      icon: TrendingUp,
    },
  ];

  const maxMonthlyRev = Math.max(...monthlyRevenue.map((m) => m.revenue), 1);

  return (
   <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Dashboard Overview</h1>
          <p className="text-sm text-gray-500 mt-1">Here's what's happening with AK'S STORE today.</p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            onClick={refresh}
            disabled={refreshing}
            title="Refresh Dashboard"
            className="flex items-center gap-1.5 bg-white border border-[#E8DFD1] px-3.5 py-2 rounded-lg shadow-sm text-sm font-medium text-gray-600 hover:text-[#8C1515] hover:border-[#8C1515]/30 transition disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 text-[#8C1515] ${refreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">{refreshing ? 'Refreshing...' : 'Refresh'}</span>
          </button>

          <div className="flex items-center gap-2 bg-white border border-[#E8DFD1] px-4 py-2 rounded-lg shadow-sm text-sm font-medium text-gray-600">
            <Calendar className="h-4 w-4 text-[#8C1515]" />
            <span>{todayFormatted}</span>
          </div>
        </div>
      </div>

      {/* Stat Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              className="bg-white p-6 rounded-xl border border-[#E8DFD1] shadow-sm flex flex-col justify-between transition-all hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                  <h3 className="text-2xl font-bold text-gray-900 mt-2">{stat.value}</h3>
                </div>
                <div className="p-3 bg-[#FAF8F5] rounded-lg">
                  <Icon className="h-5 w-5 text-[#8C1515]" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <span className={`flex items-center font-medium ${stat.isPositive ? 'text-green-600' : 'text-red-600'}`}>
                  {stat.isPositive ? (
                    <ArrowUpRight className="h-4 w-4 mr-1" />
                  ) : (
                    <ArrowDownRight className="h-4 w-4 mr-1" />
                  )}
                  {stat.trend}
                </span>
                <span className="text-gray-500 ml-2">{stat.subLabel}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Middle Row: 6-Month Revenue Chart + Order Status Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Revenue Bar Chart (2 Columns) */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-[#E8DFD1] shadow-sm p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Revenue Overview</h2>
              <p className="text-xs text-gray-500 mt-0.5">Last 6 months confirmed sales (PKR)</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#FAF8F5] text-[#8C1515] border border-[#E8DFD1]">
              6 Months
            </span>
          </div>

          <div className="grid grid-cols-6 gap-3 sm:gap-5 items-end h-52 pt-4 border-b border-[#E8DFD1] pb-3">
            {monthlyRevenue.map((item) => {
              const heightPercent = Math.max(Math.round((item.revenue / maxMonthlyRev) * 100), 6);
              return (
                <div key={item.label} className="flex flex-col items-center h-full justify-end group">
                  <span className="text-[10px] font-semibold text-gray-600 mb-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    {item.revenue > 0 ? `${Math.round(item.revenue / 1000)}k` : '0'}
                  </span>
                  <div className="w-full max-w-[42px] bg-[#FAF8F5] rounded-t-lg h-full flex items-end overflow-hidden border border-[#E8DFD1]/60">
                    <div
                      style={{ height: `${heightPercent}%` }}
                      className="w-full bg-[#8C1515] group-hover:bg-[#701010] rounded-t-md transition-all duration-500"
                      title={`${item.label}: PKR ${item.revenue.toLocaleString()} (${item.orders} orders)`}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-6 gap-3 sm:gap-5 pt-2 text-center">
            {monthlyRevenue.map((item) => (
              <div key={item.label}>
                <p className="text-xs font-semibold text-gray-700">{item.label}</p>
                <p className="text-[10px] text-gray-400">{item.orders} ord</p>
              </div>
            ))}
          </div>
        </div>

        {/* Order Status Breakdown (1 Column - replaces static Traffic Source) */}
        <div className="bg-white rounded-xl border border-[#E8DFD1] shadow-sm p-6 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Order Breakdown</h2>
              <p className="text-xs text-gray-500 mt-0.5">Distribution by current status</p>
            </div>
          </div>

          {statusBreakdown.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-sm text-gray-400">
              No orders recorded yet.
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-center space-y-4">
              {statusBreakdown.map((item) => {
                const key = item.status?.toLowerCase();
                const barColor = PROGRESS_BAR_COLORS[key] || 'bg-gray-600';
                return (
                  <div key={item.status}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium text-gray-700 capitalize">{item.status}</span>
                      <span className="text-gray-500">
                        {item.count} ({item.percentage}%)
                      </span>
                    </div>
                    <div className="w-full bg-[#FAF8F5] rounded-full h-2">
                      <div
                        className={`${barColor} h-2 rounded-full transition-all duration-500`}
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="mt-6 pt-4 border-t border-[#E8DFD1]">
            <button
              onClick={() => navigate('/admin/orders')}
              className="w-full text-center text-sm font-medium text-[#8C1515] hover:text-[#701010] transition-colors"
            >
              Manage All Orders →
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Orders Table + Low Stock Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders Table (2 Columns) */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-[#E8DFD1] shadow-sm overflow-hidden">
          <div className="p-6 border-b border-[#E8DFD1] flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900">Recent Orders</h2>
            <button
              onClick={() => navigate('/admin/orders')}
              className="text-sm font-medium text-[#8C1515] hover:text-[#701010] transition-colors flex items-center gap-1"
            >
              <span>View All</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-[#FAF8F5] text-gray-500 border-b border-[#E8DFD1]">
                <tr>
                  <th className="px-6 py-4 font-medium">Order ID</th>
                  <th className="px-6 py-4 font-medium">Customer</th>
                  <th className="px-6 py-4 font-medium">Date</th>
                  <th className="px-6 py-4 font-medium">Amount</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8DFD1]">
                {recentOrders.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-gray-400">
                      No recent orders found.
                    </td>
                  </tr>
                ) : (
                  recentOrders.map((order) => {
                    const customerName =
                      order.shippingAddress?.fullName ||
                      order.user?.name ||
                      order.user?.fullname ||
                      'Customer';
                    const formattedDate = new Date(order.createdAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    });
                    const badgeStyle =
                      STATUS_BADGE_STYLES[order.orderStatus?.toLowerCase()] ||
                      'bg-gray-50 text-gray-700 border-gray-200';

                    return (
                      <tr key={order._id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 font-mono font-semibold text-gray-900">
                          #{order._id.slice(-8).toUpperCase()}
                        </td>
                        <td className="px-6 py-4 text-gray-600">{customerName}</td>
                        <td className="px-6 py-4 text-gray-500">{formattedDate}</td>
                        <td className="px-6 py-4 font-medium text-gray-900">
                          PKR {(order.totalAmount ?? 0).toLocaleString()}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${badgeStyle}`}>
                            {order.orderStatus}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Alerts (1 Column) */}
        <div className="bg-white rounded-xl border border-[#E8DFD1] shadow-sm p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-[#D97706]" />
              <h2 className="text-lg font-bold text-gray-900">Low Stock Alerts</h2>
            </div>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#FAF8F5] text-[#D97706] border border-[#D97706]/30">
              {lowStockProducts.length}
            </span>
          </div>

          {lowStockProducts.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-6 text-gray-400">
              <Package className="h-8 w-8 mb-2 text-green-600/60" />
              <p className="text-sm font-medium text-gray-600">All products well stocked!</p>
              <p className="text-xs text-gray-400 mt-0.5">No items with 5 or fewer units left.</p>
            </div>
          ) : (
            <div className="flex-1 space-y-3">
              {lowStockProducts.map((product) => {
                const thumb =
                  product.images?.find((img) => img.isPrimary)?.url ||
                  product.images?.[0]?.url ||
                  'https://via.placeholder.com/40?text=Item';

                return (
                  <div
                    key={product._id}
                    className="flex items-center justify-between p-3 rounded-lg bg-[#FAF8F5] border border-[#E8DFD1]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={thumb}
                        alt={product.title}
                        className="w-10 h-10 rounded-md object-contain bg-white border border-[#E8DFD1] shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">{product.title}</p>
                        <p className="text-xs text-gray-500">PKR {(product.price ?? 0).toLocaleString()}</p>
                      </div>
                    </div>

                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-full shrink-0 ml-2 ${
                        product.stock === 0
                          ? 'bg-red-100 text-red-700'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {product.stock === 0 ? 'Out of stock' : `${product.stock} left`}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          <div className="mt-6 pt-4 border-t border-[#E8DFD1]">
            <button
              onClick={() => navigate('/admin/products')}
              className="w-full text-center text-sm font-medium text-[#8C1515] hover:text-[#701010] transition-colors"
            >
              Update Inventory →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;