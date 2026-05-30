import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import { updateQuantity, removeItem, clearCart } from '../redux/cartSlice';

const Cart = () => {
  const { items, totalAmount } = useSelector((state) => state.cart);
  const { isAuthenticated } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [shippingAddress, setShippingAddress] = useState('');
  const [ordering, setOrdering] = useState(false);
  const [error, setError] = useState('');

  const handleQuantityUpdate = async (productId, currentQty, increment) => {
    const nextQty = currentQty + increment;
    if (nextQty <= 0) return;

    dispatch(updateQuantity({ productId, quantity: nextQty }));

    if (isAuthenticated) {
      try {
        await axiosInstance.put('/cart/update', null, {
          params: { productId, quantity: nextQty }
        });
      } catch (err) {
        console.error('Failed to sync updated cart item with backend:', err);
      }
    }
  };

  const handleRemoveItem = async (productId) => {
    dispatch(removeItem(productId));

    if (isAuthenticated) {
      try {
        await axiosInstance.delete(`/cart/remove/${productId}`);
      } catch (err) {
        console.error('Failed to sync remove cart item with backend:', err);
      }
    }
  };

  const handleClearCart = async () => {
    dispatch(clearCart());

    if (isAuthenticated) {
      try {
        await axiosInstance.delete('/cart/clear');
      } catch (err) {
        console.error('Failed to sync clear cart with backend:', err);
      }
    }
  };

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (!shippingAddress.trim()) {
      setError('Please enter a valid shipping address.');
      return;
    }

    setOrdering(true);
    setError('');

    try {
      // 1. Send Order to backend
      const response = await axiosInstance.post('/orders/place', { shippingAddress });
      const order = response.data;

      // 2. Clear local cart
      dispatch(clearCart());

      // 3. Close Modal & Redirect to Orders
      setCheckoutModalOpen(false);
      navigate('/orders', { state: { newOrderId: order.id, justPlaced: true } });
    } catch (err) {
      console.error('Failed to place order:', err);
      setError(err.response?.data?.message || 'Failed to place the order. Please try again.');
    } finally {
      setOrdering(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
        <div className="text-center bg-slate-900 border border-slate-800 rounded-3xl p-10 max-w-md w-full shadow-2xl relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-slate-950 p-4 border border-slate-800 rounded-full shadow-lg">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold mt-4 mb-2 text-white">Your Cart is Empty</h2>
          <p className="text-slate-400 text-sm mb-8 leading-relaxed">
            Looks like you haven't added anything to your cart yet. Explore our products and find something you love!
          </p>
          <Link
            to="/products"
            className="w-full inline-block bg-primary-600 hover:bg-primary-500 text-white font-semibold py-3 rounded-xl shadow-lg transition active:translate-y-0.5 text-sm"
          >
            Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      {/* Background glow ornaments */}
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
                  className="text-xs text-red-400 hover:text-red-300 font-semibold transition"
                >
                  Clear All
                </button>
              </div>

              <div className="divide-y divide-slate-850">
                {items.map((item) => (
                  <div key={item.productId} className="p-6 flex items-center gap-4 sm:gap-6 hover:bg-slate-850/20 transition duration-150">
                    <img
                      src={item.imageUrl}
                      alt={item.productName}
                      className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-xl bg-slate-950 border border-slate-800"
                    />

                    <div className="flex-grow">
                      <h3 className="text-white text-sm sm:text-base font-bold line-clamp-1">{item.productName}</h3>
                      <p className="text-slate-400 text-xs sm:text-sm mt-0.5">₹{item.price.toFixed(2)} each</p>
                      
                      <button
                        onClick={() => handleRemoveItem(item.productId)}
                        className="text-slate-500 hover:text-red-400 text-xs mt-2 transition font-semibold"
                      >
                        Remove
                      </button>
                    </div>

                    <div className="flex flex-col items-end gap-3">
                      <div className="flex items-center bg-slate-950 border border-slate-850 rounded-lg overflow-hidden">
                        <button
                          onClick={() => handleQuantityUpdate(item.productId, item.quantity, -1)}
                          className="px-2.5 py-1 hover:bg-slate-850 text-slate-450 font-bold transition text-sm"
                        >
                          -
                        </button>
                        <span className="px-2 text-white font-bold text-xs min-w-[24px] text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => handleQuantityUpdate(item.productId, item.quantity, 1)}
                          className="px-2.5 py-1 hover:bg-slate-850 text-slate-455 font-bold transition text-sm"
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
                <div className="flex justify-between text-sm text-slate-400">
                  <span>Subtotal</span>
                  <span className="text-slate-200 font-semibold">₹{totalAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-slate-400">
                  <span>Shipping</span>
                  <span className="text-emerald-400 font-semibold">FREE</span>
                </div>
                <div className="border-t border-slate-800 pt-4 mt-4 flex justify-between">
                  <span className="text-white font-bold text-base">Total</span>
                  <span className="text-white font-extrabold text-xl">₹{totalAmount.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={() => {
                  if (isAuthenticated) {
                    setCheckoutModalOpen(true);
                  } else {
                    navigate('/login');
                  }
                }}
                className="w-full bg-primary-600 hover:bg-primary-500 text-white font-semibold py-3.5 rounded-xl shadow-lg hover:shadow-primary-500/20 transition mt-8 text-sm flex items-center justify-center gap-2 active:translate-y-0.5"
              >
                {isAuthenticated ? 'Proceed to Checkout' : 'Login to Checkout'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Checkout Modal Overlay */}
      {checkoutModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 max-w-md w-full shadow-2xl relative animate-scale-in">
            <button
              onClick={() => setCheckoutModalOpen(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-lg transition"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <h2 className="text-2xl font-bold text-white mb-2">Shipping Details</h2>
            <p className="text-slate-400 text-sm mb-6 leading-relaxed">
              Please enter the shipping address where you'd like your order to be delivered.
            </p>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg mb-6">
                {error}
              </div>
            )}

            <form onSubmit={handleCheckoutSubmit} className="space-y-6">
              <div>
                <label className="block text-slate-350 text-xs font-semibold uppercase tracking-wider mb-2">
                  Delivery Address
                </label>
                <textarea
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  rows="4"
                  required
                  placeholder="Street name, Appt #, City, Country, ZIP code"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500/20 transition text-sm resize-none"
                ></textarea>
              </div>

              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setCheckoutModalOpen(false)}
                  className="w-1/2 border border-slate-800 hover:bg-slate-850 text-slate-300 font-semibold py-3.5 rounded-xl text-sm transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={ordering}
                  className="w-1/2 bg-primary-600 hover:bg-primary-500 text-white font-semibold py-3.5 rounded-xl shadow-lg transition text-sm flex items-center justify-center"
                >
                  {ordering ? (
                    <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                  ) : (
                    'Place Order'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
