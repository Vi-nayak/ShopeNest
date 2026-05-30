import React, { useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import axiosInstance from '../api/axiosInstance';

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

const Orders = () => {
  const { user } = useSelector((state) => state.auth);
  const location = useLocation();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [processingPaymentId, setProcessingPaymentId] = useState(null);

  const fetchMyOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axiosInstance.get('/orders/my-orders');
      // Sort orders by id descending (newest first)
      const sorted = (response.data || []).sort((a, b) => b.id - a.id);
      setOrders(sorted);
    } catch (err) {
      console.error('Error fetching orders:', err);
      setError('Failed to load orders. Please make sure the backend is active.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMyOrders();
  }, [fetchMyOrders]);

  // Handle payments
  const handlePayment = async (orderId) => {
    setProcessingPaymentId(orderId);
    try {
      // 1. Create Razorpay order on backend
      const response = await axiosInstance.post('/payments/create-order', null, {
        params: { shopnestOrderId: orderId }
      });
      const { razorpayOrderId, amount } = response.data; // amount is in paise

      // 2. Load Razorpay JS SDK
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        // If SDK fails to load (e.g. offline), offer mock payment simulation
        handleMockPayment(orderId, razorpayOrderId);
        return;
      }

      // 3. Open Razorpay Checkout Dialog
      const options = {
        key: 'rzp_test_dummykeyid', // Matches dummy properties in properties file
        amount: amount,
        currency: 'INR',
        name: 'ShopNest',
        description: `ShopNest Order #${orderId}`,
        order_id: razorpayOrderId,
        handler: async (paymentResponse) => {
          try {
            // Verify payment on backend
            await axiosInstance.post('/payments/verify', null, {
              params: {
                razorpayOrderId: paymentResponse.razorpay_order_id,
                razorpayPaymentId: paymentResponse.razorpay_payment_id,
                signature: paymentResponse.razorpay_signature
              }
            });
            alert('Payment successfully verified!');
            fetchMyOrders();
          } catch (verificationErr) {
            console.error('Payment verification failed:', verificationErr);
            alert('Payment verification failed on the backend. Please check details.');
          }
        },
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
        },
        theme: {
          color: '#0ea5e9'
        },
        modal: {
          ondismiss: () => {
            setProcessingPaymentId(null);
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error('Payment checkout failed initialization:', err);
      // Fallback checkout simulation for testing
      const backendMessage = err.response?.data?.message || '';
      if (backendMessage.includes('Razorpay') || err.message.includes('Network')) {
        const proceedMock = window.confirm(
          `Could not connect to Razorpay API (probably missing API Keys). Do you want to simulate a successful payment for Order #${orderId}?`
        );
        if (proceedMock) {
          handleMockPayment(orderId, `order_mock_${Date.now()}`);
          return;
        }
      } else {
        alert(err.response?.data?.message || 'Payment initialization failed.');
      }
      setProcessingPaymentId(null);
    }
  };

  const handleMockPayment = async (orderId, razorpayOrderId) => {
    try {
      // Simulate verifying payment via direct mock callback validation
      // Usually, in mock environment, signature is just a mock string. Let's send a mock verify payload.
      await axiosInstance.post('/payments/verify', null, {
        params: {
          razorpayOrderId: razorpayOrderId,
          razorpayPaymentId: `pay_mock_${Date.now()}`,
          signature: 'mock_signature_verification_success'
        }
      });
      alert('Mock payment simulated successfully!');
      fetchMyOrders();
    } catch (err) {
      console.error('Failed to execute mock verification:', err);
      // Force status update via custom dev hook or notify
      alert('Simulation failed. Make sure order is unpaid and server allows mock payments.');
    } finally {
      setProcessingPaymentId(null);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'CONFIRMED':
        return 'text-emerald-450 bg-emerald-500/10 border-emerald-500/20';
      case 'SHIPPED':
        return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
      case 'DELIVERED':
        return 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20';
      case 'PENDING':
        return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      case 'CANCELLED':
        return 'text-red-400 bg-red-500/10 border-red-500/20';
      default:
        return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      {/* Background glow ornaments */}
      <div className="absolute top-20 left-20 w-80 h-80 bg-primary-600/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-20 right-20 w-80 h-80 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-4xl mx-auto relative">
        <h1 className="text-3xl font-extrabold text-white tracking-tight mb-8">
          Your <span className="text-primary-500">Orders</span>
        </h1>

        {loading ? (
          <div className="space-y-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 h-48 animate-pulse"></div>
            ))}
          </div>
        ) : error ? (
          <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-6 text-center text-red-400">
            {error}
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-16 bg-slate-900/40 rounded-2xl border border-slate-800/80">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-slate-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
            </svg>
            <h3 className="text-xl font-bold text-white mb-2">No Orders Yet</h3>
            <p className="text-slate-400 text-sm mb-6 max-w-sm mx-auto">
              You haven't placed any orders yet. Visit the catalog to find items.
            </p>
            <Link
              to="/products"
              className="bg-primary-600 hover:bg-primary-500 text-white font-semibold px-6 py-2.5 rounded-xl transition shadow"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div key={order.id} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
                {/* Order Summary Header */}
                <div className="p-6 border-b border-slate-850 bg-slate-900/60 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex gap-6 text-sm">
                    <div>
                      <p className="text-slate-500 font-semibold uppercase text-[10px] tracking-wider">Order ID</p>
                      <p className="text-white font-bold">#SN-{order.id}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 font-semibold uppercase text-[10px] tracking-wider">Placed On</p>
                      <p className="text-slate-350">{new Date(order.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 font-semibold uppercase text-[10px] tracking-wider">Total Amount</p>
                      <p className="text-white font-extrabold">₹{order.totalAmount.toFixed(2)}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${getStatusColor(order.status)}`}>
                      {order.status}
                    </span>

                    {order.status === 'PENDING' && (
                      <button
                        onClick={() => handlePayment(order.id)}
                        disabled={processingPaymentId === order.id}
                        className="bg-primary-600 hover:bg-primary-500 text-white text-xs font-bold px-4 py-2 rounded-xl transition shadow flex items-center gap-2"
                      >
                        {processingPaymentId === order.id ? (
                          <svg className="animate-spin h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                          </svg>
                        ) : (
                          'Pay Now'
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {/* Order Items */}
                <div className="p-6 divide-y divide-slate-850">
                  {order.orderItems?.map((item) => (
                    <div key={item.id} className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-lg bg-slate-950 border border-slate-800 overflow-hidden flex-shrink-0">
                          <img
                            src={item.imageUrl || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3'}
                            alt={item.productName}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <p className="text-white text-sm font-bold line-clamp-1">{item.productName}</p>
                          <p className="text-slate-400 text-xs mt-0.5">Qty: {item.quantity} @ ₹{item.priceAtPurchase.toFixed(2)}</p>
                        </div>
                      </div>
                      <span className="text-slate-200 text-sm font-bold">₹{(item.priceAtPurchase * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                {/* Delivery Information Footer */}
                {order.shippingAddress && (
                  <div className="px-6 py-4 bg-slate-950/20 border-t border-slate-850 flex gap-2 text-xs">
                    <span className="text-slate-500 font-semibold uppercase tracking-wider">Ship To:</span>
                    <span className="text-slate-400 leading-relaxed">{order.shippingAddress}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;
