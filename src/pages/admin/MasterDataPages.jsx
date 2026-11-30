import React, { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { api } from '../../services/api';
import DataTable from '../../components/admin/DataTable';
import StatusBadge from '../../components/admin/StatusBadge';
import CustomSelect from '../../components/admin/CustomSelect';
import { AdminModal } from '../../components/admin/AdminModal';
import { formatCurrency, inputCls, labelCls } from '../../utils/crmUtils';

export function BrandsPage() {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [logoFile, setLogoFile] = useState(null);
  const [form, setForm] = useState({ name: '', category: '', origin: '', tagline: '', description: '', logoUrl: '', order: 0, featured: false, authorizedPartner: false, status: 'Active' });

  const load = async () => {
    setLoading(true);
    try {
      const list = await api.getAdminBrands();
      setBrands(list || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = brands.filter((b) =>
    !search || b.name.toLowerCase().includes(search.toLowerCase()) || (b.category || '').toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = new FormData();
    Object.entries(form).forEach(([key, value]) => payload.append(key, value ?? ''));
    if (logoFile) payload.append('brandLogo', logoFile);
    if (editing) {
      await api.updateBrand(editing.id, payload);
    } else {
      await api.addBrand(payload);
    }
    setModalOpen(false);
    load();
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading font-bold text-2xl">Authorised Brands</h1>
        <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
          Manage equipment brands used across products, leads, and service enquiry dropdowns.
        </p>
      </div>

      <DataTable
        title="Brands"
        data={filtered}
        loading={loading}
        search={search}
        onSearchChange={setSearch}
        onEdit={(r) => { setEditing(r); setLogoFile(null); setForm({ ...r }); setModalOpen(true); }}
        onDelete={async (r) => { await api.deleteBrand(r.id); load(); }}
        exportFilename="tps-brands"
        columns={[
          { key: 'name', label: 'Brand Name', render: (r) => <span className="font-bold">{r.name}</span> },
          { key: 'category', label: 'Primary Category' },
          { key: 'origin', label: 'Origin' },
          { key: 'authorizedPartner', label: 'Partner', render: (r) => <StatusBadge status={r.authorizedPartner ? 'Active' : 'Inactive'} /> },
          { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status || 'Active'} /> }
        ]}
        primaryAction={
          <button
            type="button"
            onClick={() => { setEditing(null); setLogoFile(null); setForm({ name: '', category: '', origin: '', tagline: '', description: '', logoUrl: '', order: 0, featured: false, authorizedPartner: false, status: 'Active' }); setModalOpen(true); }}
            className="px-4 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Add Brand
          </button>
        }
      />

      <AdminModal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? `Edit ${editing.name}` : 'Add Brand'}>
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label className={labelCls}>Brand Name *</label><input required className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div><label className={labelCls}>Category *</label><input required className={inputCls} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></div>
            <div><label className={labelCls}>Origin Country</label><input className={inputCls} value={form.origin} onChange={(e) => setForm({ ...form, origin: e.target.value })} /></div>
            <div><label className={labelCls}>Logo URL</label><input className={inputCls} value={form.logoUrl || ''} onChange={(e) => setForm({ ...form, logoUrl: e.target.value })} /></div>
            <div><label className={labelCls}>Display Order</label><input type="number" min="0" className={inputCls} value={form.order ?? 0} onChange={(e) => setForm({ ...form, order: Number(e.target.value) })} /></div>
            <div>
              <label className={labelCls}>Status</label>
              <CustomSelect searchable={false} value={form.status || 'Active'} onChange={(val) => setForm({ ...form, status: val })} options={['Active', 'Inactive']} />
            </div>
          </div>
          <div><label className={labelCls}>Upload Logo (JPG, PNG, or WEBP; max 5 MB)</label><input type="file" accept="image/jpeg,image/png,image/webp" className={inputCls} onChange={(e) => setLogoFile(e.target.files?.[0] || null)} /></div>
          <div><label className={labelCls}>Tagline</label><input className={inputCls} value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} /></div>
          <div><label className={labelCls}>Description</label><textarea rows={2} className={inputCls} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={Boolean(form.authorizedPartner)} onChange={(e) => setForm({ ...form, authorizedPartner: e.target.checked })} />Authorised partner brand</label>
          <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={Boolean(form.featured)} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />Feature on homepage</label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border text-xs font-semibold">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold">Save Brand</button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}

export function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ brand: 'All', category: 'All' });
  const [dropdowns, setDropdowns] = useState({ brands: [], productCategories: [], subcategories: [] });

  const [modalOpen, setModalOpen] = useState(false);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkCsv, setBulkCsv] = useState('productCode,name,productType,category,subcategory,price,unit');
  const [bulkResult, setBulkResult] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    productCode: '',
    name: '',
    productType: 'Product',
    brand: '',
    category: '',
    subcategory: '',
    model: '',
    unit: '',
    price: '',
    availability: 'In Stock',
    status: 'Active',
    image: '/assets/images/pump-hero.jpg',
    shortDescription: '',
    overview: '',
    specsText: '',
    featured: false
  });

  useEffect(() => {
    api.getMasterDropdowns().then((d) => setDropdowns(d || {})).catch(() => {});
  }, []);

  const load = async () => {
    setLoading(true);
    try {
      const list = await api.getProducts({ search, brand: filters.brand, category: filters.category });
      setProducts(list || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [search, filters]);

  const handleSave = async (e) => {
    e.preventDefault();
    let technicalSpecifications = {};
    if (form.specsText) {
      form.specsText.split('\n').forEach((line) => {
        const [k, ...rest] = line.split(':');
        if (k && rest.length) technicalSpecifications[k.trim()] = rest.join(':').trim();
      });
    }
    const payload = {
      ...form,
      price: form.price === '' || form.price === null ? null : Number(form.price),
      technicalSpecifications
    };
    if (editing) {
      await api.updateProduct(editing.id, payload);
    } else {
      await api.addProduct(payload);
    }
    setModalOpen(false);
    load();
  };

  const handleBulkImport = async (e) => {
    e.preventDefault();
    const lines = bulkCsv.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length < 2) return;
    const headers = lines[0].split(',').map((h) => h.trim());
    const rows = lines.slice(1).map((line) => {
      const cols = line.split(',').map((c) => c.trim());
      const obj = {};
      headers.forEach((h, i) => { obj[h] = cols[i] ?? ''; });
      if (obj.price === '' || obj.price?.toLowerCase() === 'not specified') obj.price = null;
      return obj;
    });
    const res = await api.bulkImportProducts(rows);
    setBulkResult(res.data || res);
    load();
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading font-bold text-2xl">Product Catalog</h1>
        <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
          Manage pumps, heat pumps, water softeners, controllers, and technical specifications synced with the website.
        </p>
      </div>

      <DataTable
        title="Products"
        data={products}
        loading={loading}
        search={search}
        onSearchChange={setSearch}
        filters={[
          { key: 'brand', label: 'Brand', options: (dropdowns.brands || []).map((b) => b.name) },
          { key: 'category', label: 'Category', options: (dropdowns.productCategories || []).map((c) => c.name) }
        ]}
        filterValues={filters}
        onFilterChange={(k, v) => setFilters((prev) => ({ ...prev, [k]: v }))}
        onClearFilters={() => setFilters({ brand: 'All', category: 'All' })}
        onEdit={(r) => {
          setEditing(r);
          const specsText = r.technicalSpecifications
            ? Object.entries(r.technicalSpecifications).map(([k, v]) => `${k}: ${v}`).join('\n')
            : '';
          setForm({
            ...r,
            specsText,
            productCode: r.productCode || '',
            productType: r.productType || 'Product',
            subcategory: r.subcategory || '',
            unit: r.unit || '',
            price: r.price ?? '',
            availability: r.availability || 'In Stock',
            status: r.status || 'Active'
          });
          setModalOpen(true);
        }}
        onDelete={async (r) => { await api.deleteProduct(r.id); load(); }}
        exportFilename="tps-products"
        columns={[
          { key: 'productCode', label: 'Code', render: (r) => <span className="font-mono text-xs">{r.productCode || 'Pending'}</span> },
          {
            key: 'name',
            label: 'Product Name',
            render: (r) => (
              <div className="flex items-center gap-2.5">
                <img src={r.image} alt={r.name} className="w-8 h-8 rounded-lg object-contain bg-slate-50 border border-[#E5EAF2] p-0.5 shrink-0" />
                <span className="font-semibold line-clamp-1 max-w-[200px]">{r.name}</span>
              </div>
            )
          },
          { key: 'productType', label: 'Type', render: (r) => r.productType || 'Product' },
          { key: 'category', label: 'Category' },
          { key: 'subcategory', label: 'Subcategory', render: (r) => r.subcategory || '—' },
          { key: 'price', label: 'Price', render: (r) => (r.price ? formatCurrency(r.price) : 'Pending') },
          { key: 'unit', label: 'Unit', render: (r) => r.unit || '—' },
          { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status || 'Active'} /> }
        ]}
        primaryAction={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => { setBulkResult(null); setBulkOpen(true); }}
              className="px-3.5 py-2 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] bg-white dark:bg-[#1D1E26] text-xs font-semibold"
            >
              Bulk Upload CSV
            </button>
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setForm({
                  productCode: '',
                  name: '',
                  productType: 'Product',
                  brand: dropdowns.brands?.[0]?.name || 'Grundfos',
                  category: dropdowns.productCategories?.[0]?.name || 'Grundfos',
                  subcategory: '',
                  model: '',
                  unit: '',
                  price: '',
                  availability: 'In Stock',
                  status: 'Active',
                  image: '/assets/images/pump-hero.jpg',
                  shortDescription: '',
                  overview: '',
                  specsText: '',
                  featured: false
                });
                setModalOpen(true);
              }}
              className="px-4 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Add Product
            </button>
          </div>
        }
      />

      <AdminModal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? `Edit ${editing.name}` : 'Add Product'}>
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label className={labelCls}>Product Code</label><input className={inputCls} value={form.productCode || ''} onChange={(e) => setForm({ ...form, productCode: e.target.value })} placeholder="Leave blank if pending" /></div>
            <div><label className={labelCls}>Product Name *</label><input required className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div>
              <label className={labelCls}>Product Type</label>
              <CustomSelect searchable={false} value={form.productType || 'Product'} onChange={(val) => setForm({ ...form, productType: val })} options={['Product', 'Spares', 'Accessory', 'Service']} />
            </div>
            <div>
              <label className={labelCls}>Brand</label>
              <CustomSelect value={form.brand || ''} onChange={(val) => setForm({ ...form, brand: val })} options={(dropdowns.brands || []).map((b) => b.name)} />
            </div>
            <div>
              <label className={labelCls}>Category *</label>
              <CustomSelect required value={form.category} onChange={(val) => setForm({ ...form, category: val })} options={(dropdowns.productCategories || []).map((c) => c.name)} />
            </div>
            <div>
              <label className={labelCls}>Subcategory</label>
              <CustomSelect
                clearable
                placeholder="Select Subcategory"
                value={form.subcategory || ''}
                onChange={(val) => setForm({ ...form, subcategory: val })}
                options={[{ value: '', label: 'None' }, ...(dropdowns.subcategories || []).filter((s) => !form.category || s.categoryName?.toLowerCase() === form.category?.toLowerCase()).map((s) => ({ value: s.name, label: s.name }))]}
              />
            </div>
            <div><label className={labelCls}>Model</label><input className={inputCls} value={form.model || ''} onChange={(e) => setForm({ ...form, model: e.target.value })} /></div>
            <div><label className={labelCls}>Price (₹)</label><input type="number" min="0" className={inputCls} value={form.price ?? ''} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="Leave blank if pending verification" /></div>
            <div><label className={labelCls}>Unit</label><input className={inputCls} value={form.unit || ''} onChange={(e) => setForm({ ...form, unit: e.target.value })} placeholder="e.g. Nos, Set, Ltr" /></div>
            <div>
              <label className={labelCls}>Availability</label>
              <CustomSelect searchable={false} value={form.availability} onChange={(val) => setForm({ ...form, availability: val })} options={['In Stock', 'Made to Order', 'Out of Stock']} />
            </div>
            <div><label className={labelCls}>Image URL</label><input className={inputCls} value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} /></div>
            <div>
              <label className={labelCls}>Status</label>
              <CustomSelect searchable={false} value={form.status} onChange={(val) => setForm({ ...form, status: val })} options={['Active', 'Inactive']} />
            </div>
          </div>
          <div><label className={labelCls}>Short Description</label><textarea rows={2} className={inputCls} value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} /></div>
          <div><label className={labelCls}>Technical Specifications (Key: Value per line)</label><textarea rows={3} className={inputCls} placeholder="Power: 1.5 HP&#10;Head: 45m" value={form.specsText || ''} onChange={(e) => setForm({ ...form, specsText: e.target.value })} /></div>
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={Boolean(form.featured)} onChange={(e) => setForm({ ...form, featured: e.target.checked })} className="rounded accent-[#6255F5]" />
            <span>Feature on public homepage</span>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border text-xs font-semibold">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold">Save Product</button>
          </div>
        </form>
      </AdminModal>

      <AdminModal isOpen={bulkOpen} onClose={() => setBulkOpen(false)} title="Bulk Product Import (CSV)">
        <form onSubmit={handleBulkImport} className="space-y-3">
          <p className="text-xs text-[#64748B]">Paste CSV rows below. Existing manual prices will never be overwritten.</p>
          <textarea rows={7} className={inputCls + ' font-mono text-xs'} value={bulkCsv} onChange={(e) => setBulkCsv(e.target.value)} />
          {bulkResult && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-xs text-emerald-700 dark:text-emerald-300">
              Imported {bulkResult.created} new, updated {bulkResult.updated} existing. Errors: {bulkResult.errors?.length || 0}.
            </div>
          )}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setBulkOpen(false)} className="px-4 py-2 rounded-xl border text-xs font-semibold">Close</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold">Run Import</button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}

