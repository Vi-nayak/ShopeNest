import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axiosInstance';
import ProductForm from './ProductForm';

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Pagination states
  const [page, setPage] = useState(0);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(0);

  // Form modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const fetchProducts = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axiosInstance.get('/products', {
        params: { page, size: pageSize }
      });
      setProducts(response.data?.content || []);
      setTotalPages(response.data?.totalPages || 0);
    } catch (err) {
      console.error('Error fetching admin products:', err);
      setError('Failed to load products database. Make sure backend is active.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [page, pageSize]);

  const handleAddProductClick = () => {
    setSelectedProduct(null);
    setModalOpen(true);
  };

  const handleEditProductClick = (product) => {
    setSelectedProduct(product);
    setModalOpen(true);
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this product?')) return;

    try {
      await axiosInstance.delete(`/products/${id}`);
      alert('Product deleted successfully!');
      fetchProducts();
    } catch (err) {
      console.error('Error deleting product:', err);
      alert(err.response?.data?.message || 'Failed to delete product.');
    }
  };

  const handleFormSuccess = () => {
    fetchProducts();
  };

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Product Catalog</h1>
          <p className="text-slate-400 text-xs mt-1">Manage items, stock counts, and prices.</p>
        </div>
        <button
          onClick={handleAddProductClick}
          className="bg-amber-600 hover:bg-amber-500 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition shadow-md active:translate-y-0.5"
        >
          Add Product
        </button>
      </div>

      {/* Database Error Banner */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Table Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        {loading ? (
          <div className="p-12 text-center text-slate-400">Loading catalog database...</div>
        ) : products.length === 0 ? (
          <div className="p-12 text-center text-slate-500">No products configured. Click "Add Product" to create one.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-950 text-slate-400 font-bold uppercase text-[10px] tracking-wider border-b border-slate-850">
                <tr>
                  <th className="px-6 py-4">Thumbnail</th>
                  <th className="px-6 py-4">Product Name</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Price</th>
                  <th className="px-6 py-4">Stock</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850 font-medium">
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
                      <span className="bg-slate-800 px-2.5 py-0.5 rounded-full text-xs text-slate-300">
                        {prod.categoryName || 'General'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-200 font-semibold">₹{prod.price.toFixed(2)}</td>
                    <td className="px-6 py-4 text-slate-350">{prod.stockQuantity}</td>
                    <td className="px-6 py-4 text-right space-x-3">
                      <button
                        onClick={() => handleEditProductClick(prod)}
                        className="text-primary-400 hover:text-primary-350 font-bold text-xs transition"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(prod.id)}
                        className="text-red-400 hover:text-red-300 font-bold text-xs transition"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination controls */}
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

      {/* Modal Form */}
      <ProductForm
        product={selectedProduct}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={handleFormSuccess}
      />
    </div>
  );
};

export default AdminProducts;
