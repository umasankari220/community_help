import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { FiCheck, FiX, FiClock, FiStar, FiPlus, FiTrash2, FiImage, FiUser, FiLock, FiSave, FiCheckCircle, FiBriefcase, FiDollarSign, FiActivity } from 'react-icons/fi';
import Sidebar from '../components/Sidebar';
import { serviceRequests } from '../data/dummyData';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { formatRequestStatus, listRequests, normalizeRequestStatus, updateRequestStatus } from '../lib/requests';
import { apiRequest } from '../lib/api';

const CATEGORIES = ['Plumbing', 'Electrical', 'Cleaning', 'Carpentry', 'Painting', 'Gardening'];

// ─── Provider Overview ────────────────────────────────────────────────────────
function ProviderOverview() {
  const { isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState('all');
  const [requests, setRequests] = useState(() =>
    serviceRequests
      .filter((r) => r.status === 'Pending' || r.status === 'Accepted')
      .map((r) => ({ ...r, status: normalizeRequestStatus(r.status) }))
  );
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [error, setError] = useState('');

  const filteredRequests = useMemo(() => {
    if (activeTab === 'pending') return requests.filter((r) => normalizeRequestStatus(r.status) === 'pending');
    if (activeTab === 'accepted') return requests.filter((r) => normalizeRequestStatus(r.status) === 'accepted');
    if (activeTab === 'completed') return requests.filter((r) => normalizeRequestStatus(r.status) === 'completed');
    return requests;
  }, [requests, activeTab]);

  useEffect(() => {
    let isMounted = true;
    async function load() {
      setIsLoading(true);
      setError('');
      try {
        if (!isAuthenticated) { setIsLoading(false); return; }
        // listRequests already normalizes the shape (user, service, date, status)
        const apiRequests = await listRequests();
        if (!isMounted) return;
        setRequests(apiRequests);
      } catch (e) {
        if (!isMounted) return;
        setError(e?.message || 'Failed to load requests.');
      } finally {
        if (!isMounted) return;
        setIsLoading(false);
      }
    }
    load();
    return () => { isMounted = false; };
  }, [isAuthenticated]);

  const handleAction = async (request, nextStatus) => {
    const requestId = request?.id;
    const normalized = normalizeRequestStatus(nextStatus);
    // Optimistic update
    setRequests((prev) => prev.map((r) => (r.id === requestId ? { ...r, status: normalized } : r)));
    if (!requestId || !isAuthenticated) return;
    setActionLoadingId(requestId);
    try {
      const updated = await updateRequestStatus({ requestId, status: normalized });
      if (updated) {
        setRequests((prev) => prev.map((r) => (r.id === requestId ? { ...r, ...updated } : r)));
      }
    } catch (e) {
      // Revert on error
      setRequests((prev) => prev.map((r) => (r.id === requestId ? { ...r, status: normalizeRequestStatus(request.status) } : r)));
      setError(e?.message || 'Failed to update request.');
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Provider Dashboard</h1>
        <p className="text-gray-600">Manage your service requests.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {[
          { label: 'New Requests', value: requests.filter((r) => normalizeRequestStatus(r.status) === 'pending').length, color: 'text-blue-600' },
          { label: 'Upcoming Jobs', value: requests.filter((r) => normalizeRequestStatus(r.status) === 'accepted').length, color: 'text-green-600' },
          { label: 'Completed', value: requests.filter((r) => normalizeRequestStatus(r.status) === 'completed').length, color: 'text-purple-600' },
        ].map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-gray-500 font-medium mb-2">{stat.label}</h3>
            <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <h2 className="text-xl font-bold text-gray-900">Service Requests</h2>
          <div className="flex gap-2">
            {['all', 'pending', 'accepted', 'completed'].map((tab) => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className={`text-sm px-3 py-1 rounded-lg font-medium transition-colors capitalize ${activeTab === tab ? 'bg-blue-100 text-blue-700' : 'hover:bg-gray-100 text-gray-600'}`}>
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-gray-100">
          {error && <div className="p-6 text-sm text-red-700 bg-red-50">{error}</div>}
          {isLoading ? (
            <div className="p-12 text-center text-gray-500">Loading requests…</div>
          ) : filteredRequests.length > 0 ? filteredRequests.map((request) => (
            <div key={request.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="text-lg font-bold text-gray-900">{request.user}</h3>
                    {normalizeRequestStatus(request.status) === 'pending' && (
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 flex items-center gap-1">
                        <FiClock size={12} /> New
                      </span>
                    )}
                  </div>
                  <p className="text-gray-600 font-medium">{request.service}</p>
                  <p className="text-sm text-gray-500 mt-1">{new Date(request.date).toLocaleDateString()}</p>
                </div>
                <div className="flex gap-3">
                  {normalizeRequestStatus(request.status) === 'pending' ? (
                    <>
                      <button disabled={actionLoadingId === request.id} onClick={() => handleAction(request, 'accepted')}
                        className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl font-medium transition-colors">
                        <FiCheck /> Accept
                      </button>
                      <button disabled={actionLoadingId === request.id} onClick={() => handleAction(request, 'rejected')}
                        className="flex items-center gap-2 px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl font-medium transition-colors">
                        <FiX /> Decline
                      </button>
                    </>
                  ) : normalizeRequestStatus(request.status) === 'accepted' ? (
                    <>
                      <span className="px-4 py-2 bg-blue-50 text-blue-700 rounded-xl font-medium flex items-center gap-2">
                        <FiCheck /> Accepted
                      </span>
                      <button
                        disabled={actionLoadingId === request.id}
                        onClick={() => handleAction(request, 'completed')}
                        className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium transition-colors disabled:opacity-50"
                      >
                        <FiStar size={15} /> Mark Complete
                      </button>
                    </>
                  ) : (
                    <span className={`px-4 py-2 rounded-xl font-medium flex items-center gap-2 ${
                      normalizeRequestStatus(request.status) === 'completed'
                        ? 'bg-purple-50 text-purple-700'
                        : 'bg-red-50 text-red-700'
                    }`}>
                      <FiCheck /> {formatRequestStatus(request.status)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          )) : (
            <div className="p-12 text-center text-gray-500">No requests in this tab.</div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Provider Services ────────────────────────────────────────────────────────
function ProviderServices() {
  const { isAuthenticated } = useAuth();
  const [services, setServices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [form, setForm] = useState({
    title: '', category: CATEGORIES[0], description: '',
    location: '', price: '', image: '', imageFile: null,
  });
  const [imagePreview, setImagePreview] = useState('');

  useEffect(() => {
    if (!isAuthenticated) return;
    let isMounted = true;
    async function load() {
      setIsLoading(true);
      try {
        const res = await apiRequest('/api/services/my');
        if (isMounted) setServices(res?.data || []);
      } catch (e) {
        if (isMounted) setError(e?.message || 'Failed to load services.');
        if (isMounted) setServices([]);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }
    load();
    return () => { isMounted = false; };
  }, [isAuthenticated]);

  async function loadServices() {
    setIsLoading(true);
    try {
      const res = await apiRequest('/api/services/my');
      setServices(res?.data || []);
    } catch {
      setServices([]);
    } finally {
      setIsLoading(false);
    }
  }

  const handleImageFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setImagePreview(ev.target.result);
      setForm((f) => ({ ...f, imageFile: file, image: '' }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', form.title);
      formData.append('category', form.category);
      formData.append('description', form.description);
      formData.append('location', form.location);
      formData.append('price', form.price);
      if (form.imageFile) {
        formData.append('image', form.imageFile);
      } else if (form.image) {
        formData.append('image', form.image);
      }

      await apiRequest('/api/services', {
        method: 'POST',
        body: formData,
      });
      setForm({ title: '', category: CATEGORIES[0], description: '', location: '', price: '', image: '', imageFile: null });
      setImagePreview('');
      setShowForm(false);
      setSuccess('Service published successfully! It is now visible in Find Services.');
      // Reload from API to get fresh populated data
      const res = await apiRequest('/api/services/my');
      setServices(res?.data || []);
    } catch (e) {
      setError(e?.message || 'Failed to add service.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this service?')) return;
    setError('');
    try {
      await apiRequest(`/api/services/${id}`, { method: 'DELETE' });
      setServices((prev) => prev.filter((s) => String(s.id || s.id) !== String(id)));
    } catch (e) {
      setError(e?.message || 'Failed to delete service.');
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Services</h1>
          <p className="text-gray-600">Add and manage your service listings.</p>
        </div>
        <button onClick={() => { setShowForm((v) => !v); setError(''); setSuccess(''); }}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2.5 rounded-xl transition-colors shadow-md">
          <FiPlus /> {showForm ? 'Cancel' : 'Add Service'}
        </button>
      </div>

      {success && <div className="mb-6 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">{success}</div>}
      {error && <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      {/* Add Service Form */}
      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6">New Service Listing</h2>
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Cover Image Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Cover Image</label>
              <div className="flex items-start gap-4">
                <label className="flex flex-col items-center justify-center w-40 h-28 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors">
                  {imagePreview ? (
                    <img src={imagePreview} alt="preview" className="w-full h-full object-cover rounded-xl" />
                  ) : (
                    <>
                      <FiImage size={28} className="text-gray-400 mb-1" />
                      <span className="text-xs text-gray-400">Upload Image</span>
                    </>
                  )}
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageFile} />
                </label>
                <div className="flex-1">
                  <p className="text-xs text-gray-500 mb-2">Or paste an image URL:</p>
                  <input
                    type="url"
                    value={form.image.startsWith('data:') ? '' : form.image}
                    onChange={(e) => { setForm((f) => ({ ...f, image: e.target.value })); setImagePreview(e.target.value); }}
                    placeholder="https://example.com/image.jpg"
                    className="block w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Service Title</label>
              <input required value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="e.g. Expert Plumbing Repairs"
                className="block w-full px-3 py-3 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500" />
            </div>

            {/* Category + Price */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select required value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                  className="block w-full px-3 py-3 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500 bg-white">
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Price</label>
                <input required value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                  placeholder="e.g. ₹500/hr or $50/hr"
                  className="block w-full px-3 py-3 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500" />
              </div>
            </div>

            {/* Location */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
              <input required value={form.location} onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                placeholder="e.g. Chennai, Tamil Nadu"
                className="block w-full px-3 py-3 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500" />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea required rows={4} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="Describe your service in detail…"
                className="block w-full px-3 py-3 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500 resize-none" />
            </div>

            <button type="submit" disabled={submitting}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors disabled:bg-blue-300">
              {submitting ? 'Publishing…' : 'Publish Service'}
            </button>
          </form>
        </motion.div>
      )}

      {/* Services List */}
      {isLoading ? (
        <div className="text-center py-12 text-gray-500">Loading your services…</div>
      ) : services.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center text-gray-500">
          You haven't added any services yet. Click "Add Service" to get started.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {services.map((service) => (
            <div key={service.id || service.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
              <div className="h-40 relative">
                <img
                  src={service.image || 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&q=80&w=600'}
                  alt={service.title}
                  className="w-full h-full object-cover"
                  onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&q=80&w=600'; }}
                />
                <span className="absolute top-3 left-3 bg-blue-600 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
                  {service.category}
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-1">
                  <h3 className="font-bold text-gray-900">{service.title}</h3>
                  {service.price && <span className="text-green-600 font-semibold text-sm">{service.price}</span>}
                </div>
                <p className="text-gray-500 text-sm line-clamp-2 mb-4">{service.description}</p>
                <div className="mt-auto flex justify-end">
                  <button onClick={() => handleDelete(service.id || service.id)}
                    className="flex items-center gap-1.5 text-sm text-red-500 hover:text-red-700 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors">
                    <FiTrash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Provider Settings ────────────────────────────────────────────────────────
function ProviderSettings() {
  const { user, bootstrap } = useAuth();

  const [profile, setProfile] = useState({ name: '', email: '', location: '' });
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');

  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      setProfile({ name: user.name || '', email: user.email || '', location: user.location || '' });
    }
  }, [user]);

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await apiRequest('/api/users/my-stats');
        if (res.success) setStats(res.data);
      } catch {
        setStats(null);
      } finally {
        setStatsLoading(false);
      }
    }
    fetchStats();
  }, []);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileError('');
    setProfileSuccess('');
    setProfileLoading(true);
    try {
      await apiRequest('/api/users/profile', { method: 'PUT', body: profile });
      await bootstrap();
      setProfileSuccess('Profile updated successfully.');
    } catch (err) {
      setProfileError(err?.message || 'Failed to update profile.');
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');
    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }
    setPasswordLoading(true);
    try {
      await apiRequest('/api/users/password', {
        method: 'PUT',
        body: { currentPassword: passwords.currentPassword, newPassword: passwords.newPassword },
      });
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setPasswordSuccess('Password changed successfully.');
    } catch (err) {
      setPasswordError(err?.message || 'Failed to change password.');
    } finally {
      setPasswordLoading(false);
    }
  };

  const statCards = [
    { label: 'Services Listed', value: stats?.totalServices ?? '—', icon: <FiBriefcase size={20} />, color: 'bg-blue-100 text-blue-600' },
    { label: 'Total Requests', value: stats?.totalRequests ?? '—', icon: <FiActivity size={20} />, color: 'bg-yellow-100 text-yellow-600' },
    { label: 'Completed Jobs', value: stats?.completedJobs ?? '—', icon: <FiCheckCircle size={20} />, color: 'bg-green-100 text-green-600' },
    { label: 'Total Earnings', value: stats ? `₹${stats.totalEarnings.toLocaleString()}` : '—', icon: <FiDollarSign size={20} />, color: 'bg-purple-100 text-purple-600' },
  ];

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Settings</h1>
        <p className="text-gray-600">Manage your provider account and view your performance.</p>
      </div>

      {/* Account Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {statCards.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex flex-col gap-2"
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${s.color}`}>
              {s.icon}
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {statsLoading ? <span className="inline-block h-5 w-12 bg-gray-100 rounded animate-pulse" /> : s.value}
            </p>
            <p className="text-xs text-gray-500 font-medium">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Profile Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6"
      >
        <div className="px-6 py-5 border-b border-gray-100 bg-gray-50/50 flex items-center gap-3">
          <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
            <FiUser size={18} />
          </div>
          <h2 className="text-lg font-bold text-gray-900">Profile Information</h2>
        </div>
        <form onSubmit={handleProfileSubmit} className="p-6 space-y-5">
          {profileError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{profileError}</div>
          )}
          {profileSuccess && (
            <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700 flex items-center gap-2">
              <FiCheckCircle /> {profileSuccess}
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={profile.name}
                onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
                className="block w-full px-3 py-3 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
              <input
                type="email"
                required
                value={profile.email}
                onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))}
                className="block w-full px-3 py-3 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500 transition-colors"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Service Location</label>
            <input
              type="text"
              required
              value={profile.location}
              onChange={(e) => setProfile((p) => ({ ...p, location: e.target.value }))}
              className="block w-full px-3 py-3 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500 transition-colors"
              placeholder="e.g. Lahore"
            />
            <p className="mt-1.5 text-xs text-gray-400">This location appears on all your service listings.</p>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={profileLoading}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold px-6 py-2.5 rounded-xl transition-colors"
            >
              <FiSave size={15} />
              {profileLoading ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>
      </motion.div>

      {/* Change Password Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
      >
        <div className="px-6 py-5 border-b border-gray-100 bg-gray-50/50 flex items-center gap-3">
          <div className="p-2 bg-purple-100 text-purple-600 rounded-lg">
            <FiLock size={18} />
          </div>
          <h2 className="text-lg font-bold text-gray-900">Change Password</h2>
        </div>
        <form onSubmit={handlePasswordSubmit} className="p-6 space-y-5">
          {passwordError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{passwordError}</div>
          )}
          {passwordSuccess && (
            <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700 flex items-center gap-2">
              <FiCheckCircle /> {passwordSuccess}
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
            <input
              type="password"
              required
              value={passwords.currentPassword}
              onChange={(e) => setPasswords((p) => ({ ...p, currentPassword: e.target.value }))}
              className="block w-full px-3 py-3 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500 transition-colors"
              placeholder="••••••••"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={passwords.newPassword}
                onChange={(e) => setPasswords((p) => ({ ...p, newPassword: e.target.value }))}
                className="block w-full px-3 py-3 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500 transition-colors"
                placeholder="••••••••"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={passwords.confirmPassword}
                onChange={(e) => setPasswords((p) => ({ ...p, confirmPassword: e.target.value }))}
                className="block w-full px-3 py-3 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500 transition-colors"
                placeholder="••••••••"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={passwordLoading}
              className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-300 text-white font-semibold px-6 py-2.5 rounded-xl transition-colors"
            >
              <FiLock size={15} />
              {passwordLoading ? 'Updating…' : 'Update Password'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

// ─── Main Layout ──────────────────────────────────────────────────────────────
const ProviderDashboard = () => (
  <div className="min-h-screen flex bg-gray-50">
    <Sidebar role="provider" />
    <main className="flex-1 p-8">
      <Routes>
        <Route index element={<ProviderOverview />} />
        <Route path="services" element={<ProviderServices />} />
        <Route path="settings" element={<ProviderSettings />} />
        <Route path="*" element={<Navigate to="/provider" replace />} />
      </Routes>
    </main>
  </div>
);

export default ProviderDashboard;