export function MasterListPage({ resource, title, subtitle, fields }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});

  const load = async () => {
    setLoading(true);
    try {
      const list = await api.getMasterList(resource);
      setItems(list || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [resource]);

  const filtered = items.filter((it) =>
    !search || Object.values(it).some((v) => String(v || '').toLowerCase().includes(search.toLowerCase()))
  );

  const openNew = () => {
    setEditing(null);
    const blank = { status: 'Active' };
    fields.forEach((f) => { blank[f.key] = f.defaultValue ?? ''; });
    setForm(blank);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (editing) {
      await api.updateMasterItem(resource, editing.id, form);
    } else {
      await api.createMasterItem(resource, form);
    }
    setModalOpen(false);
    load();
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading font-bold text-2xl">{title}</h1>
        <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">{subtitle}</p>
      </div>

      <DataTable
        title={title}
        data={filtered}
        loading={loading}
        search={search}
        onSearchChange={setSearch}
        onEdit={(r) => { setEditing(r); setForm({ ...r }); setModalOpen(true); }}
        onDelete={async (r) => { await api.deleteMasterItem(resource, r.id); load(); }}
        exportFilename={`tps-${resource}`}
        columns={[
          ...fields.map((f) => ({
            key: f.key,
            label: f.label,
            render: (r) => (f.type === 'number' ? formatCurrency(r[f.key]) : r[f.key] || '—')
          })),
          { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status || 'Active'} /> }
        ]}
        primaryAction={
          <button
            type="button"
            onClick={openNew}
            className="px-4 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Add {title.replace(/s$/, '')}
          </button>
        }
      />

      <AdminModal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? `Edit ${title}` : `Add ${title}`}>
        <form onSubmit={handleSave} className="space-y-3.5">
          {fields.map((f) => (
            <div key={f.key}>
              <label className={labelCls}>{f.label}{f.required ? ' *' : ''}</label>
              <input
                type={f.type || 'text'}
                required={f.required}
                className={inputCls}
                value={form[f.key] ?? ''}
                onChange={(e) => setForm({ ...form, [f.key]: f.type === 'number' ? Number(e.target.value) : e.target.value })}
              />
            </div>
          ))}
          <div>
            <label className={labelCls}>Status</label>
            <CustomSelect searchable={false} value={form.status || 'Active'} onChange={(val) => setForm({ ...form, status: val })} options={['Active', 'Inactive']} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border text-xs font-semibold">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold">Save</button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}

