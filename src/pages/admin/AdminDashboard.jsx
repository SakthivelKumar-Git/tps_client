import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Package, 
  Wrench, 
  MessageSquare, 
  LogOut, 
  Plus, 
  Trash2, 
  Edit3, 
  CheckCircle, 
  Clock, 
  Search, 
  Layers, 
  ExternalLink,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { companyData } from '../../data/companyData';
import { brandsData } from '../../data/brandsData';

export default function AdminDashboard() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'products' | 'enquiries' | 'services'
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  // New product form state
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '',
    brand: 'GRUNDFOS',
    category: 'Pressure Pumps',
    shortDescription: '',
    overview: '',
    image: '/assets/images/pump-hero.jpg',
    featured: false
  });

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/admin/login');
      return;
    }
    loadData();
  }, [isAuthenticated]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsData, prods, enqs, srvs] = await Promise.all([
        api.getAdminStats(),
        api.getProducts(),
        api.getEnquiries(),
        api.getServiceRequests()
      ]);
      setStats(statsData);
      setProducts(prods);
      setEnquiries(enqs);
      setServices(srvs);
    } catch (err) {
      console.error("Error loading dashboard data", err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateEnquiryStatus = async (id, status) => {
    try {
      await api.updateEnquiryStatus(id, status);
      setEnquiries(enquiries.map(e => e.id === id ? { ...e, status } : e));
    } catch (err) {
      alert("Failed to update status");
    }
  };

  const handleUpdateServiceStatus = async (id, status) => {
    try {
      await api.updateServiceRequestStatus(id, status);
      setServices(services.map(s => s.id === id ? { ...s, status } : s));
    } catch (err) {
      alert("Failed to update service status");
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      await api.deleteProduct(id);
      setProducts(products.filter(p => p.id !== id));
    } catch {
      alert("Failed to delete product");
    }
  };

  const handleAddProductSubmit = async (e) => {
    e.preventDefault();
    try {
      const created = await api.addProduct(newProduct);
      setProducts([created.data, ...products]);
      setIsAddingProduct(false);
      setNewProduct({
        name: '',
        brand: 'GRUNDFOS',
        category: 'Pressure Pumps',
        shortDescription: '',
        overview: '',
        image: '/assets/images/pump-hero.jpg',
        featured: false
      });
      alert("Product added successfully!");
    } catch (err) {
      alert("Failed to add product");
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Top Header Bar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-brand-navy text-white flex items-center justify-center font-bold">
              TPS
            </div>
            <div>
              <h1 className="font-heading font-extrabold text-lg text-brand-navy">
                TRUE POWER SOLUTIONS — Control Panel
              </h1>
              <p className="text-xs text-slate-500 flex items-center gap-2 flex-wrap">
                <span>Logged in as <strong>{user?.name || 'Sakthi'}</strong> ({user?.email || user?.role})</span>
                {stats?.database && (
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    stats.database === 'mongodb'
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-amber-100 text-amber-700'
                  }`}>
                    {stats.database === 'mongodb' ? 'MongoDB Connected' : 'In-Memory Fallback'}
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={loadData}
              className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
              title="Refresh Data"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 transition-colors inline-flex items-center space-x-1"
            >
              <span>Live Website</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button
              onClick={handleLogout}
              className="px-3 py-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold transition-colors inline-flex items-center space-x-1"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center space-x-2 border-b border-slate-200 pb-2 overflow-x-auto">
          {[
            { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
            { id: 'products', label: `Products (${products.length})`, icon: Package },
            { id: 'enquiries', label: `Enquiries (${enquiries.length})`, icon: MessageSquare },
            { id: 'services', label: `Service Requests (${services.length})`, icon: Wrench },
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-brand-navy text-white shadow-sm'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: OVERVIEW STATS */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <span className="text-xs text-slate-500 font-semibold block">Total Active Products</span>
                <span className="font-heading font-extrabold text-3xl text-brand-navy mt-1 block">
                  {stats?.totalProducts || products.length}
                </span>
                <span className="text-[11px] text-emerald-600 font-semibold mt-1 block">
                  Across 9 Categories
                </span>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <span className="text-xs text-slate-500 font-semibold block">Total Enquiries</span>
                <span className="font-heading font-extrabold text-3xl text-brand-blue mt-1 block">
                  {enquiries.length}
                </span>
                <span className="text-[11px] text-brand-orange font-semibold mt-1 block">
                  {enquiries.filter(e => e.status === 'New').length} Pending Review
                </span>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <span className="text-xs text-slate-500 font-semibold block">Service Requests</span>
                <span className="font-heading font-extrabold text-3xl text-brand-orange mt-1 block">
                  {services.length}
                </span>
                <span className="text-[11px] text-slate-500 mt-1 block">
                  {services.filter(s => s.status === 'Pending').length} Pending Dispatch
                </span>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <span className="text-xs text-slate-500 font-semibold block">Represented Brands</span>
                <span className="font-heading font-extrabold text-3xl text-slate-800 mt-1 block">
                  {brandsData.length}
                </span>
                <span className="text-[11px] text-emerald-600 font-semibold mt-1 block">
                  Authorised Channel Partner
                </span>
              </div>
            </div>

            {/* Recent Enquiries & Service Requests in Parallel */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Recent Enquiries */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-heading font-bold text-base text-brand-navy">
                    Recent Customer Enquiries
                  </h3>
                  <button onClick={() => setActiveTab('enquiries')} className="text-xs font-bold text-brand-blue hover:underline">
                    View All &rarr;
                  </button>
                </div>

                <div className="divide-y divide-slate-100 text-xs">
                  {enquiries.slice(0, 4).map(enq => (
                    <div key={enq.id} className="py-3 flex justify-between items-start">
                      <div>
                        <div className="font-bold text-brand-dark">{enq.name}</div>
                        <div className="text-slate-500">{enq.phone} • {enq.category}</div>
                        <div className="text-slate-400 text-[11px] mt-0.5 line-clamp-1">{enq.subject || enq.message}</div>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        enq.status === 'New' ? 'bg-orange-100 text-orange-700' : 'bg-emerald-100 text-emerald-700'
                      }`}>
                        {enq.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Services */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-heading font-bold text-base text-brand-navy">
                    Recent Technical Service Bookings
                  </h3>
                  <button onClick={() => setActiveTab('services')} className="text-xs font-bold text-brand-blue hover:underline">
                    View All &rarr;
                  </button>
                </div>

                <div className="divide-y divide-slate-100 text-xs">
                  {services.slice(0, 4).map(srv => (
                    <div key={srv.id} className="py-3 flex justify-between items-start">
                      <div>
                        <div className="font-bold text-brand-dark">{srv.customerName}</div>
                        <div className="text-brand-blue font-semibold">{srv.serviceRequired}</div>
                        <div className="text-slate-500 text-[11px]">{srv.phone} • {srv.location || 'Salem'}</div>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        srv.status === 'Pending' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'
                      }`}>
                        {srv.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 2: PRODUCTS MANAGEMENT */}
        {activeTab === 'products' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div>
                <h2 className="font-heading font-bold text-xl text-brand-navy">Product Catalog Management</h2>
                <p className="text-xs text-slate-500">Add, edit, or remove products displayed on the public website</p>
              </div>
              <button
                onClick={() => setIsAddingProduct(!isAddingProduct)}
                className="px-4 py-2 rounded-xl bg-brand-orange hover:bg-brand-orange-hover text-white text-xs font-bold flex items-center space-x-1.5 shadow-brand-orange"
              >
                <Plus className="w-4 h-4" />
                <span>{isAddingProduct ? 'Cancel' : 'Add New Product'}</span>
              </button>
            </div>

            {/* Add Product Form Drawer */}
            {isAddingProduct && (
              <form onSubmit={handleAddProductSubmit} className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4 text-xs">
                <h3 className="font-heading font-bold text-sm text-brand-navy">Create New Product Entry</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Product Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Grundfos CM-10 Pressure Booster"
                      value={newProduct.name}
                      onChange={e => setNewProduct({ ...newProduct, name: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Brand</label>
                    <select
                      value={newProduct.brand}
                      onChange={e => setNewProduct({ ...newProduct, brand: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                    >
                      {brandsData.map(b => (
                        <option key={b.id} value={b.name}>{b.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Category</label>
                    <select
                      value={newProduct.category}
                      onChange={e => setNewProduct({ ...newProduct, category: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                    >
                      <option value="Pressure Pumps">Pressure Pumps</option>
                      <option value="Water Pumps">Water Pumps</option>
                      <option value="Pumps & Motors">Pumps &amp; Motors</option>
                      <option value="Heat Pumps">Heat Pumps</option>
                      <option value="Solar Water Heaters">Solar Water Heaters</option>
                      <option value="Water Heaters">Water Heaters</option>
                      <option value="Pump Controllers">Pump Controllers</option>
                      <option value="Rainwater Filters">Rainwater Filters</option>
                      <option value="Water Softeners">Water Softeners</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Short Description</label>
                  <textarea
                    rows={2}
                    value={newProduct.shortDescription}
                    onChange={e => setNewProduct({ ...newProduct, shortDescription: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 resize-none"
                    placeholder="Brief 1-2 sentence engineering description..."
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="featured"
                    checked={newProduct.featured}
                    onChange={e => setNewProduct({ ...newProduct, featured: e.target.checked })}
                    className="rounded"
                  />
                  <label htmlFor="featured" className="font-semibold text-slate-700">Feature on homepage catalogue</label>
                </div>

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-brand-navy hover:bg-brand-blue text-white font-bold"
                >
                  Save and Publish Product
                </button>
              </form>
            )}

            {/* Products Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-600 font-bold uppercase text-[11px]">
                  <tr>
                    <th className="p-3">Product Name</th>
                    <th className="p-3">Brand</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map(p => (
                    <tr key={p.id} className="hover:bg-slate-50/80">
                      <td className="p-3 font-semibold text-brand-dark flex items-center space-x-2">
                        <img src={p.image} alt={p.name} className="w-8 h-8 object-contain rounded bg-slate-50 border border-slate-200 p-0.5" />
                        <span className="truncate max-w-xs">{p.name}</span>
                      </td>
                      <td className="p-3 font-medium text-slate-700">{p.brand}</td>
                      <td className="p-3 text-slate-600">{p.category}</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          Active
                        </span>
                      </td>
                      <td className="p-3 text-right space-x-2">
                        <button
                          onClick={() => handleDeleteProduct(p.id)}
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded"
                          title="Delete Product"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: ENQUIRIES MANAGEMENT */}
        {activeTab === 'enquiries' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h2 className="font-heading font-bold text-xl text-brand-navy">Customer Enquiries</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-600 font-bold uppercase text-[11px]">
                  <tr>
                    <th className="p-3">Customer</th>
                    <th className="p-3">Phone &amp; Email</th>
                    <th className="p-3">Category &amp; Brand</th>
                    <th className="p-3">Message</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Update</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {enquiries.map(e => (
                    <tr key={e.id} className="hover:bg-slate-50/80">
                      <td className="p-3 font-bold text-brand-dark">{e.name}</td>
                      <td className="p-3">
                        <div className="font-medium">{e.phone}</div>
                        <div className="text-slate-400 text-[11px]">{e.email || '—'}</div>
                      </td>
                      <td className="p-3">
                        <div className="font-semibold text-brand-blue">{e.category || 'General'}</div>
                        <div className="text-slate-500 text-[11px]">{e.brand}</div>
                      </td>
                      <td className="p-3 text-slate-600 max-w-xs">{e.message || e.subject}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          e.status === 'New' ? 'bg-orange-100 text-orange-700' : 'bg-emerald-100 text-emerald-700'
                        }`}>
                          {e.status}
                        </span>
                      </td>
                      <td className="p-3 text-right space-x-1">
                        <button
                          onClick={() => handleUpdateEnquiryStatus(e.id, 'Contacted')}
                          className="px-2 py-1 bg-slate-100 hover:bg-slate-200 rounded text-[11px] font-semibold"
                        >
                          Mark Contacted
                        </button>
                        <button
                          onClick={() => handleUpdateEnquiryStatus(e.id, 'Closed')}
                          className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded text-[11px] font-semibold"
                        >
                          Close
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: SERVICE REQUESTS */}
        {activeTab === 'services' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h2 className="font-heading font-bold text-xl text-brand-navy">Service Requests &amp; Technician Dispatch</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-600 font-bold uppercase text-[11px]">
                  <tr>
                    <th className="p-3">Customer</th>
                    <th className="p-3">Service Required</th>
                    <th className="p-3">Brand &amp; Model</th>
                    <th className="p-3">Location &amp; Problem</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {services.map(s => (
                    <tr key={s.id} className="hover:bg-slate-50/80">
                      <td className="p-3">
                        <div className="font-bold text-brand-dark">{s.customerName}</div>
                        <div className="text-slate-500 text-[11px]">{s.phone}</div>
                      </td>
                      <td className="p-3 font-semibold text-brand-blue">{s.serviceRequired}</td>
                      <td className="p-3">
                        <div className="font-medium text-slate-700">{s.brand || '—'}</div>
                        <div className="text-slate-400 text-[11px]">{s.productModel || '—'}</div>
                      </td>
                      <td className="p-3 max-w-xs">
                        <div className="font-medium text-slate-700">{s.location || 'Salem'}</div>
                        <div className="text-slate-500 text-[11px]">{s.problemDescription || '—'}</div>
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          s.status === 'Pending' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
                        }`}>
                          {s.status}
                        </span>
                      </td>
                      <td className="p-3 text-right space-x-1">
                        <button
                          onClick={() => handleUpdateServiceStatus(s.id, 'In Progress')}
                          className="px-2 py-1 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded text-[11px] font-semibold"
                        >
                          Dispatch
                        </button>
                        <button
                          onClick={() => handleUpdateServiceStatus(s.id, 'Completed')}
                          className="px-2 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded text-[11px] font-semibold"
                        >
                          Complete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
