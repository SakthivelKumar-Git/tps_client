import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Phone, Mail, UserPlus, Send, MessageSquare, Clock } from 'lucide-react';
import { api } from '../../services/api';
import StatusBadge from '../../components/admin/StatusBadge';
import CustomSelect from '../../components/admin/CustomSelect';
import { useToast } from '../../components/admin/FeedbackModals';
import { formatDate, formatCurrency, inputCls, labelCls, cardCls } from '../../utils/crmUtils';

const LEAD_STATUSES = ['New', 'Contacted', 'Interested', 'Quotation Sent', 'Negotiation', 'Converted', 'Lost'];

export default function LeadDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [noteText, setNoteText] = useState('');
  const [commForm, setCommForm] = useState({ type: 'Call', summary: '' });

  const loadLead = async () => {
    setLoading(true);
    try {
      const data = await api.getLead(id);
      setLead(data);
    } catch {
      setLead(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLead();
  }, [id]);

  const handleStatusUpdate = async (status) => {
    await api.updateLead(lead.id, { status });
    loadLead();
  };

  const handleConvert = async () => {
    try {
      const res = await api.convertLead(lead.id);
      toast.success(res.message || 'Lead converted to customer');
      loadLead();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to convert lead');
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    await api.addLeadNote(lead.id, noteText.trim());
    setNoteText('');
    loadLead();
  };

  const handleAddComm = async (e) => {
    e.preventDefault();
    if (!commForm.summary.trim()) return;
    await api.addLeadCommunication(lead.id, commForm);
    setCommForm({ type: 'Call', summary: '' });
    loadLead();
  };

  if (loading) return <div className="p-8 text-xs text-[#64748B] dark:text-[#A1A4B3]">Loading lead profile...</div>;
  if (!lead) return <div className="p-8 text-sm font-semibold">Lead not found.</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => navigate('/admin/leads')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] dark:text-[#A1A4B3] hover:text-[#6255F5]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Leads</span>
          </button>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="font-heading font-bold text-2xl text-[#172B45] dark:text-[#F5F6FA]">
              {lead.customerName}
            </h1>
            <span className="px-2.5 py-0.5 rounded-lg bg-[#6255F5]/10 text-[#6255F5] dark:text-[#7185FF] text-xs font-bold">
              {lead.leadId}
            </span>
            <StatusBadge status={lead.status} />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <CustomSelect
            size="sm"
            searchable={false}
            value={lead.status}
            onChange={(val) => handleStatusUpdate(val)}
            options={LEAD_STATUSES}
            className="min-w-[155px]"
          />

          {lead.status !== 'Converted' ? (
            <button
              type="button"
              onClick={handleConvert}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Convert to Customer</span>
            </button>
          ) : (
            lead.convertedCustomer && (
              <Link
                to={`/admin/customers/${lead.convertedCustomer.id || lead.convertedCustomer._id || lead.convertedCustomer}`}
                className="px-4 py-2 rounded-xl bg-[#0757C8] text-white text-xs font-semibold"
              >
                View Customer Profile
              </Link>
            )
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Customer & Product Enquiry Info */}
        <div className="lg:col-span-5 space-y-5">
          <div className={`${cardCls} p-5 space-y-4`}>
            <h3 className="font-heading font-bold text-sm uppercase tracking-wider text-[#64748B] dark:text-[#A1A4B3]">
              Customer Information
            </h3>
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#64748B] dark:text-[#A1A4B3]">Phone</span>
                <a href={`tel:${lead.phone}`} className="font-semibold text-[#0757C8] dark:text-[#7185FF] inline-flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5" /> {lead.phone}
                </a>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B] dark:text-[#A1A4B3]">Email</span>
                <span className="font-medium inline-flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-[#64748B]" /> {lead.email || '—'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B] dark:text-[#A1A4B3]">City</span>
                <span className="font-medium">{lead.city || 'Salem'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B] dark:text-[#A1A4B3]">Lead Source</span>
                <span className="font-semibold">{lead.leadSource}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B] dark:text-[#A1A4B3]">Assigned Employee</span>
                <span className="font-semibold">{lead.assignedEmployeeName || 'Unassigned'}</span>
              </div>
            </div>
          </div>

          <div className={`${cardCls} p-5 space-y-3`}>
            <h3 className="font-heading font-bold text-sm uppercase tracking-wider text-[#64748B] dark:text-[#A1A4B3]">
              Product Enquiry
            </h3>
            <div className="space-y-2 text-xs">
              <div><span className="text-[#64748B] dark:text-[#A1A4B3]">Type:</span> <strong>{lead.enquiryType}</strong></div>
              <div><span className="text-[#64748B] dark:text-[#A1A4B3]">Brand:</span> <strong>{lead.brand || '—'}</strong></div>
              <div><span className="text-[#64748B] dark:text-[#A1A4B3]">Category:</span> <strong>{lead.category || '—'}</strong></div>
              <div><span className="text-[#64748B] dark:text-[#A1A4B3]">Product:</span> <strong>{lead.product || '—'}</strong></div>
              <div><span className="text-[#64748B] dark:text-[#A1A4B3]">Est. Value:</span> <strong>{formatCurrency(lead.estimatedValue)}</strong></div>
              <div className="p-3 rounded-xl bg-[#F4F7FC] dark:bg-[#242530] text-xs leading-relaxed mt-2">
                {lead.message || lead.subject || 'No enquiry message recorded.'}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Communications, Notes, Follow-ups & Timeline */}
        <div className="lg:col-span-7 space-y-5">
          {/* Communication History */}
          <div className={`${cardCls} p-5 space-y-4`}>
            <h3 className="font-heading font-bold text-base">Communication History</h3>
            <form onSubmit={handleAddComm} className="flex flex-col sm:flex-row gap-2">
              <CustomSelect
                size="sm"
                searchable={false}
                value={commForm.type}
                onChange={(val) => setCommForm({ ...commForm, type: val })}
                options={['Call', 'WhatsApp', 'Email', 'Site Visit', 'Note']}
                className="sm:w-36"
              />
              <input
                type="text"
                value={commForm.summary}
                onChange={(e) => setCommForm({ ...commForm, summary: e.target.value })}
                placeholder="Log call outcome, quotation sent, site visit feedback..."
                className={inputCls}
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold shrink-0 inline-flex items-center gap-1"
              >
                <Send className="w-3.5 h-3.5" /> Log
              </button>
            </form>

            <div className="space-y-2.5 max-h-56 overflow-y-auto">
              {(lead.communications || []).map((c, i) => (
                <div key={c._id || i} className="p-3 rounded-xl bg-[#F4F7FC] dark:bg-[#242530] text-xs flex justify-between gap-3">
                  <div>
                    <span className="font-bold text-[#6255F5] dark:text-[#7185FF] mr-2">[{c.type}]</span>
                    <span>{c.summary}</span>
                  </div>
                  <span className="text-[11px] text-[#64748B] dark:text-[#A1A4B3] whitespace-nowrap">
                    {formatDate(c.createdAt, true)}
                  </span>
                </div>
              ))}
              {(lead.communications || []).length === 0 && (
                <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">No communications logged yet.</p>
              )}
            </div>
          </div>

          {/* Internal Notes */}
          <div className={`${cardCls} p-5 space-y-4`}>
            <h3 className="font-heading font-bold text-base flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#FF8A24]" /> Internal Notes
            </h3>
            <form onSubmit={handleAddNote} className="flex gap-2">
              <input
                type="text"
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Add internal sales note..."
                className={inputCls}
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#082B55] dark:bg-[#7185FF] text-white text-xs font-semibold shrink-0"
              >
                Add Note
              </button>
            </form>
            <div className="space-y-2">
              {(lead.notesList || []).map((n, i) => (
                <div key={n._id || i} className="p-3 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] text-xs">
                  <p>{n.text}</p>
                  <span className="text-[10px] text-[#64748B] dark:text-[#A1A4B3]">
                    {n.addedBy} · {formatDate(n.createdAt, true)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Activity Timeline */}
          <div className={`${cardCls} p-5 space-y-3`}>
            <h3 className="font-heading font-bold text-base flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#0757C8]" /> Lead Activity Timeline
            </h3>
            <div className="space-y-2.5">
              {(lead.timeline || []).map((t) => (
                <div key={t.id} className="flex items-start justify-between gap-3 text-xs border-l-2 border-[#6255F5] pl-3 py-1">
                  <div>
                    <div className="font-semibold">{t.description}</div>
                    <div className="text-[11px] text-[#64748B] dark:text-[#A1A4B3]">By {t.performedByName}</div>
                  </div>
                  <span className="text-[11px] text-[#64748B] dark:text-[#A1A4B3] whitespace-nowrap">
                    {formatDate(t.createdAt, true)}
                  </span>
                </div>
              ))}
              {(lead.timeline || []).length === 0 && (
                <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
                  Created on {formatDate(lead.createdAt, true)}.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
