import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axiosInstance';

const ORDER_STATUSES = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('products'); // 'products' or 'orders'

  // Products State
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  
  // Product Form State
  const [prodName, setProdName] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodStock, setProdStock] = useState('');
  const [prodImage, setProdImage] = useState('');
  const [prodCategory, setProdCategory] = useState('Electronics');

  // Orders State
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersPage, setOrdersPage] = useState(0);
  const [ordersTotalPages, setOrdersTotalPages] = useState(0);

  // General Notification
  const [notification, setNotification] = useState('');

  // Fetch Products
  const fetchProducts = async () => {
    setProductsLoading(true);
    try {
      const response = await axiosInstance.get('/products', {
        params: { page: 0, size: 50 } // get first 50 items for dashboard management
      });
      setProducts(response.data?.content || []);
    } catch (err) {
      console.error(err);
      showNotification('Failed to fetch products.', 'error');
    } finally {
      setProductsLoading(false);
    }
  };

  // Fetch Orders
  const fetchOrders = async () => {
    setOrdersLoading(true);
    try {
      const response = await axiosInstance.get('/admin/orders', {
        params: { page: ordersPage, size: 10 }
      });
      setOrders(response.data?.content || []);
      setOrdersTotalPages(response.data?.totalPages || 0);
    } catch (err) {
      console.error(err);
      showNotification('Failed to fetch orders.', 'error');
    } finally {
      setOrdersLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'products') {
      fetchProducts();
    } else {
      fetchOrders();
    }
  }, [activeTab, ordersPage]);

  const showNotification = (msg, type = 'success') => {
    setNotification({ text: msg, type });
    setTimeout(() => setNotification(null), 3000);
  };

  // Product Actions
  const handleOpenCreateModal = () => {
    setEditingProduct(null);
    setProdName('');
    setProdDesc('');
    setProdPrice('');
    setProdStock('');
    setProdImage('');
    setProdCategory('Electronics');
    setProductModalOpen(true);
  };

  const handleOpenEditModal = (product) => {
    setEditingProduct(product);
    setProdName(product.name);
    setProdDesc(product.description || '');
    setProdPrice(product.price);
    setProdStock(product.stockQuantity);
    setProdImage(product.imageUrl || '');
    setProdCategory(product.categoryName || 'Electronics');
    setProductModalOpen(true);
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      name: prodName,
      description: prodDesc,
      price: parseFloat(prodPrice),
      stockQuantity: parseInt(prodStock),
      imageUrl: prodImage,
      categoryName: prodCategory
    };

    try {
      if (editingProduct) {
        // Update product
        await axiosInstance.put(`/products/${editingProduct.id}`, payload);
        showNotification('Product updated successfully!');
      } else {
        // Create product
        await axiosInstance.post('/products', payload);
        showNotification('Product created successfully!');
      }
      setProductModalOpen(false);
      fetchProducts();
    } catch (err) {
      console.error(err);
      showNotification(err.response?.data?.message || 'Action failed.', 'error');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;

    try {
      await axiosInstance.delete(`/products/${id}`);
      showNotification('Product deleted successfully!');
      fetchProducts();
    } catch (err) {
      console.error(err);
      showNotification('Failed to delete product.', 'error');
    }
  };

  // Order Actions
  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await axiosInstance.put(`/admin/orders/${orderId}/status`, null, {
        params: { status: newStatus }
      });
      showNotification(`Order status updated to ${newStatus}`);
      fetchOrders();
    } catch (err) {
      console.error(err);
      showNotification('Failed to update status.', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        
        {/* Banner Notification */}
        {notification && (
          <div className={`fixed top-20 right-4 z-50 px-6 py-3 rounded-xl border text-sm font-semibold shadow-lg transition animate-bounce ${
            notification.type === 'error'
              ? 'bg-red-500/15 border-red-500/25 text-red-400'
              : 'bg-emerald-500/15 border-emerald-500/25 text-emerald-400'
          }`}>
            {notification.text}
          </div>
        )}

        {/* Title */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">
              Admin <span className="text-amber-500">Dashboard</span>
            </h1>
            <p className="text-slate-400 text-sm mt-1">Manage catalog and order transactions.</p>
          </div>
          {activeTab === 'products' && (
            <button
              onClick={handleOpenCreateModal}
              className="bg-amber-600 hover:bg-amber-500 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition shadow-md active:translate-y-0.5"
            >
              Add Product
            </button>
          )}
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-slate-800 mb-8 gap-6 text-sm font-semibold">
          <button
            onClick={() => setActiveTab('products')}
            className={`pb-4 border-b-2 transition ${
              activeTab === 'products'
                ? 'border-amber-500 text-amber-500'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            Products ({products.length})
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`pb-4 border-b-2 transition ${
              activeTab === 'orders'
                ? 'border-amber-500 text-amber-500'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            Orders Portal
          </button>
        </div>

        {/* Products Management Tab */}
        {activeTab === 'products' && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            {productsLoading ? (
              <div className="p-12 text-center text-slate-400">Loading catalog...</div>
            ) : products.length === 0 ? (
              <div className="p-12 text-center text-slate-500">No products configured. Click "Add Product" to seed your store.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-950 text-slate-400 font-bold uppercase text-[10px] tracking-wider border-b border-slate-850">
                    <tr>
                      <th className="px-6 py-4">Image</th>
                      <th className="px-6 py-4">Product Name</th>
                      <th className="px-6 py-4">Category</th>
                      <th className="px-6 py-4">Price</th>
                      <th className="px-6 py-4">Stock</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850">
                    {products.map((prod) => (
                      <tr key={prod.id} className="hover:bg-slate-850/10 transition">
                        <td className="px-6 py-4">
                          <img
                            src={prod.imageUrl || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&auto=format&fit=crop&q=60'}
                            alt={prod.name}
                            className="w-10 h-10 object-cover rounded-lg border border-slate-800 bg-slate-950"
                          />
                        </td>
                        <td className="px-6 py-4 font-bold text-white max-w-xs truncate">{prod.name}</td>
                        <td className="px-6 py-4">
                          <span className="bg-slate-800 px-2.5 py-0.5 rounded-full text-xs text-slate-300 font-medium">
                            {prod.categoryName || 'General'}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-semibold text-slate-200">₹{prod.price.toFixed(2)}</td>
                        <td className="px-6 py-4 font-semibold text-slate-350">{prod.stockQuantity}</td>
                        <td className="px-6 py-4 text-right space-x-2">
                          <button
                            onClick={() => handleOpenEditModal(prod)}
                            className="text-primary-400 hover:text-primary-350 font-bold text-xs transition"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(prod.id)}
                            className="text-red-400 hover:text-red-300 font-bold text-xs transition ml-3"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Orders Management Tab */}
        {activeTab === 'orders' && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            {ordersLoading ? (
              <div className="p-12 text-center text-slate-400">Loading system orders...</div>
            ) : orders.length === 0 ? (
              <div className="p-12 text-center text-slate-500">No orders placed in the system.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-950 text-slate-400 font-bold uppercase text-[10px] tracking-wider border-b border-slate-850">
                    <tr>
                      <th className="px-6 py-4">ID</th>
                      <th className="px-6 py-4">Placed Date</th>
                      <th className="px-6 py-4">Total Amount</th>
                      <th className="px-6 py-4">Current Status</th>
                      <th className="px-6 py-4">Update Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850">
                    {orders.map((ord) => (
                      <tr key={ord.id} className="hover:bg-slate-850/10 transition">
                        <td className="px-6 py-4 text-slate-350 font-bold">#SN-{ord.id}</td>
                        <td className="px-6 py-4 text-slate-400">{new Date(ord.createdAt).toLocaleDateString()}</td>
                        <td className="px-6 py-4 text-white font-extrabold">₹{ord.totalAmount.toFixed(2)}</td>
                        <td className="px-6 py-4">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                            ord.status === 'CONFIRMED'
                              ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
                              : ord.status === 'PENDING'
                              ? 'text-amber-400 bg-amber-500/10 border-amber-500/20'
                              : ord.status === 'SHIPPED'
                              ? 'text-blue-400 bg-blue-500/10 border-blue-500/20'
                              : 'text-red-400 bg-red-500/10 border-red-500/20'
                          }`}>
                            {ord.status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <select
                            value={ord.status}
                            onChange={(e) => handleStatusChange(ord.id, e.target.value)}
                            className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none transition cursor-pointer"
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
                {ordersTotalPages > 1 && (
                  <div className="p-4 border-t border-slate-850 flex items-center justify-between">
                    <button
                      disabled={ordersPage === 0}
                      onClick={() => setOrdersPage((prev) => Math.max(prev - 1, 0))}
                      className="text-xs text-slate-400 hover:text-white transition disabled:text-slate-700"
                    >
                      Previous
                    </button>
                    <span className="text-xs text-slate-500">
                      Page {ordersPage + 1} of {ordersTotalPages}
                    </span>
                    <button
                      disabled={ordersPage === ordersTotalPages - 1}
                      onClick={() => setOrdersPage((prev) => Math.min(prev + 1, ordersTotalPages - 1))}
                      className="text-xs text-slate-400 hover:text-white transition disabled:text-slate-700"
                    >
                      Next
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Product Modal Overlay */}
        {productModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 max-w-md w-full shadow-2xl relative">
              <button
                onClick={() => setProductModalOpen(false)}
                className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-lg transition"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              <h2 className="text-2xl font-bold text-white mb-6">
                {editingProduct ? 'Edit Product' : 'Add Product'}
              </h2>

              <form onSubmit={handleProductSubmit} className="space-y-4">
                <div>
                  <label className="block text-slate-350 text-[10px] font-semibold uppercase tracking-wider mb-1.5">
                    Product Name
                  </label>
                  <input
                    type="text"
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    required
                    placeholder="e.g. Wireless Gaming Mouse"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/20 text-sm transition"
                  />
                </div>

                <div>
                  <label className="block text-slate-350 text-[10px] font-semibold uppercase tracking-wider mb-1.5">
                    Description
                  </label>
                  <textarea
                    value={prodDesc}
                    onChange={(e) => setProdDesc(e.target.value)}
                    rows="3"
                    placeholder="Product summary and details..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/20 text-sm transition resize-none"
                  ></textarea>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-350 text-[10px] font-semibold uppercase tracking-wider mb-1.5">
                      Price (₹)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={prodPrice}
                      onChange={(e) => setProdPrice(e.target.value)}
                      required
                      placeholder="99.99"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/20 text-sm transition"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-350 text-[10px] font-semibold uppercase tracking-wider mb-1.5">
                      Stock Count
                    </label>
                    <input
                      type="number"
                      value={prodStock}
                      onChange={(e) => setProdStock(e.target.value)}
                      required
                      placeholder="50"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/20 text-sm transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-350 text-[10px] font-semibold uppercase tracking-wider mb-1.5">
                    Image URL
                  </label>
                  <input
                    type="url"
                    value={prodImage}
                    onChange={(e) => setProdImage(e.target.value)}
                    placeholder="https://example.com/image.jpg"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/20 text-sm transition"
                  />
                </div>

                <div>
                  <label className="block text-slate-350 text-[10px] font-semibold uppercase tracking-wider mb-1.5">
                    Category Name
                  </label>
                  <select
                    value={prodCategory}
                    onChange={(e) => setProdCategory(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-300 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/20 text-sm transition cursor-pointer"
                  >
                    <option value="Electronics">Electronics</option>
                    <option value="Fashion">Fashion</option>
                    <option value="Home & Living">Home & Living</option>
                    <option value="Books">Books</option>
                    <option value="Sports & Outdoors">Sports & Outdoors</option>
                  </select>
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setProductModalOpen(false)}
                    className="w-1/2 border border-slate-800 hover:bg-slate-850 text-slate-300 font-semibold py-3 rounded-xl text-sm transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="w-1/2 bg-amber-600 hover:bg-amber-500 text-white font-semibold py-3 rounded-xl shadow-lg transition text-sm flex items-center justify-center"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default AdminDashboard;
