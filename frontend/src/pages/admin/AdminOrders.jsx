import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axiosInstance';

const ORDER_STATUSES = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Pagination states
  const [page, setPage] = useState(0);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(0);

  const [updatingId, setUpdatingId] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axiosInstance.get('/admin/orders', {
        params: { page, size: pageSize }
      });
      setOrders(response.data?.content || []);
      setTotalPages(response.data?.totalPages || 0);
    } catch (err) {
      console.error('Error fetching admin orders:', err);
      setError('Failed to fetch system orders. Ensure backend is active.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [page, pageSize]);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    try {
      await axiosInstance.put(`/admin/orders/${orderId}/status`, null, {
        params: { status: newStatus }
      });
      // Refresh list
      await fetchOrders();
      alert(`Order #${orderId} status successfully transitioned to ${newStatus}.`);
    } catch (err) {
      console.error('Error updating order status:', err);
      alert(err.response?.data?.message || 'Failed to transition order status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusBadgeColor = (status) => {
    switch (status) {
      case 'PENDING':
        return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      case 'CONFIRMED':
        return 'text-emerald-450 bg-emerald-500/10 border-emerald-500/20';
      case 'SHIPPED':
        return 'text-blue-450 bg-blue-500/10 border-blue-500/20';
      case 'DELIVERED':
        return 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20';
      case 'CANCELLED':
        return 'text-red-400 bg-red-500/10 border-red-500/20';
      default:
        return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight">Order Portal</h1>
        <p className="text-slate-400 text-xs mt-1">Review customer order status and transaction timeline.</p>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        {loading ? (
          <div className="p-12 text-center text-slate-400">Loading system orders...</div>
        ) : orders.length === 0 ? (
          <div className="p-12 text-center text-slate-500">No orders placed in the system yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-950 text-slate-400 font-bold uppercase text-[10px] tracking-wider border-b border-slate-850">
                <tr>
                  <th className="px-6 py-4">Order ID</th>
                  <th className="px-6 py-4">Customer Name</th>
                  <th className="px-6 py-4">Total</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4 text-right">Update Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850 font-medium relative">
                {orders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-slate-850/10 transition relative">
                    <td className="px-6 py-4 text-white font-bold">#SN-{ord.id}</td>
                    <td className="px-6 py-4 text-slate-350">{ord.userEmail || 'guest@example.com'}</td>
                    <td className="px-6 py-4 text-white font-extrabold">₹{ord.totalAmount.toFixed(2)}</td>
                    <td className="px-6 py-4">
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${getStatusBadgeColor(ord.status)}`}>
                        {ord.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-400">{new Date(ord.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-right">
                      <select
                        value={ord.status}
                        onChange={(e) => handleStatusChange(ord.id, e.target.value)}
                        disabled={updatingId === ord.id}
                        className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none transition cursor-pointer font-semibold"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="p-4 border-t border-slate-850 flex items-center justify-between">
                <button
                  disabled={page === 0}
                  onClick={() => setPage((prev) => Math.max(prev - 1, 0))}
                  className="text-xs text-slate-400 hover:text-white transition disabled:text-slate-700 font-semibold"
                >
                  Previous
                </button>
                <span className="text-xs text-slate-500">
                  Page {page + 1} of {totalPages}
                </span>
                <button
                  disabled={page === totalPages - 1}
                  onClick={() => setPage((prev) => Math.min(prev + 1, totalPages - 1))}
                  className="text-xs text-slate-400 hover:text-white transition disabled:text-slate-700 font-semibold"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminOrders;
