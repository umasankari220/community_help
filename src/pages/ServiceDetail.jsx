import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiStar, FiUser, FiMapPin, FiArrowLeft, FiSend } from 'react-icons/fi';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { apiRequest } from '../lib/api';
import { useAuth } from '../auth/AuthContext';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&q=80&w=600';

function StarPicker({ value, onChange }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((s) => (
        <button key={s} type="button" onClick={() => onChange(s)}>
          <FiStar
            size={24}
            className={s <= value ? 'text-amber-400 fill-current' : 'text-gray-300'}
          />
        </button>
      ))}
    </div>
  );
}

export default function ServiceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const [service, setService] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loadingService, setLoadingService] = useState(true);
  const [loadingReviews, setLoadingReviews] = useState(true);

  // Review form
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');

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
    async function loadReviews() {
      setLoadingReviews(true);
      try {
        const res = await apiRequest(`/api/services/${id}/reviews`);
        setReviews(res?.data || []);
      } catch {
        setReviews([]);
      } finally {
        setLoadingReviews(false);
      }
    }
    loadService();
    loadReviews();
  }, [id]);

  const avgRating = reviews.length
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError('');
    setReviewSuccess('');
    if (!isAuthenticated) { setReviewError('Please log in to leave a review.'); return; }
    setSubmitting(true);
    try {
      const res = await apiRequest(`/api/services/${id}/reviews`, {
        method: 'POST',
        body: { rating, comment },
      });
      setReviews((prev) => [res.data, ...prev]);
      setComment('');
      setRating(5);
      setReviewSuccess('Review submitted!');
    } catch (e) {
      setReviewError(e?.message || 'Failed to submit review.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingService) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Navbar />
        <main className="flex-grow flex items-center justify-center text-gray-500">Loading…</main>
        <Footer />
      </div>
    );
  }

  if (!service) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Navbar />
        <main className="flex-grow flex flex-col items-center justify-center gap-4">
          <h2 className="text-2xl font-bold text-gray-900">Service not found</h2>
          <Link to="/search" className="text-blue-600 hover:underline flex items-center gap-2">
            <FiArrowLeft /> Back to Search
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const providerName = service.providerId?.name || 'Provider';

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      <main className="flex-grow max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        <Link to="/search" className="inline-flex items-center gap-2 text-gray-500 hover:text-blue-600 mb-6 font-medium">
          <FiArrowLeft /> Back to Services
        </Link>

        {/* Service Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-8"
        >
          <div className="h-64 relative">
            <img
              src={service.image || FALLBACK_IMAGE}
              alt={service.title}
              className="w-full h-full object-cover"
              onError={(e) => { e.target.src = FALLBACK_IMAGE; }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-6">
              <span className="bg-blue-600 text-white text-sm font-semibold px-3 py-1 rounded-full">
                {service.category}
              </span>
            </div>
          </div>

          <div className="p-8">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-4">
              <h1 className="text-3xl font-extrabold text-gray-900">{service.title}</h1>
              {service.price && (
                <span className="text-2xl font-bold text-green-600 shrink-0">{service.price}</span>
              )}
            </div>

            <p className="text-gray-600 mb-6">{service.description}</p>

            <div className="flex flex-wrap gap-6 text-sm text-gray-500 mb-8">
              <span className="flex items-center gap-1.5">
                <FiUser className="text-blue-500" /> {providerName}
              </span>
              {service.location && (
                <span className="flex items-center gap-1.5">
                  <FiMapPin className="text-blue-500" /> {service.location}
                </span>
              )}
              {avgRating && (
                <span className="flex items-center gap-1.5">
                  <FiStar className="text-amber-400 fill-current" />
                  {avgRating} ({reviews.length} review{reviews.length !== 1 ? 's' : ''})
                </span>
              )}
            </div>

            <button
              onClick={() => navigate(`/request/${service.id || service.id}`)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-3 rounded-xl transition-colors shadow-md"
            >
              Request This Service
            </button>
          </div>
        </motion.div>

        {/* Reviews Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Reviews {reviews.length > 0 && <span className="text-gray-400 font-normal text-lg">({reviews.length})</span>}
          </h2>

          {/* Submit Review — only for logged-in users */}
          {isAuthenticated && user?.role === 'user' && (
            <form onSubmit={handleReviewSubmit} className="mb-8 bg-gray-50 rounded-xl p-6 border border-gray-100">
              <h3 className="font-semibold text-gray-800 mb-4">Leave a Review</h3>

              {reviewError && (
                <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">{reviewError}</div>
              )}
              {reviewSuccess && (
                <div className="mb-4 text-sm text-green-700 bg-green-50 border border-green-200 rounded-xl px-4 py-3">{reviewSuccess}</div>
              )}

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Rating</label>
                <StarPicker value={rating} onChange={setRating} />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Comment</label>
                <textarea
                  required
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your experience…"
                  className="block w-full px-3 py-3 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500 resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2.5 rounded-xl transition-colors disabled:bg-blue-300"
              >
                <FiSend size={15} /> {submitting ? 'Submitting…' : 'Submit Review'}
              </button>
            </form>
          )}

          {/* Reviews List */}
          {loadingReviews ? (
            <p className="text-gray-500 text-sm">Loading reviews…</p>
          ) : reviews.length === 0 ? (
            <p className="text-gray-500 text-sm">No reviews yet. Be the first to review!</p>
          ) : (
            <div className="space-y-4">
              {reviews.map((review) => (
                <div key={review.id} className="border border-gray-100 rounded-xl p-5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-gray-800">
                      {review.userId?.name || 'User'}
                    </span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <FiStar
                          key={s}
                          size={14}
                          className={s <= review.rating ? 'text-amber-400 fill-current' : 'text-gray-200'}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-gray-600 text-sm">{review.comment}</p>
                  <p className="text-xs text-gray-400 mt-2">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
