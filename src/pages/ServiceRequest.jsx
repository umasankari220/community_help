import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowLeft, FiMessageSquare, FiCheckCircle } from 'react-icons/fi';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { apiRequest } from '../lib/api';
import { useAuth } from '../auth/AuthContext';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&q=80&w=600';

const ServiceRequest = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const [service, setService] = useState(null);
  const [loadingService, setLoadingService] = useState(true);
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [createdRequestId, setCreatedRequestId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadService() {
      setLoadingService(true);
      try {
        const res = await apiRequest(`/api/services/${id}`);
        setService(res?.data || null);
      } catch {
        setService(null);
      } finally {
        setLoadingService(false);
      }
    }
    if (id) loadService();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const res = await apiRequest('/api/requests', {
        method: 'POST',
        body: { serviceId: id, description },
      });
      setCreatedRequestId(res?.data?.id || null);
      setSubmitted(true);
    } catch (e) {
      setError(e?.message || 'Failed to submit request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingService) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Navbar />
        <main className="flex-grow flex items-center justify-center text-gray-500">Loading service…</main>
        <Footer />
      </div>
    );
  }

  if (!service) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50 items-center justify-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Service Not Found</h2>
        <Link to="/search" className="text-blue-600 hover:underline flex items-center gap-2">
          <FiArrowLeft /> Back to Search
        </Link>
      </div>
    );
  }

  const providerName = service.User?.name || service.providerId?.name || 'Provider';

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      <main className="flex-grow py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="mb-8">
          <Link to={`/service/${id}`} className="inline-flex items-center gap-2 text-gray-600 hover:text-blue-600 font-medium transition-colors">
            <FiArrowLeft /> Back to Service
          </Link>
        </div>

        {submitted ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-2xl mx-auto bg-white p-12 rounded-3xl shadow-xl text-center border border-green-100"
          >
            <div className="w-24 h-24 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <FiCheckCircle size={48} />
            </div>
            <h2 className="text-3xl font-extrabold text-gray-900 mb-4">Request Sent Successfully!</h2>
            <p className="text-lg text-gray-600 mb-8">
              Your request for <span className="font-semibold text-gray-900">{service.title}</span> has been sent to {providerName}. They will review and accept shortly.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => navigate('/dashboard')}
                className="inline-flex justify-center items-center px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-md transition-colors"
              >
                Go to Dashboard
              </button>
              <button
                onClick={() => navigate('/search')}
                className="inline-flex justify-center items-center px-6 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-900 font-bold transition-colors"
              >
                Browse More Services
              </button>
            </div>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {/* Service Summary */}
            <div className="lg:col-span-1">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden sticky top-24"
              >
                <div className="h-48 relative">
                  <img
                    src={service.image || FALLBACK_IMAGE}
                    alt={service.title}
                    className="w-full h-full object-cover"
                    onError={(e) => { e.target.src = FALLBACK_IMAGE; }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-6">
                    <span className="text-white font-bold bg-blue-600 px-3 py-1 rounded-full text-sm shadow-md">
                      {service.category}
                    </span>
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{service.title}</h3>
                  <p className="text-gray-600 mb-6">{service.description}</p>
                  <div className="space-y-4 border-t border-gray-100 pt-6">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-500 font-medium">Provider</span>
                      <span className="font-bold text-gray-900">{providerName}</span>
                    </div>
                    {service.price && (
                      <div className="flex justify-between items-center">
                        <span className="text-gray-500 font-medium">Rate</span>
                        <span className="font-bold text-green-600 text-lg">{service.price}</span>
                      </div>
                    )}
                    {service.location && (
                      <div className="flex justify-between items-center">
                        <span className="text-gray-500 font-medium">Location</span>
                        <span className="font-bold text-gray-900">{service.location}</span>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Request Form */}
            <div className="lg:col-span-2">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8"
              >
                <h2 className="text-3xl font-bold text-gray-900 mb-8 pb-4 border-b border-gray-100">
                  Request Service
                </h2>

                {!isAuthenticated && (
                  <div className="mb-6 rounded-xl border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm text-yellow-800">
                    You need to <Link to="/login" className="font-semibold underline">log in</Link> to request a service.
                  </div>
                )}

                {error && (
                  <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Describe your issue or requirements
                    </label>
                    <div className="relative">
                      <div className="absolute top-3 left-3 pointer-events-none">
                        <FiMessageSquare className="text-gray-400" />
                      </div>
                      <textarea
                        rows="5"
                        required
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Describe your issue or specific requirements in detail…"
                        className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
                      />
                    </div>
                  </div>

                  <div className="pt-6 border-t border-gray-100">
                    <button
                      type="submit"
                      disabled={submitting || !isAuthenticated}
                      className="w-full flex justify-center py-4 px-4 border border-transparent rounded-xl shadow-lg text-lg font-bold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all hover:-translate-y-1 disabled:bg-blue-300 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                    >
                      {submitting ? 'Submitting…' : 'Confirm Request'}
                    </button>
                    <p className="text-center text-sm text-gray-500 mt-4">
                      You won't be charged until the provider accepts and completes the service.
                    </p>
                  </div>
                </form>
              </motion.div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default ServiceRequest;