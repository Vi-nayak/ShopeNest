import React, { useState, useEffect, useCallback } from 'react';
import axiosInstance from '../api/axiosInstance';
import ProductCard from '../components/ProductCard';

const CATEGORIES = [
  { id: '', name: 'All Categories' },
  { id: '1', name: 'Electronics' },
  { id: '2', name: 'Fashion' },
  { id: '3', name: 'Home & Living' },
  { id: '4', name: 'Books' },
  { id: '5', name: 'Sports & Outdoors' },
];

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Query parameters
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(0);
  const [pageSize] = useState(12);
  const [totalPages, setTotalPages] = useState(0);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        page: page,
        size: pageSize,
      };

      if (search.trim()) {
        params.search = search.trim();
      } else if (category) {
        params.category = category;
      }

      const response = await axiosInstance.get('/products', { params });
      
      // Page response is structured as: { content: [], totalPages: X, ... }
      if (response.data && response.data.content) {
        setProducts(response.data.content);
        setTotalPages(response.data.totalPages || 0);
      } else {
        setProducts([]);
        setTotalPages(0);
      }
    } catch (err) {
      console.error('Error fetching products:', err);
      setError('Failed to fetch products. Please try again later.');
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, search, category]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setCategory(''); // Clear category when performing a search
    setPage(0);
    setSearch(searchInput);
  };

  const handleCategoryChange = (e) => {
    const selectedCat = e.target.value;
    setSearch(''); // Clear search when selecting a category
    setSearchInput('');
    setPage(0);
    setCategory(selectedCat);
  };

  const handleClearFilters = () => {
    setSearch('');
    setSearchInput('');
    setCategory('');
    setPage(0);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      {/* Background glow ornaments */}
      <div className="absolute top-10 left-10 w-72 h-72 bg-primary-600/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute top-40 right-10 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-7xl mx-auto relative">
        {/* Page Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white">
            Discover Our <span className="text-primary-500 bg-clip-text text-transparent bg-gradient-to-r from-primary-400 to-indigo-400">Products</span>
          </h1>
          <p className="text-slate-400 mt-3 text-lg max-w-xl mx-auto">
            Find the best items handpicked for your lifestyle with fast delivery.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="bg-slate-900/60 backdrop-blur-md border border-slate-800 rounded-2xl p-6 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
          {/* Search form */}
          <form onSubmit={handleSearchSubmit} className="flex-grow max-w-lg relative">
            <div className="relative">
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search products by name..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-4 pr-12 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500/20 transition"
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-primary-600 hover:bg-primary-500 text-white rounded-lg transition"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>
            </div>
          </form>

          {/* Category Dropdown & Reset */}
          <div className="flex items-center gap-3">
            <select
              value={category}
              onChange={handleCategoryChange}
              className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-300 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500/20 transition cursor-pointer"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>

            {(search || category) && (
              <button
                onClick={handleClearFilters}
                className="border border-slate-800 hover:bg-slate-800 text-slate-300 px-4 py-3 rounded-xl text-sm font-semibold transition flex items-center gap-2"
              >
                Clear
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Content Display */}
        {loading ? (
          /* Loading Skeletons */
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 animate-pulse">
                <div className="bg-slate-950 aspect-square w-full rounded-lg"></div>
                <div className="h-4 bg-slate-850 rounded w-2/3"></div>
                <div className="h-3 bg-slate-850 rounded w-full"></div>
                <div className="h-3 bg-slate-850 rounded w-5/6"></div>
                <div className="flex justify-between items-center pt-3">
                  <div className="h-6 bg-slate-850 rounded w-1/4"></div>
                  <div className="h-8 bg-slate-850 rounded w-8"></div>
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-6 text-center text-red-400">
            {error}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-16 bg-slate-900/40 rounded-2xl border border-slate-800/80">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-slate-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
            <h3 className="text-xl font-bold text-white mb-2">No Products Found</h3>
            <p className="text-slate-400 text-sm mb-6 max-w-sm mx-auto">
              We couldn't find any products matching your selection. Try clearing filters or revising your query.
            </p>
            <button
              onClick={handleClearFilters}
              className="bg-primary-600 hover:bg-primary-500 text-white font-semibold px-6 py-2.5 rounded-xl transition shadow"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          /* Products Grid */
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-4 mt-12 pt-6 border-t border-slate-900">
                <button
                  onClick={() => setPage((prev) => Math.max(prev - 1, 0))}
                  disabled={page === 0}
                  className={`flex items-center gap-2 px-4 py-2 border rounded-xl text-sm font-semibold transition ${
                    page === 0
                      ? 'border-slate-800 text-slate-600 cursor-not-allowed'
                      : 'border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                  </svg>
                  Previous
                </button>
                
                <span className="text-sm font-medium text-slate-400">
                  Page <span className="text-white font-bold">{page + 1}</span> of{' '}
                  <span className="text-white font-bold">{totalPages}</span>
                </span>

                <button
                  onClick={() => setPage((prev) => Math.min(prev + 1, totalPages - 1))}
                  disabled={page === totalPages - 1}
                  className={`flex items-center gap-2 px-4 py-2 border rounded-xl text-sm font-semibold transition ${
                    page === totalPages - 1
                      ? 'border-slate-800 text-slate-600 cursor-not-allowed'
                      : 'border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  Next
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ProductList;
