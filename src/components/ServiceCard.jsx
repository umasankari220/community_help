import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiStar, FiUser, FiArrowRight, FiMapPin } from 'react-icons/fi';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&q=80&w=600';

const ServiceCard = ({ service }) => {
  // Support both real API shape and dummy data shape
  const providerName = service.providerId?.name || service.provider || 'Provider';
  const image = service.image || FALLBACK_IMAGE;
  const rating = service.rating ?? null;
  const reviewCount = service.reviews ?? service.reviewCount ?? null;
  const price = service.price || null;

  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 flex flex-col h-full"
    >
      <div className="relative h-48 overflow-hidden">
        <img
          src={image}
          alt={service.title}
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
          onError={(e) => { e.target.src = FALLBACK_IMAGE; }}
        />
        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-semibold text-blue-600 shadow-sm">
          {service.category}
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-xl font-bold text-gray-900 line-clamp-1" title={service.title}>
            {service.title}
          </h3>
          {price && <span className="text-lg font-bold text-green-600 shrink-0 ml-2">{price}</span>}
        </div>

        <p className="text-gray-600 text-sm mb-3 line-clamp-2">{service.description}</p>

        {service.location && (
          <p className="text-xs text-gray-400 flex items-center gap-1 mb-3">
            <FiMapPin size={11} /> {service.location}
          </p>
        )}

        <div className="mt-auto pt-4 border-t border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="bg-blue-100 p-1.5 rounded-full text-blue-600">
                <FiUser size={14} />
              </div>
              <span className="text-sm font-medium text-gray-700">{providerName}</span>
            </div>
            {rating !== null ? (
              <div className="flex items-center gap-1 text-amber-500">
                <FiStar className="fill-current" size={14} />
                <span className="text-sm font-bold text-gray-700">{Number(rating).toFixed(1)}</span>
                {reviewCount !== null && (
                  <span className="text-xs text-gray-500">({reviewCount})</span>
                )}
              </div>
            ) : (
              <span className="text-xs text-gray-400">No reviews yet</span>
            )}
          </div>

          <Link
            to={`/service/${service.id || service.id}`}
            className="w-full flex items-center justify-center gap-2 bg-gray-50 hover:bg-blue-600 hover:text-white text-blue-600 py-2.5 rounded-xl font-medium transition-colors"
          >
            View & Request <FiArrowRight />
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default ServiceCard;
