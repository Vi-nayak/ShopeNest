import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import RazorpayPayment from '../components/RazorpayPayment';

const OrderDetail = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Payment triggers inside detail
  const [processingPayment, setProcessingPayment] = useState(false);
  const [paymentDetails, setPaymentDetails] = useState(null);

  const fetchOrderDetail = async () => {
    try {
      const response = await axiosInstance.get(`/orders/${id}`);
      setOrder(response.data);
    } catch (err) {
      console.error('Error fetching order details:', err);
      setError(err.response?.data?.message || 'Failed to load order details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrderDetail();
  }, [id]);

  const handlePayNow = async () => {
    setProcessingPayment(true);
    try {
      const response = await axiosInstance.post('/payments/create-order', null, {
        params: { shopnestOrderId: id }
      });
      const { razorpayOrderId, amount } = response.data;
      setPaymentDetails({
        shopnestOrderId: id,
        razorpayOrderId: razorpayOrderId,
        amount: amount
      });
    } catch (err) {
      console.error(err);
      alert('Failed to initialize payment gateway.');
      setProcessingPayment(false);
    }
  };

  const handlePaymentSuccess = () => {
    setProcessingPayment(false);
    setPaymentDetails(null);
    fetchOrderDetail();
  };

  const handlePaymentFailure = () => {
    setProcessingPayment(false);
    setPaymentDetails(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <div className="h-8 w-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
        <div className="text-center bg-slate-900 border border-slate-800 rounded-2xl p-8 max-w-md w-full shadow-2xl">
          <h2 className="text-xl font-bold mb-2">Order Not Found</h2>
          <p className="text-slate-400 text-sm mb-6">{error || 'Order details could not be found.'}</p>
          <Link to="/orders" className="bg-primary-600 hover:bg-primary-500 px-6 py-2.5 rounded-xl font-semibold transition">
            Back to Orders
          </Link>
        </div>
      </div>
    );
  }

  const { status, totalAmount, shippingAddress, createdAt, orderItems } = order;
  const isPaid = status !== 'PENDING' && status !== 'CANCELLED';

  // Timeline Step Helper
  const timelineSteps = [
    { label: 'Placed', statusKey: 'PENDING', desc: 'Order submitted' },
    { label: 'Paid & Confirmed', statusKey: 'CONFIRMED', desc: 'Payment verified' },
    { label: 'Shipped', statusKey: 'SHIPPED', desc: 'In transit' },
    { label: 'Delivered', statusKey: 'DELIVERED', desc: 'Received by customer' }
  ];

  const getStepIndex = (currentStatus) => {
    if (currentStatus === 'CANCELLED') return -1;
    if (currentStatus === 'PENDING') return 0;
    if (currentStatus === 'CONFIRMED') return 1;
    if (currentStatus === 'SHIPPED') return 2;
    if (currentStatus === 'DELIVERED') return 3;
    return 0;
  };

  const activeStepIdx = getStepIndex(status);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto relative">
        {/* Back navigation */}
        <div className="mb-6">
          <Link to="/orders" className="inline-flex items-center text-slate-400 hover:text-white text-sm font-semibold transition gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Orders
          </Link>
        </div>

        {/* Order Header Cards */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-xl space-y-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-slate-850">
            <div>
              <h2 className="text-xl md:text-2xl font-extrabold text-white tracking-tight">Order Details</h2>
              <p className="text-slate-450 text-xs mt-1">
                Order ID: <span className="text-white font-bold">#SN-{id}</span> &bull; Placed: {new Date(createdAt).toLocaleDateString()}
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              {status === 'PENDING' && !processingPayment && (
                <button
                  onClick={handlePayNow}
                  className="bg-primary-600 hover:bg-primary-500 text-white text-xs font-bold px-4 py-2 rounded-xl transition shadow active:translate-y-0.5"
                >
                  Pay Now
                </button>
              )}
              <span className={`text-xs font-bold px-3 py-1 rounded-full border ${
                status === 'CONFIRMED'
                  ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
                  : status === 'PENDING'
                  ? 'text-amber-400 bg-amber-500/10 border-amber-500/20'
                  : status === 'SHIPPED'
                  ? 'text-blue-400 bg-blue-500/10 border-blue-500/20'
                  : 'text-red-400 bg-red-500/10 border-red-500/20'
              }`}>
                {status}
              </span>
            </div>
          </div>

          {/* Payment Modal Mount */}
          {processingPayment && paymentDetails && (
            <div className="p-6 border border-slate-800 bg-slate-950/40 rounded-2xl animate-fade-in">
              <div className="flex justify-between items-center mb-4">
                <span className="text-sm font-semibold text-slate-300">Complete Checkout Payment</span>
                <button
                  onClick={() => setProcessingPayment(false)}
                  className="text-xs text-red-400 hover:text-red-300 transition"
                >
                  Cancel
                </button>
              </div>
              <RazorpayPayment
                shopnestOrderId={paymentDetails.shopnestOrderId}
                razorpayOrderId={paymentDetails.razorpayOrderId}
                amount={paymentDetails.amount}
                onSuccess={handlePaymentSuccess}
                onFailure={handlePaymentFailure}
              />
            </div>
          )}

          {/* Order Timeline */}
          {status !== 'CANCELLED' && (
            <div className="py-4">
              <h3 className="text-slate-350 text-xs font-semibold uppercase tracking-wider mb-8">Order Progress</h3>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-6 relative">
                {timelineSteps.map((step, idx) => {
                  const isCompleted = idx <= activeStepIdx;
                  const isCurrent = idx === activeStepIdx;
                  return (
                    <div key={idx} className="flex sm:flex-col items-center sm:items-center text-center gap-4 sm:gap-2">
                      <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center font-bold text-xs shadow-md transition-all ${
                        isCompleted
                          ? 'bg-primary-600 border-primary-600 text-white ring-4 ring-primary-500/10'
                          : 'bg-slate-950 border-slate-800 text-slate-650'
                      }`}>
                        {isCompleted ? (
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                          </svg>
                        ) : (
                          idx + 1
                        )}
                      </div>
                      <div className="text-left sm:text-center">
                        <p className={`text-sm font-bold tracking-tight ${isCompleted ? 'text-white' : 'text-slate-500'}`}>
                          {step.label}
                        </p>
                        <p className="text-[10px] text-slate-500 leading-normal mt-0.5">{step.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Items & Shipping Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-slate-850 text-sm">
            {/* Items List */}
            <div className="md:col-span-2 space-y-4">
              <h3 className="text-slate-350 text-xs font-semibold uppercase tracking-wider">Items in Order</h3>
              <div className="divide-y divide-slate-850">
                {orderItems?.map((item) => (
                  <div key={item.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-white font-bold">{item.productName}</p>
                      <p className="text-slate-450 text-xs mt-0.5">Quantity: {item.quantity} @ ₹{item.priceAtPurchase.toFixed(2)}</p>
                    </div>
                    <span className="text-slate-200 font-extrabold">₹{(item.priceAtPurchase * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-slate-800 pt-4 flex justify-between font-bold">
                <span className="text-slate-450">Total Amount</span>
                <span className="text-white text-base">₹{totalAmount.toFixed(2)}</span>
              </div>
            </div>

            {/* Shipping & Payment Meta */}
            <div className="bg-slate-950/40 border border-slate-850 rounded-2xl p-6 space-y-6">
              <div>
                <h4 className="text-slate-500 text-[10px] uppercase font-bold tracking-wider mb-2">Shipping Address</h4>
                <p className="text-slate-300 text-xs leading-relaxed">{shippingAddress}</p>
              </div>

              <div>
                <h4 className="text-slate-500 text-[10px] uppercase font-bold tracking-wider mb-2">Payment Status</h4>
                <span className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-bold border uppercase tracking-wider ${
                  isPaid
                    ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
                    : 'text-amber-450 bg-amber-500/10 border-amber-500/20'
                }`}>
                  {isPaid ? 'Paid' : 'Unpaid'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
