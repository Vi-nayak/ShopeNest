import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import axiosInstance from '../api/axiosInstance';
import { clearCart } from '../redux/cartSlice';
import RazorpayPayment from '../components/RazorpayPayment';

const CheckoutPage = () => {
  const [cart, setCartData] = useState(null);
  const [loadingCart, setLoadingCart] = useState(true);
  const [shippingAddress, setShippingAddress] = useState('');
  
  // Order placement & payment state
  const [placingOrder, setPlacingOrder] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState(null);
  const [paymentDetails, setPaymentDetails] = useState(null); // { shopnestOrderId, razorpayOrderId, amount }
  const [paymentCompleted, setPaymentCompleted] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const fetchCartSummary = async () => {
    try {
      const response = await axiosInstance.get('/cart');
      setCartData(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch order summary.');
    } finally {
      setLoadingCart(false);
    }
  };

  useEffect(() => {
    fetchCartSummary();
  }, []);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!shippingAddress.trim()) {
      setError('Please enter a valid shipping address.');
      return;
    }

    setPlacingOrder(true);
    setError('');

    try {
      // 1. Submit order details to backend
      const orderResponse = await axiosInstance.post('/orders/place', {
        shippingAddress: shippingAddress.trim()
      });
      const order = orderResponse.data;
      setPlacedOrderId(order.id);

      // Clear local Redux cart store since order has been created
      dispatch(clearCart());

      // 2. Initialize payment details by calling backend create Razorpay order
      const paymentResponse = await axiosInstance.post('/payments/create-order', null, {
        params: { shopnestOrderId: order.id }
      });
      
      const { razorpayOrderId, amount } = paymentResponse.data;
      setPaymentDetails({
        shopnestOrderId: order.id,
        razorpayOrderId: razorpayOrderId,
        amount: amount
      });
    } catch (err) {
      console.error('Order placement failed:', err);
      setError(err.response?.data?.message || 'Failed to place order. Please try again.');
      setPlacingOrder(false);
    }
  };

  const handlePaymentSuccess = () => {
    setPaymentCompleted(true);
    setPlacingOrder(false);
  };

  const handlePaymentFailure = () => {
    setPlacingOrder(false);
    // Keep order placed state so they can retry payment in the orders screen
  };

  if (loadingCart) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <div className="h-8 w-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const items = cart?.items || [];
  const totalAmount = cart?.totalAmount || 0;

  if (items.length === 0 && !placedOrderId) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
        <div className="text-center bg-slate-900 border border-slate-800 p-8 rounded-2xl max-w-sm w-full">
          <h2 className="text-xl font-bold mb-2">No Items to Checkout</h2>
          <p className="text-slate-400 text-sm mb-6">Your cart is empty. Add products to place an order.</p>
          <Link to="/products" className="bg-primary-600 hover:bg-primary-500 px-6 py-2 rounded-xl text-sm font-semibold transition">
            Browse Catalog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="absolute top-20 left-20 w-80 h-80 bg-primary-600/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-20 right-20 w-80 h-80 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-4xl mx-auto relative">
        <h1 className="text-3xl font-extrabold text-white tracking-tight mb-8">
          Order <span className="text-primary-500">Checkout</span>
        </h1>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {!placedOrderId ? (
          /* Checkout Input Layout */
          <div className="flex flex-col md:flex-row gap-8">
            {/* Shipping Form */}
            <div className="w-full md:w-3/5 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
              <h2 className="text-white text-lg font-bold mb-4">Shipping Information</h2>
              <form onSubmit={handlePlaceOrder} className="space-y-6">
                <div>
                  <label className="block text-slate-350 text-xs font-semibold uppercase tracking-wider mb-2">
                    Delivery Address
                  </label>
                  <textarea
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    required
                    rows="4"
                    placeholder="Full street name, appt #, city, postal code, country"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500/20 transition text-sm resize-none"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={placingOrder}
                  className="w-full bg-primary-600 hover:bg-primary-500 text-white font-semibold py-3.5 rounded-xl shadow-lg transition text-sm active:translate-y-0.5 flex items-center justify-center gap-2"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  Place Order & Pay
                </button>
              </form>
            </div>

            {/* Summarized Checkout Items */}
            <div className="w-full md:w-2/5">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
                <h2 className="text-white text-lg font-bold mb-4">Order Summary</h2>
                <div className="divide-y divide-slate-850 max-h-60 overflow-y-auto mb-4 pr-1">
                  {items.map((item) => (
                    <div key={item.productId} className="py-3 flex justify-between gap-4 text-sm">
                      <div className="flex-grow">
                        <p className="text-white font-bold line-clamp-1">{item.productName}</p>
                        <p className="text-slate-400 text-xs mt-0.5">Qty: {item.quantity}</p>
                      </div>
                      <span className="text-slate-200 font-semibold">₹{item.subtotal.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-slate-800 pt-4 flex justify-between font-bold">
                  <span className="text-slate-450">Grand Total</span>
                  <span className="text-white text-lg">₹{totalAmount.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Post Order Confirmation & Razorpay Mount Panel */
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 max-w-lg mx-auto shadow-2xl text-center space-y-6">
            <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/20 text-emerald-450 rounded-full flex items-center justify-center mx-auto shadow-md">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Order Confirmed!</h2>
              <p className="text-slate-400 text-sm">
                Your order <span className="text-slate-200 font-bold">#SN-{placedOrderId}</span> was placed successfully.
              </p>
            </div>

            {!paymentCompleted ? (
              paymentDetails && (
                <div className="pt-4 border-t border-slate-850">
                  <p className="text-slate-450 text-xs mb-4">Please complete payment using the checkout overlay below.</p>
                  <RazorpayPayment
                    shopnestOrderId={paymentDetails.shopnestOrderId}
                    razorpayOrderId={paymentDetails.razorpayOrderId}
                    amount={paymentDetails.amount}
                    onSuccess={handlePaymentSuccess}
                    onFailure={handlePaymentFailure}
                  />
                </div>
              )
            ) : (
              /* Success Checkout Screens */
              <div className="pt-4 space-y-4">
                <p className="text-emerald-400 text-sm font-semibold">Payment processed and verified!</p>
                <div className="flex gap-4 max-w-xs mx-auto pt-2">
                  <button
                    onClick={() => navigate('/orders')}
                    className="w-full bg-primary-600 hover:bg-primary-500 text-white font-semibold py-3 rounded-xl transition text-sm shadow-md flex items-center justify-center gap-2"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                    View My Orders
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CheckoutPage;
