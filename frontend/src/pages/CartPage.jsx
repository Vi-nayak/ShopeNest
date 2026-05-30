import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import axiosInstance from '../api/axiosInstance';
import { setCart } from '../redux/cartSlice';

const CartPage = () => {
  const [cart, setLocalCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const fetchCart = async () => {
    try {
      const response = await axiosInstance.get('/cart');
      setLocalCart(response.data);
      // Sync Redux store cart for Navbar count
      dispatch(setCart(response.data));
    } catch (err) {
      console.error('Error fetching cart:', err);
      setError('Failed to fetch your cart. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const handleUpdateQuantity = async (productId, currentQty, change) => {
    const nextQty = currentQty + change;
    if (nextQty <= 0) return;

    setActionLoadingId(productId);
    try {
      await axiosInstance.put('/cart/update', null, {
        params: { productId, quantity: nextQty }
      });
      await fetchCart();
    } catch (err) {
      console.error('Error updating item quantity:', err);
      alert('Failed to update item quantity.');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleRemoveItem = async (productId) => {
    if (!window.confirm('Remove this item from your cart?')) return;

    setActionLoadingId(productId);
    try {
      await axiosInstance.delete(`/cart/remove/${productId}`);
      await fetchCart();
    } catch (err) {
      console.error('Error removing item:', err);
      alert('Failed to remove item.');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleClearCart = async () => {
    if (!window.confirm('Are you sure you want to clear your cart?')) return;

    setLoading(true);
    try {
      await axiosInstance.delete('/cart/clear');
      await fetchCart();
    } catch (err) {
      console.error('Error clearing cart:', err);
      alert('Failed to clear cart.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <div className="space-y-4 text-center animate-pulse">
          <div className="h-12 w-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-slate-400 text-sm">Loading your cart...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
        <div className="text-center bg-slate-900 border border-slate-800 rounded-2xl p-8 max-w-md w-full">
          <h2 className="text-xl font-bold mb-2">Something went wrong</h2>
          <p className="text-slate-400 text-sm mb-6">{error}</p>
          <button
            onClick={fetchCart}
            className="bg-primary-600 hover:bg-primary-500 text-white px-6 py-2.5 rounded-xl font-semibold transition"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const items = cart?.items || [];
  const totalAmount = cart?.totalAmount || 0;

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
        <div className="text-center bg-slate-900 border border-slate-800 rounded-3xl p-10 max-w-md w-full shadow-2xl relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-slate-950 p-4 border border-slate-800 rounded-full shadow-lg">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-slate-450" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold mt-4 mb-2 text-white">Your Cart is Empty</h2>
          <p className="text-slate-400 text-sm mb-8 leading-relaxed font-medium">
            Looks like you haven't added anything to your online cart yet. Explore our products and find something you love!
          </p>
          <Link
            to="/products"
            className="w-full flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-500 text-white font-semibold py-3 rounded-xl shadow-lg transition active:translate-y-0.5 text-sm"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="absolute top-20 left-20 w-80 h-80 bg-primary-600/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-20 right-20 w-80 h-80 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-5xl mx-auto relative">
        <h1 className="text-3xl font-extrabold text-white tracking-tight mb-8">
          Shopping <span className="text-primary-500">Cart</span>
        </h1>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Cart Items List */}
          <div className="w-full lg:w-2/3 space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
              <div className="p-6 border-b border-slate-850 flex justify-between items-center bg-slate-900/60">
                <span className="text-sm font-semibold text-slate-300">Items ({items.length})</span>
                <button
                  onClick={handleClearCart}
                  className="text-xs text-red-400 hover:text-red-300 font-semibold transition flex items-center gap-1.5"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  Clear All
                </button>
              </div>

              <div className="divide-y divide-slate-850">
                {items.map((item) => (
                  <div key={item.productId} className="p-6 flex items-center gap-4 sm:gap-6 hover:bg-slate-850/10 transition duration-150 relative">
                    {actionLoadingId === item.productId && (
                      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center rounded-xl">
                        <div className="h-5 w-5 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                      </div>
                    )}
                    <img
                      src={item.imageUrl || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&auto=format&fit=crop&q=60'}
                      alt={item.productName}
                      className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-xl bg-slate-950 border border-slate-800"
                    />

                    <div className="flex-grow">
                      <h3 className="text-white text-sm sm:text-base font-bold line-clamp-1">{item.productName}</h3>
                      <p className="text-slate-400 text-xs sm:text-sm mt-0.5">₹{item.price.toFixed(2)} each</p>
                      
                      <button
                        onClick={() => handleRemoveItem(item.productId)}
                        className="text-slate-500 hover:text-red-400 text-xs mt-2 transition font-semibold flex items-center gap-1"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        Remove
                      </button>
                    </div>

                    <div className="flex flex-col items-end gap-3 font-medium">
                      <div className="flex items-center bg-slate-950 border border-slate-850 rounded-lg overflow-hidden">
                        <button
                          onClick={() => handleUpdateQuantity(item.productId, item.quantity, -1)}
                          className="px-2.5 py-1 hover:bg-slate-850 text-slate-400 font-bold transition text-sm"
                          disabled={item.quantity <= 1}
                        >
                          -
                        </button>
                        <span className="px-2 text-white font-bold text-xs min-w-[24px] text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => handleUpdateQuantity(item.productId, item.quantity, 1)}
                          className="px-2.5 py-1 hover:bg-slate-850 text-slate-400 font-bold transition text-sm"
                        >
                          +
                        </button>
                      </div>
                      <span className="text-white text-sm sm:text-base font-extrabold">₹{(item.subtotal || item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Cart Summary */}
          <div className="w-full lg:w-1/3">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl sticky top-24">
              <h2 className="text-white text-lg font-bold mb-6">Order Summary</h2>

              <div className="space-y-4">
                <div className="flex justify-between text-sm text-slate-450">
                  <span>Subtotal</span>
                  <span className="text-slate-200 font-semibold">₹{totalAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-slate-450">
                  <span>Shipping</span>
                  <span className="text-emerald-450 font-semibold">FREE</span>
                </div>
                <div className="border-t border-slate-800 pt-4 mt-4 flex justify-between">
                  <span className="text-white font-bold text-base">Total</span>
                  <span className="text-white font-extrabold text-xl">₹{totalAmount.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={() => navigate('/checkout')}
                className="w-full bg-primary-600 hover:bg-primary-500 text-white font-semibold py-3.5 rounded-xl shadow-lg hover:shadow-primary-500/20 transition mt-8 text-sm flex items-center justify-center gap-2 active:translate-y-0.5"
              >
                Proceed to Checkout
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
