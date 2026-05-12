import React, { useMemo, useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { FiCheckCircle, FiLock } from 'react-icons/fi';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { apiRequest } from '../lib/api';
import { useAuth } from '../auth/AuthContext';

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function Payment() {
  const { requestId } = useParams();
  const { isAuthenticated, user } = useAuth();

  const [requestDetails, setRequestDetails] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  // Fetch request details on mount
  useEffect(() => {
    async function fetchRequest() {
      if (!requestId) return;
      try {
        // The getRequests controller handles getting requests. But there is no getRequestById.
        // It's fine, we can just send the payment.
        // However, to show the amount, we can extract it from the requests list if needed.
        const res = await apiRequest('/api/requests');
        const reqDetail = res.data.find(r => String(r.id) === String(requestId));
        if (reqDetail) {
          setRequestDetails(reqDetail);
        }
      } catch (e) {
        console.error(e);
      }
    }
    fetchRequest();
  }, [requestId, isAuthenticated]);

  const displayPrice = useMemo(() => {
    if (!requestDetails?.Service?.price) return '0';
    const match = String(requestDetails.Service.price).match(/[\d.]+/);
    return match ? match[0] : '0';
  }, [requestDetails]);

  const startPayment = async () => {
    setIsLoading(true);
    setError('');
    setStatus('');

    try {
      const keyId = String(import.meta.env.VITE_RAZORPAY_KEY_ID || '').trim();

      if (!keyId || !keyId.startsWith('rzp_')) {
        throw new Error('Razorpay key not configured. Set VITE_RAZORPAY_KEY_ID in .env and restart the dev server.');
      }

      const ok = await loadRazorpayScript();
      if (!ok) throw new Error('Failed to load Razorpay script. Check your internet connection.');

      const orderRes = await apiRequest('/api/payments/order', {
        method: 'POST',
        body: { currency: 'INR', requestId: requestId },
      });

      const order = orderRes?.data;
      if (!order?.orderId) throw new Error('Could not create payment order. Please try again.');

      const rzp = new window.Razorpay({
        key: keyId,
        amount: order.amount,
        currency: order.currency,
        name: 'CommunityHelp',
        description: 'Service Payment',
        orderid: order.orderId,
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
        },
        notes: { requestId: requestId || '' },
        theme: { color: '#2563eb' },
        handler: async (response) => {
          try {
            setStatus('verifying');
            await apiRequest('/api/payments/verify', {
              method: 'POST',
              body: response,
            });
            setStatus('success');
          } catch (e) {
            setError(e?.message || 'Payment verification failed.');
          }
        },
        modal: {
          ondismiss: () => setStatus('cancelled'),
        },
      });

      rzp.open();
    } catch (e) {
      setError(e?.message || 'Payment failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (status === 'success') {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Navbar />
        <main className="flex-grow flex items-center justify-center px-4">
          <div className="bg-white rounded-3xl shadow-xl border border-green-100 p-12 max-w-md w-full text-center">
            <div className="w-20 h-20 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <FiCheckCircle size={40} />
            </div>
            <h2 className="text-2xl font-extrabold text-gray-900 mb-2">Payment Successful!</h2>
            <p className="text-gray-500 mb-6">Your payment has been verified and recorded.</p>
            <a
              href="/dashboard"
              className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-3 rounded-xl transition-colors"
            >
              Go to Dashboard
            </a>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      <main className="flex-grow max-w-lg mx-auto w-full px-4 sm:px-6 py-10">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-6 text-white">
            <h1 className="text-2xl font-bold mb-1">Complete Payment</h1>
            <p className="text-blue-100 text-sm flex items-center gap-1.5">
              <FiLock size={13} /> Secured by Razorpay
            </p>
          </div>

          <div className="p-8 space-y-6">
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {status === 'cancelled' && !error && (
              <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-600">
                Payment was cancelled. You can try again below.
              </div>
            )}

            {status === 'verifying' && (
              <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700 flex items-center gap-2">
                <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-blue-300 border-t-blue-600" />
                Verifying your payment…
              </div>
            )}

            {requestId && (
              <div className="bg-gray-50 rounded-xl px-4 py-3 text-sm text-gray-600">
                <span className="font-medium text-gray-800">Request ID:</span> {requestId}
              </div>
            )}

            {requestDetails && (
              <div className="bg-gray-50 rounded-xl px-4 py-3 text-sm text-gray-600 mt-2">
                <p><span className="font-medium text-gray-800">Service:</span> {requestDetails.Service?.title}</p>
                <p><span className="font-medium text-gray-800">Price:</span> ₹{displayPrice}</p>
              </div>
            )}

            <button
              onClick={startPayment}
              disabled={isLoading || !requestId}
              className="w-full flex justify-center items-center gap-2 py-3.5 px-4 rounded-xl text-base font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed transition-colors shadow-md mt-6"
            >
              {isLoading ? (
                <>
                  <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Preparing…
                </>
              ) : (
                <>
                  <FiLock size={15} />
                  Pay ₹{displayPrice || '...'} with Razorpay
                </>
              )}
            </button>

            <p className="text-center text-xs text-gray-400">
              UPI · Cards · Net Banking · Wallets — all supported
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