const emptyService = () => ({
  title: '', category: '', shortDescription: '', description: '', iconName: 'Wrench',
  imageUrl: '', order: 0, featured: false, isActive: true, pumpModelsText: ''
});

export function ServiceCatalogPage() {
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyService());
  const [imageFile, setImageFile] = useState(null);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [items, categoryItems] = await Promise.all([api.getAdminServices(), api.getServiceCategories()]);
      setServices(items || []);
      setCategories((categoryItems || []).map((category) => category.name).filter(Boolean));
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to load the service catalog.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = services.filter((service) => !search ||
    `${service.title} ${service.category} ${service.shortDescription}`.toLowerCase().includes(search.toLowerCase()));

  const openNew = () => {
    setEditing(null);
    setForm(emptyService());
    setImageFile(null);
    setError('');
    setModalOpen(true);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (!form.category) {
      setError('Choose a service category before saving.');
      return;
    }
    setError('');
    const payload = new FormData();
    const pumpModels = (Array.isArray(form.pumpModels) ? form.pumpModels : [])
      .map((item) => ({
        name: String(item.name || '').trim(),
        driveType: ['VFD', 'Non-VFD'].includes(item.driveType) ? item.driveType : 'Other',
        capacity: String(item.capacity || '').trim()
      }))
      .filter((item) => item.name);
    Object.entries({ ...form, pumpModels: JSON.stringify(pumpModels) })
      .filter(([key]) => key !== 'pumpModelsText')
      .forEach(([key, value]) => payload.append(key, value ?? ''));
    if (imageFile) payload.append('serviceImage', imageFile);
    try {
      if (editing) await api.updateService(editing.id, payload);
      else await api.createService(payload);
      setModalOpen(false);
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to save this service. Please check the details and retry.');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading font-bold text-2xl">Public Website Services</h1>
        <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">Manage the active services, categories, images, and display order shown on the public Services page.</p>
      </div>
      {error && !modalOpen && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error} <button type="button" onClick={load} className="ml-2 font-semibold underline">Retry</button></div>}
      <DataTable
        title="Services" data={filtered} loading={loading} search={search} onSearchChange={setSearch}
        onEdit={(service) => { setEditing(service); setForm({ ...emptyService(), ...service, pumpModels: Array.isArray(service.pumpModels) ? service.pumpModels : [] }); setImageFile(null); setError(''); setModalOpen(true); }}
        onDelete={async (service) => { await api.deleteService(service.id); await load(); }}
        exportFilename="tps-public-services"
        columns={[
          { key: 'title', label: 'Service', render: (service) => <span className="font-semibold">{service.title}</span> },
          { key: 'category', label: 'Category' },
          { key: 'shortDescription', label: 'Short Description' },
          { key: 'order', label: 'Display Order' },
          { key: 'isActive', label: 'Status', render: (service) => <StatusBadge status={service.isActive === false ? 'Inactive' : 'Active'} /> }
        ]}
        primaryAction={<button type="button" onClick={openNew} className="px-4 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold inline-flex items-center gap-1.5"><Plus className="w-4 h-4" /> Add Service</button>}
      />
      <AdminModal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? `Edit ${editing.title}` : 'Add Public Service'}>
        <form onSubmit={handleSave} className="space-y-3.5">
          {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">{error}</div>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label className={labelCls}>Service Title *</label><input required className={inputCls} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
            <div><label className={labelCls}>Category *</label>
              <CustomSelect value={form.category} onChange={(value) => setForm({ ...form, category: value })} options={categories.length ? categories : ['Installation', 'Repair & Servicing', 'Maintenance', 'Heating Solutions', 'Automation', 'Water Harvesting', 'Water Softening']} emptyText="Add an active service category first" />
            </div>
            <div><label className={labelCls}>Icon name</label><input className={inputCls} value={form.iconName || form.icon || 'Wrench'} onChange={(e) => setForm({ ...form, iconName: e.target.value, icon: e.target.value })} placeholder="Wrench" /></div>
            <div><label className={labelCls}>Display order</label><input type="number" min="0" className={inputCls} value={form.order ?? 0} onChange={(e) => setForm({ ...form, order: Number(e.target.value) })} /></div>
          </div>
          <div><label className={labelCls}>Short Description *</label><textarea required rows={2} className={inputCls} value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} /></div>
          <div><label className={labelCls}>Full Description</label><textarea rows={4} className={inputCls} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className={labelCls}>Pressure Pump Models</label>
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    pumpModels: [...(Array.isArray(form.pumpModels) ? form.pumpModels : []), { name: '', driveType: 'VFD', capacity: '' }]
                  })
                }
                className="text-xs font-semibold text-[#6255F5] hover:underline"
              >
                + Add Pump Model
              </button>
            </div>
            {(Array.isArray(form.pumpModels) ? form.pumpModels : []).map((pm, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  className={`${inputCls} sm:col-span-5`}
                  value={pm.name || ''}
                  onChange={(e) => {
                    const next = [...form.pumpModels];
                    next[idx] = { ...pm, name: e.target.value };
                    setForm({ ...form, pumpModels: next });
                  }}
                  placeholder="Model (e.g. CMBE 3-62)"
                />
                <select
                  className={`${inputCls} sm:col-span-3`}
                  value={pm.driveType || 'Other'}
                  onChange={(e) => {
                    const next = [...form.pumpModels];
                    next[idx] = { ...pm, driveType: e.target.value };
                    setForm({ ...form, pumpModels: next });
                  }}
                >
                  <option value="VFD">VFD</option>
                  <option value="Non-VFD">Non-VFD</option>
                  <option value="Other">Other</option>
                </select>
                <input
                  type="text"
                  className={`${inputCls} sm:col-span-3`}
                  value={pm.capacity || ''}
                  onChange={(e) => {
                    const next = [...form.pumpModels];
                    next[idx] = { ...pm, capacity: e.target.value };
                    setForm({ ...form, pumpModels: next });
                  }}
                  placeholder="Capacity"
                />
                <button
                  type="button"
                  onClick={() => setForm({ ...form, pumpModels: form.pumpModels.filter((_, i) => i !== idx) })}
                  className="text-xs text-rose-500 hover:text-rose-600 font-semibold sm:col-span-1 text-center"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
          <div>
            <label className={labelCls}>Service Image (JPG, PNG, or WEBP; max 5 MB)</label>
            <input type="file" accept="image/jpeg,image/png,image/webp" className={`${inputCls} file:mr-3 file:rounded file:border-0 file:bg-slate-100 file:px-3 file:py-1`} onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
            {(imageFile || form.imageUrl) && <p className="mt-1 text-xs text-[#64748B]">{imageFile?.name || 'Current image is retained unless a new image is selected.'}</p>}
          </div>
          <div><label className={labelCls}>Publication Status</label><CustomSelect searchable={false} value={form.isActive ? 'Active' : 'Inactive'} onChange={(value) => setForm({ ...form, isActive: value === 'Active' })} options={['Active', 'Inactive']} /></div>
          <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={Boolean(form.featured)} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />Feature on homepage</label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border text-xs font-semibold">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold">Save Service</button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
