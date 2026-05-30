import React, { useState, useEffect } from 'react';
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

const RazorpayPayment = ({ shopnestOrderId, razorpayOrderId, amount, onSuccess, onFailure }) => {
  const { user } = useSelector((state) => state.auth);
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [statusType, setStatusType] = useState(''); // 'success', 'error', 'info'

  const startCheckout = async () => {
    setLoading(true);
    setStatusMessage('Loading payment window...');
    setStatusType('info');

    const scriptLoaded = await loadRazorpayScript();
    if (!scriptLoaded) {
      setLoading(false);
      // Fallback checkout simulation if script fails to load
      handleFallbackMockPayment();
      return;
    }

    try {
      const options = {
        key: 'rzp_test_dummykeyid', // Matches dummy properties in backend config
        amount: amount, // in paise
        currency: 'INR',
        name: 'ShopNest',
        description: `Order Payment for ShopNest #${shopnestOrderId}`,
        order_id: razorpayOrderId,
        handler: async (response) => {
          setLoading(true);
          setStatusMessage('Verifying payment details...');
          try {
            // Verify payment signature on backend
            await axiosInstance.post('/payments/verify', null, {
              params: {
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature
              }
            });

            setStatusMessage('Payment verified successfully!');
            setStatusType('success');
            setTimeout(() => {
              if (onSuccess) onSuccess(response);
            }, 1500);
          } catch (verificationErr) {
            console.error('Payment verification failed:', verificationErr);
            setStatusMessage('Payment verification failed. Please try again.');
            setStatusType('error');
            setLoading(false);
            if (onFailure) onFailure(verificationErr);
          }
        },
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
        },
        theme: {
          color: '#0ea5e9',
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
            setStatusMessage('Payment window closed by user.');
            setStatusType('error');
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error('Checkout launch error:', err);
      // Fallback checkout simulation if Razorpay returns error due to credentials
      handleFallbackMockPayment();
    }
  };

  const handleFallbackMockPayment = () => {
    const proceed = window.confirm(
      'Unable to open official Razorpay window (likely missing/invalid credentials). Would you like to simulate a successful payment for testing?'
    );

    if (proceed) {
      setLoading(true);
      setStatusMessage('Simulating payment validation...');
      setStatusType('info');

      setTimeout(async () => {
        try {
          // Trigger mock backend verify
          await axiosInstance.post('/payments/verify', null, {
            params: {
              razorpayOrderId: razorpayOrderId,
              razorpayPaymentId: `pay_mock_${Date.now()}`,
              signature: 'mock_signature_verification_success'
            }
          });

          setStatusMessage('Mock payment simulated successfully!');
          setStatusType('success');
          setTimeout(() => {
            if (onSuccess) onSuccess({ mock: true });
          }, 1500);
        } catch (err) {
          console.error(err);
          setStatusMessage('Simulation failed on the backend verification.');
          setStatusType('error');
          setLoading(false);
        }
      }, 1000);
    } else {
      setStatusMessage('Payment flow aborted.');
      setStatusType('error');
    }
  };

  useEffect(() => {
    // Automatically trigger checkout on mount
    startCheckout();
  }, [shopnestOrderId, razorpayOrderId]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl max-w-sm w-full mx-auto text-center space-y-4">
      <h3 className="text-white font-bold text-lg">Razorpay Payment Integration</h3>
      
      {statusMessage && (
        <div className={`p-4 rounded-xl border text-xs font-semibold ${
          statusType === 'success'
            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
            : statusType === 'error'
            ? 'bg-red-500/10 border-red-500/20 text-red-400'
            : 'bg-slate-850 border-slate-800 text-slate-350'
        }`}>
          {statusMessage}
        </div>
      )}

      <div className="pt-2">
        <button
          onClick={startCheckout}
          disabled={loading}
          className="w-full bg-primary-600 hover:bg-primary-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-semibold py-3 rounded-xl transition shadow active:translate-y-0.5 text-sm"
        >
          {loading ? 'Processing...' : 'Re-open Payment Screen'}
        </button>
      </div>
    </div>
  );
};

export default RazorpayPayment;
