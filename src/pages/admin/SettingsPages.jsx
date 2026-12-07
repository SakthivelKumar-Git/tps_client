import React, { useState, useEffect } from 'react';
import { Plus, Shield, Save, Eye, EyeOff, Trash2 } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import DataTable from '../../components/admin/DataTable';
import StatusBadge from '../../components/admin/StatusBadge';
import CustomSelect from '../../components/admin/CustomSelect';
import { useToast } from '../../components/admin/FeedbackModals';
import { AdminModal } from '../../components/admin/AdminModal';
import {
  FormField,
  FormToggle,
  QuickLinksEditor,
  ReorderableSectionsEditor,
  DynamicStringListEditor
} from '../../components/admin/FormControls';
import { WebsiteFormSkeleton } from '../../components/common/Loaders';
import { formatDate, inputCls, labelCls, cardCls } from '../../utils/crmUtils';

const ROLES = ['Super Admin', 'Admin', 'Manager', 'Sales Employee', 'Service Technician'];

export function AdminUsersPage() {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', role: 'Sales Employee', password: '', isActive: true });

  const load = async () => {
    setLoading(true);
    try {
      const list = await api.getUsers();
      setUsers(list || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form };
      if (editing && !payload.password) delete payload.password;
      if (editing) {
        await api.updateUser(editing.id, payload);
        toast.success(`User "${payload.name}" updated`);
      } else {
        await api.createUser(payload);
        toast.success(`User "${payload.name}" created`);
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to save user');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading font-bold text-2xl">Admin Users</h1>
        <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
          Manage portal login accounts and assign role-based access levels.
        </p>
      </div>

      <DataTable
        title="Users"
        data={users}
        loading={loading}
        onEdit={(r) => { setEditing(r); setForm({ name: r.name, email: r.email, phone: r.phone || '', role: r.role, password: '', isActive: r.isActive !== false }); setModalOpen(true); }}
        onDelete={async (r) => { await api.deleteUser(r.id); load(); }}
        exportFilename="tps-admin-users"
        columns={[
          { key: 'name', label: 'Name', render: (r) => <span className="font-semibold">{r.name}</span> },
          { key: 'email', label: 'Email' },
          { key: 'phone', label: 'Phone', render: (r) => r.phone || '—' },
          { key: 'role', label: 'Role', render: (r) => <span className="font-semibold text-[#6255F5]">{r.role}</span> },
          { key: 'lastLogin', label: 'Last Login', render: (r) => formatDate(r.lastLogin, true) },
          { key: 'isActive', label: 'Status', render: (r) => <StatusBadge status={r.isActive !== false ? 'Active' : 'Inactive'} /> }
        ]}
        primaryAction={
          <button
            type="button"
            onClick={() => { setEditing(null); setForm({ name: '', email: '', phone: '', role: 'Sales Employee', password: '', isActive: true }); setModalOpen(true); }}
            className="px-4 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Add User
          </button>
        }
      />

      <AdminModal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? `Edit User ${editing.name}` : 'Create Admin / Staff User'}>
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label className={labelCls}>Full Name *</label><input required className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div><label className={labelCls}>Email *</label><input type="email" required className={inputCls} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <div><label className={labelCls}>Phone</label><input className={inputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            <div>
              <label className={labelCls}>Role *</label>
              <CustomSelect searchable={false} value={form.role} onChange={(val) => setForm({ ...form, role: val })} options={ROLES} />
            </div>
          </div>
          <div>
            <label className={labelCls}>{editing ? 'New Password (leave blank to keep current)' : 'Password *'}</label>
            <input type="password" required={!editing} minLength={6} className={inputCls} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="rounded accent-[#6255F5]" />
            <span>Account Active</span>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border text-xs font-semibold">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold">Save User</button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}

export function RolesPermissionsPage() {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getRoles().then((r) => setRoles(r || [])).finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading font-bold text-2xl">Roles &amp; Permissions</h1>
        <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
          Role-based access matrix enforced across backend APIs and admin routes.
        </p>
      </div>

      {loading ? (
        <div className="text-xs text-[#64748B]">Loading roles...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {roles.map((r) => (
            <div key={r.id || r.name} className={`${cardCls} p-5 space-y-3`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-[#6255F5]" />
                  <h3 className="font-heading font-bold text-base">{r.name}</h3>
                </div>
                <StatusBadge status="Active" />
              </div>
              <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">{r.description}</p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {(r.permissions || []).map((p) => (
                  <span key={p} className="px-2 py-0.5 rounded-md bg-[#F4F7FC] dark:bg-[#242530] border border-[#E5EAF2] dark:border-[#30313D] text-[10px] font-mono">
                    {p === '*' ? 'ALL PERMISSIONS (*)' : p}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function CompanySettingsPage() {
  const [form, setForm] = useState({});
  const [timeSlots, setTimeSlots] = useState([]);
  const [saved, setSaved] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.getCompanySettings().then((s) => {
      if (s) {
        setForm(s);
        setTimeSlots(Array.isArray(s.timeSlots) ? s.timeSlots : []);
      }
    });
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      await api.updateCompanySettings({ ...form, timeSlots });
      setSaved('Company settings updated successfully.');
      setTimeout(() => setSaved(''), 3000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h1 className="font-heading font-bold text-2xl">Company &amp; Time Slot Settings</h1>
        <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
          Configure TRUE POWER SOLUTIONS contact details, service time slots, and reminder thresholds.
        </p>
      </div>

      <form onSubmit={handleSave} className={`${cardCls} p-6 space-y-4`}>
        {saved && <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">{saved}</div>}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Company Name"><input className={inputCls} value={form.companyName || ''} onChange={(e) => setForm({ ...form, companyName: e.target.value })} /></FormField>
          <FormField label="Proprietor / Head"><input className={inputCls} value={form.proprietor || ''} onChange={(e) => setForm({ ...form, proprietor: e.target.value })} /></FormField>
          <FormField label="Primary Phone"><input type="tel" className={inputCls} value={form.primaryPhone || ''} onChange={(e) => setForm({ ...form, primaryPhone: e.target.value })} /></FormField>
          <FormField label="Secondary Phone"><input type="tel" className={inputCls} value={form.secondaryPhone || ''} onChange={(e) => setForm({ ...form, secondaryPhone: e.target.value })} /></FormField>
          <FormField label="Official Email"><input type="email" className={inputCls} value={form.email || ''} onChange={(e) => setForm({ ...form, email: e.target.value })} /></FormField>
          <FormField label="GST Number"><input className={inputCls} value={form.gstNumber || ''} onChange={(e) => setForm({ ...form, gstNumber: e.target.value })} /></FormField>
        </div>
        <FormField label="Office Address"><textarea rows={2} className={inputCls} value={form.address || ''} onChange={(e) => setForm({ ...form, address: e.target.value })} /></FormField>
        <DynamicStringListEditor
          label="Service Time Slots"
          hint="Add available appointment windows for customer service bookings."
          items={timeSlots}
          onChange={setTimeSlots}
          placeholder="e.g. 09:00 AM - 11:00 AM"
        />
        <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl bg-[#6255F5] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60">
          <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Company Settings'}
        </button>
      </form>
    </div>
  );
}

const DEFAULT_FOOTER_SECTIONS = [
  { key: 'company', label: 'Company Profile', visible: true, order: 0 },
  { key: 'links', label: 'Quick Links', visible: true, order: 1 },
  { key: 'brands', label: 'Our Brands', visible: true, order: 2 },
  { key: 'contact', label: 'Contact Information', visible: true, order: 3 }
];

const DEFAULT_HOMEPAGE_SECTIONS = [
  { key: 'hero', label: 'Hero Banner', visible: true, order: 0 },
  { key: 'brands', label: 'Authorised Brands', visible: true, order: 1 },
  { key: 'about', label: 'About True Power Solutions', visible: true, order: 2 },
  { key: 'services', label: 'Our Services Showcase', visible: true, order: 3 },
  { key: 'why', label: 'Why Customers Rely on Us', visible: true, order: 4 },
  { key: 'consultation', label: 'Technical Consultation CTA', visible: true, order: 5 }
];

const WEBSITE_TITLES = {
  profile: 'Company Profile',
  contact: 'Contact Information',
  footer: 'Footer Management',
  homepage: 'Homepage Sections',
  social: 'Social Media Links'
};

const normalizeFooterSections = (raw) => {
  const list = Array.isArray(raw) && raw.length ? raw : DEFAULT_FOOTER_SECTIONS;
  const labelMap = Object.fromEntries(DEFAULT_FOOTER_SECTIONS.map((d) => [d.key, d.label]));
  return list
    .map((item, idx) => {
      const key = typeof item === 'string' ? item : item?.key;
      return {
        key,
        label: labelMap[key] || key,
        visible: typeof item === 'object' ? item.visible !== false : true,
        order: typeof item === 'object' && item.order !== undefined ? Number(item.order) : idx
      };
    })
    .sort((a, b) => a.order - b.order);
};

export function WebsiteContentPage({ section = 'profile' }) {
  const [form, setForm] = useState({});
  const [logoFile, setLogoFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setMessage('');
    setError('');
    api
      .getCompanySettings()
      .then((settings) => {
        if (active) setForm(settings || {});
      })
      .catch((err) => {
        if (active) setError(err?.response?.data?.message || 'Unable to load website settings.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [section]);

  const footerSectionsList = normalizeFooterSections(form.footerSections);
  const hp = form.homepageSections || {};
  const hpOrder = hp.order || {};
  const homepageSectionList = DEFAULT_HOMEPAGE_SECTIONS.map((d) => ({
    ...d,
    visible:
      d.key === 'services'
        ? hp.servicesVisible !== false
        : d.key === 'why'
          ? hp.whyVisible !== false
          : true,
    order: hpOrder[d.key] ?? d.order
  })).sort((a, b) => a.order - b.order);

  const whyCards = Array.isArray(form.whyChooseUs) ? form.whyChooseUs : [];
  const social = form.socialLinks || {};

  const save = async (event) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setMessage('');
    setError('');
    try {
      let payload = {};
      if (section === 'profile') {
        payload = {
          companyName: form.companyName || '',
          description: form.description || '',
          logoUrl: form.logoUrl || '',
          proprietor: form.proprietor || ''
        };
      } else if (section === 'contact') {
        payload = {
          primaryPhone: form.primaryPhone || '',
          secondaryPhone: form.secondaryPhone || '',
          email: form.email || '',
          whatsappNumber: form.whatsappNumber || '',
          address: form.address || '',
          googleMaps: {
            ...(form.googleMaps || {}),
            directionsUrl: form.googleMaps?.directionsUrl || ''
          }
        };
      } else if (section === 'footer') {
        payload = {
          description: form.description || '',
          logoUrl: form.logoUrl || '',
          copyrightText: form.copyrightText || '',
          footerTagline: form.footerTagline || '',
          footerVisible: form.footerVisible !== false,
          quickLinks: Array.isArray(form.quickLinks) ? form.quickLinks : [],
          footerSections: footerSectionsList.map(({ key, order, visible }, idx) => ({
            key,
            order: idx ?? order,
            visible: visible !== false
          }))
        };
      } else if (section === 'homepage') {
        payload = {
          homepageSections: {
            ...(form.homepageSections || {}),
            servicesVisible: hp.servicesVisible !== false,
            whyVisible: hp.whyVisible !== false,
            order: Object.fromEntries(homepageSectionList.map((s, idx) => [s.key, idx]))
          },
          whyChooseUs: whyCards.filter((c) => c.title?.trim() || c.description?.trim())
        };
      } else if (section === 'social') {
        payload = {
          whatsappNumber: form.whatsappNumber || '',
          socialLinks: {
            facebook: social.facebook || '',
            instagram: social.instagram || '',
            linkedin: social.linkedin || '',
            youtube: social.youtube || ''
          }
        };
      }

      let requestPayload = payload;
      if (logoFile && section === 'profile') {
        requestPayload = new FormData();
        Object.entries(payload).forEach(([key, value]) => requestPayload.append(key, value ?? ''));
        requestPayload.append('companyLogo', logoFile);
      }

      const saved = await api.updateCompanySettings(requestPayload);
      setForm((current) => ({ ...current, ...payload, ...(saved?.data || {}) }));
      setLogoFile(null);
      setMessage('Website content saved. The public site will reflect this update automatically.');
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Unable to save website content.');
    } finally {
      setSaving(false);
    }
  };

  const updateHp = (patch) =>
    setForm((prev) => ({
      ...prev,
      homepageSections: { ...(prev.homepageSections || {}), ...patch }
    }));

  return (
    <div className="max-w-4xl space-y-5">
      <div>
        <h1 className="font-heading font-bold text-2xl">{WEBSITE_TITLES[section] || 'Website Management'}</h1>
        <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
          Manage public website settings using structured controls — changes update the live site automatically.
        </p>
      </div>

      {loading ? (
        <WebsiteFormSkeleton />
      ) : (
        <form onSubmit={save} className={`${cardCls} p-6 space-y-5`}>
          {message && (
            <div role="status" className="rounded-xl bg-emerald-50 dark:bg-emerald-500/15 p-3 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              {message}
            </div>
          )}
          {error && (
            <div role="alert" className="rounded-xl bg-rose-50 dark:bg-rose-500/15 p-3 text-xs font-semibold text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          {section === 'profile' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Company Name" required>
                  <input
                    required
                    type="text"
                    className={inputCls}
                    value={form.companyName || ''}
                    onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                  />
                </FormField>
                <FormField label="Contact Person / Proprietor">
                  <input
                    type="text"
                    className={inputCls}
                    value={form.proprietor || ''}
                    onChange={(e) => setForm({ ...form, proprietor: e.target.value })}
                  />
                </FormField>
              </div>
              <FormField label="Company Description">
                <textarea
                  rows={4}
                  className={inputCls}
                  value={form.description || ''}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </FormField>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Company Logo URL">
                  <input
                    type="text"
                    className={inputCls}
                    value={form.logoUrl || ''}
                    onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                  />
                </FormField>
                <FormField label="Upload Company Logo (JPG, PNG, or WEBP; max 5 MB)">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className={inputCls}
                    onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                  />
                </FormField>
              </div>
            </div>
          )}

          {section === 'contact' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Primary Phone" required>
                  <input
                    required
                    type="tel"
                    className={inputCls}
                    value={form.primaryPhone || ''}
                    onChange={(e) => setForm({ ...form, primaryPhone: e.target.value })}
                    placeholder="+91 91597 87878"
                  />
                </FormField>
                <FormField label="Secondary Phone">
                  <input
                    type="tel"
                    className={inputCls}
                    value={form.secondaryPhone || ''}
                    onChange={(e) => setForm({ ...form, secondaryPhone: e.target.value })}
                    placeholder="+91 94866 66645"
                  />
                </FormField>
                <FormField label="Email Address" required>
                  <input
                    required
                    type="email"
                    className={inputCls}
                    value={form.email || ''}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="loganengg@gmail.com"
                  />
                </FormField>
                <FormField label="WhatsApp Number">
                  <input
                    type="tel"
                    className={inputCls}
                    value={form.whatsappNumber || ''}
                    onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                    placeholder="919159787878"
                  />
                </FormField>
              </div>
              <FormField label="Google Maps Directions URL">
                <input
                  type="url"
                  className={inputCls}
                  value={form.googleMaps?.directionsUrl || ''}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      googleMaps: { ...(form.googleMaps || {}), directionsUrl: e.target.value }
                    })
                  }
                  placeholder="https://www.google.com/maps/dir/?api=1&destination=..."
                />
              </FormField>
              <FormField label="Company Address" required>
                <textarea
                  required
                  rows={3}
                  className={inputCls}
                  value={form.address || ''}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                />
              </FormField>
            </div>
          )}

          {section === 'footer' && (
            <div className="space-y-5">
              <FormToggle
                label="Show Footer on Public Website"
                description="Toggle whether the website footer is displayed across public pages."
                checked={form.footerVisible !== false}
                onChange={(val) => setForm({ ...form, footerVisible: val })}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Copyright Text">
                  <input
                    type="text"
                    className={inputCls}
                    value={form.copyrightText || ''}
                    onChange={(e) => setForm({ ...form, copyrightText: e.target.value })}
                  />
                </FormField>
                <FormField label="Footer Bottom Tagline">
                  <input
                    type="text"
                    className={inputCls}
                    value={form.footerTagline || ''}
                    onChange={(e) => setForm({ ...form, footerTagline: e.target.value })}
                  />
                </FormField>
              </div>

              <FormField label="Footer Description">
                <textarea
                  rows={3}
                  className={inputCls}
                  value={form.description || ''}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </FormField>

              <QuickLinksEditor
                value={form.quickLinks || []}
                onChange={(nextLinks) => setForm({ ...form, quickLinks: nextLinks })}
              />

              <ReorderableSectionsEditor
                label="Footer Section Order & Visibility"
                hint="Drag rows or use arrows to reorder footer columns."
                items={footerSectionsList}
                onChange={(nextSections) =>
                  setForm((prev) => ({ ...prev, footerSections: nextSections }))
                }
              />
            </div>
          )}

          {section === 'homepage' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Hero Top Badge">
                  <input
                    type="text"
                    className={inputCls}
                    value={hp.heroBadge || ''}
                    onChange={(e) => updateHp({ heroBadge: e.target.value })}
                  />
                </FormField>
                <FormField label="Consultation Badge">
                  <input
                    type="text"
                    className={inputCls}
                    value={hp.consultationBadge || ''}
                    onChange={(e) => updateHp({ consultationBadge: e.target.value })}
                  />
                </FormField>
                <FormField label="Services Section Heading">
                  <input
                    type="text"
                    className={inputCls}
                    value={hp.servicesTitle || ''}
                    onChange={(e) => updateHp({ servicesTitle: e.target.value })}
                  />
                </FormField>
                <FormField label="Services Button Label">
                  <input
                    type="text"
                    className={inputCls}
                    value={hp.servicesLinkLabel || ''}
                    onChange={(e) => updateHp({ servicesLinkLabel: e.target.value })}
                  />
                </FormField>
              </div>

              <FormField label="Why Choose Us Heading">
                <input
                  type="text"
                  className={inputCls}
                  value={hp.whyChooseUsTitle || ''}
                  onChange={(e) => updateHp({ whyChooseUsTitle: e.target.value })}
                />
              </FormField>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <FormToggle
                  label="Show Services Section"
                  checked={hp.servicesVisible !== false}
                  onChange={(val) => updateHp({ servicesVisible: val })}
                />
                <FormToggle
                  label="Show Why Choose Us Section"
                  checked={hp.whyVisible !== false}
                  onChange={(val) => updateHp({ whyVisible: val })}
                />
              </div>

              <ReorderableSectionsEditor
                label="Homepage Section Order"
                hint="Drag rows or use arrows to reorder homepage sections."
                items={homepageSectionList}
                showToggle={false}
                onChange={(nextList) =>
                  updateHp({
                    order: Object.fromEntries(nextList.map((s, idx) => [s.key, idx]))
                  })
                }
              />

              <div className="space-y-3 pt-2 border-t border-[#E5EAF2] dark:border-[#30313D]">
                <div className="flex items-center justify-between">
                  <div>
                    <div className={labelCls}>Why Customers Rely on Us — Highlights</div>
                    <p className="text-[11px] text-[#64748B] dark:text-[#A1A4B3]">
                      Manage the highlight cards shown in the dark navy section on the homepage.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        whyChooseUs: [...(prev.whyChooseUs || []), { title: '', description: '' }]
                      }))
                    }
                    className="px-3 py-1.5 rounded-lg bg-[#6255F5] text-white text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Card
                  </button>
                </div>

                <div className="space-y-3">
                  {whyCards.map((card, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] bg-[#F8FAFC] dark:bg-[#20212C] space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-[#64748B]">Card {idx + 1}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              whyChooseUs: whyCards.filter((_, i) => i !== idx)
                            }))
                          }
                          className="text-rose-500 hover:text-rose-600 p-1"
                          title="Remove Card"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <input
                        type="text"
                        className={inputCls}
                        value={card.title || ''}
                        onChange={(e) => {
                          const next = whyCards.map((c, i) => (i === idx ? { ...c, title: e.target.value } : c));
                          setForm({ ...form, whyChooseUs: next });
                        }}
                        placeholder="Highlight Title"
                      />
                      <textarea
                        rows={2}
                        className={inputCls}
                        value={card.description || ''}
                        onChange={(e) => {
                          const next = whyCards.map((c, i) =>
                            i === idx ? { ...c, description: e.target.value } : c
                          );
                          setForm({ ...form, whyChooseUs: next });
                        }}
                        placeholder="Short description..."
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {section === 'social' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Facebook URL" hint="Full https:// link to your Facebook page">
                <input
                  type="url"
                  className={inputCls}
                  value={social.facebook || ''}
                  onChange={(e) =>
                    setForm({ ...form, socialLinks: { ...social, facebook: e.target.value } })
                  }
                  placeholder="https://facebook.com/..."
                />
              </FormField>
              <FormField label="Instagram URL" hint="Full https:// link to your Instagram profile">
                <input
                  type="url"
                  className={inputCls}
                  value={social.instagram || ''}
                  onChange={(e) =>
                    setForm({ ...form, socialLinks: { ...social, instagram: e.target.value } })
                  }
                  placeholder="https://instagram.com/..."
                />
              </FormField>
              <FormField label="LinkedIn URL" hint="Full https:// link to your LinkedIn page">
                <input
                  type="url"
                  className={inputCls}
                  value={social.linkedin || ''}
                  onChange={(e) =>
                    setForm({ ...form, socialLinks: { ...social, linkedin: e.target.value } })
                  }
                  placeholder="https://linkedin.com/company/..."
                />
              </FormField>
              <FormField label="YouTube URL" hint="Full https:// link to your YouTube channel">
                <input
                  type="url"
                  className={inputCls}
                  value={social.youtube || ''}
                  onChange={(e) =>
                    setForm({ ...form, socialLinks: { ...social, youtube: e.target.value } })
                  }
                  placeholder="https://youtube.com/@..."
                />
              </FormField>
              <FormField label="WhatsApp Number" hint="Include country code without + (e.g. 919159787878)">
                <input
                  type="tel"
                  className={inputCls}
                  value={form.whatsappNumber || ''}
                  onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                  placeholder="919159787878"
                />
              </FormField>
            </div>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#6255F5] hover:bg-[#5044d6] px-5 py-2.5 text-xs font-semibold text-white inline-flex items-center gap-1.5 disabled:opacity-60 transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export function ProfileSettingsPage() {
  const { user, setUser, applySessionUpdate } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: ''
  });
  const [showPwd, setShowPwd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    setMsg('');
    setErr('');

    if (form.newPassword) {
      if (!form.currentPassword) {
        return setErr('Please enter your current password to set a new password.');
      }
      if (form.newPassword.length < 8 || !/^(?=.*[A-Za-z])(?=.*[\d!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).+$/.test(form.newPassword)) {
        return setErr('New password must be at least 8 characters and include letters plus a number or symbol.');
      }
      if (form.newPassword !== form.confirmNewPassword) {
        return setErr('New password and Confirm New Password do not match.');
      }
    }

    setSaving(true);
    try {
      const res = await api.updateProfile({
        name: form.name,
        phone: form.phone,
        currentPassword: form.currentPassword,
        newPassword: form.newPassword
      });
      if (res.token && res.user && applySessionUpdate) {
        applySessionUpdate(res.token, res.user);
      } else if (res.user) {
        setUser(res.user);
        localStorage.setItem('tps_user', JSON.stringify(res.user));
      }
      setMsg(res.message || 'Profile updated successfully');
      setForm((f) => ({ ...f, currentPassword: '', newPassword: '', confirmNewPassword: '' }));
    } catch (e2) {
      setErr(e2?.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5 max-w-xl">
      <div>
        <h1 className="font-heading font-bold text-2xl">Profile Settings</h1>
        <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">Update your personal details and change your account password.</p>
      </div>
      <form onSubmit={handleSave} className={`${cardCls} p-6 space-y-4`}>
        {msg && <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">{msg}</div>}
        {err && <div className="p-3 rounded-xl bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-300 text-xs font-semibold">{err}</div>}
        <div><label className={labelCls}>Full Name</label><input required className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
        <div><label className={labelCls}>Email (read-only)</label><input disabled className={inputCls} value={user?.email || ''} /></div>
        <div><label className={labelCls}>Phone</label><input className={inputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>

        <div className="border-t border-[#E5EAF2] dark:border-[#30313D] pt-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-heading font-bold text-sm">Change Password</h3>
            <button type="button" onClick={() => setShowPwd((v) => !v)} className="text-xs text-[#6255F5] inline-flex items-center gap-1 font-semibold">
              {showPwd ? <><EyeOff className="w-3.5 h-3.5" /> Hide</> : <><Eye className="w-3.5 h-3.5" /> Show</>}
            </button>
          </div>
          <div>
            <label className={labelCls}>Current Password</label>
            <input type={showPwd ? 'text' : 'password'} className={inputCls} value={form.currentPassword} onChange={(e) => setForm({ ...form, currentPassword: e.target.value })} placeholder="Required only when changing password" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>New Password</label>
              <input type={showPwd ? 'text' : 'password'} className={inputCls} value={form.newPassword} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} placeholder="Min 8 chars, letters + digit/symbol" />
            </div>
            <div>
              <label className={labelCls}>Confirm New Password</label>
              <input type={showPwd ? 'text' : 'password'} className={inputCls} value={form.confirmNewPassword} onChange={(e) => setForm({ ...form, confirmNewPassword: e.target.value })} placeholder="Re-enter new password" />
            </div>
          </div>
        </div>

        <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl bg-[#6255F5] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60">
          <Save className="w-4 h-4" /> {saving ? 'Updating...' : 'Update Profile'}
        </button>
      </form>
    </div>
  );
}
