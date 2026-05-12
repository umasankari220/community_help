import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FiClock, FiCheckCircle, FiXCircle } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../auth/AuthContext';
import { listRequests, formatRequestStatus, normalizeRequestStatus } from '../lib/requests';

const UserDashboard = () => {
  const { isAuthenticated, user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;
    async function load() {
      setIsLoading(true);
      setError('');
      try {
        if (!isAuthenticated) {
          setRequests([]);
          return;
        }
        // listRequests already normalizes the shape (service, date, status, etc.)
        const apiRequests = await listRequests();
        if (!isMounted) return;
        setRequests(apiRequests);
      } catch (e) {
        if (!isMounted) return;
        setError(e?.message || 'Failed to load your requests.');
        // Fallback to dummy data so UI still works during dev.
        setRequests(
          serviceRequests.map((r) => ({
            ...r,
            id: r.id,
            status: normalizeRequestStatus(r.status),
          }))
        );
      } finally {
        if (!isMounted) return;
        setIsLoading(false);
      }
    }
    load();
    return () => {
      isMounted = false;
    };
  }, [isAuthenticated]);

  // Backend already filters by the logged-in user — no extra filtering needed.
  const userRequests = requests;

  const getStatusIcon = (status) => {
    switch (normalizeRequestStatus(status)) {
      case 'pending': return <FiClock className="text-yellow-500" />;
      case 'accepted': return <FiCheckCircle className="text-blue-500" />;
      case 'completed': return <FiCheckCircle className="text-green-500" />;
      case 'rejected': return <FiXCircle className="text-red-500" />;
      default: return null;
    }
  };

  const getStatusColor = (status) => {
    switch (normalizeRequestStatus(status)) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'accepted': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      
      <main className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 mb-8 flex flex-col md:flex-row items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Welcome back, {user?.name || 'User'}!
              </h1>
              <p className="text-gray-600">Manage your service requests and find new providers.</p>
            </div>
            <div className="mt-6 md:mt-0 flex gap-4">
              <div className="bg-blue-50 px-6 py-4 rounded-xl text-center">
                <span className="block text-2xl font-bold text-blue-600">{userRequests.length}</span>
                <span className="text-sm text-gray-600 font-medium">Total Requests</span>
              </div>
              <div className="bg-green-50 px-6 py-4 rounded-xl text-center">
                <span className="block text-2xl font-bold text-green-600">
                  {userRequests.filter(r => normalizeRequestStatus(r.status) === 'completed').length}
                </span>
                <span className="text-sm text-gray-600 font-medium">Completed</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-100 bg-gray-50/50">
              <h2 className="text-xl font-bold text-gray-900">Your Service Requests</h2>
            </div>
            
            {error ? (
              <div className="p-6 text-sm text-red-700 bg-red-50 border-b border-red-100">{error}</div>
            ) : null}

            {isLoading ? (
              <div className="p-10 text-center text-gray-500">Loading your requests…</div>
            ) : userRequests.length > 0 ? (
              <div className="divide-y divide-gray-100">
                {userRequests.map((request) => (
                  <div key={request.id} className="p-6 hover:bg-gray-50 transition-colors flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">{request.service}</h3>
                      <p className="text-sm text-gray-500">Requested on: {new Date(request.date).toLocaleDateString()}</p>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1.5 ${getStatusColor(request.status)}`}>
                        {getStatusIcon(request.status)}
                        {formatRequestStatus(request.status)}
                      </span>
                      {normalizeRequestStatus(request.status) === 'accepted' && (
                        <Link
                          to={`/payment/${request.id}`}
                          className="text-white bg-blue-600 hover:bg-blue-700 text-sm font-medium px-3 py-1 rounded-lg transition-colors"
                        >
                          Pay now
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-10 text-center text-gray-500">
                You haven't made any service requests yet.
              </div>
            )}
          </div>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
};

export default UserDashboard;