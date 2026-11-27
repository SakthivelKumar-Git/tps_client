import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  ShieldCheck, 
  MessageSquare, 
  Phone, 
  CheckCircle2, 
  Wrench, 
  FileText, 
  Layers, 
  Share2, 
  Cpu, 
  Award, 
  Check
} from 'lucide-react';
import ProductEnquiryModal from '../components/ProductEnquiryModal';
import { useCompany } from '../context/CompanyContext';
import { api } from '../services/api';

export default function ProductDetail() {
  const { company: companyData } = useCompany();
  const { slug } = useParams();
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.getProducts()
      .then((prods) => {
        if (Array.isArray(prods)) setProducts(prods);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-brand-slate">
        Loading product specifications...
      </div>
    );
  }

  const product = products.find(p => p.slug === slug || p.id === slug) || products[0];

  if (!product) {
    return (
      <div className="py-20 text-center space-y-4">
        <h2 className="font-heading font-bold text-2xl text-brand-navy">Product Not Found</h2>
        <Link to="/products" className="text-brand-blue hover:underline text-sm font-semibold">
          &larr; Back to Product Catalogue
        </Link>
      </div>
    );
  }

  const whatsappMessage = `Hello True Power Solutions, I would like to enquire about ${product.name} (${product.brand} - ${product.category}). Please share formal quote and installation availability in Salem.`;

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const relatedProducts = products
    .filter(p => p.id !== product.id && (p.category === product.category || p.brand === product.brand))
    .slice(0, 3);

  return (
    <div className="py-8 space-y-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Breadcrumb & Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-600 hover:text-brand-blue transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleShare}
            className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
            <span>{copied ? 'Link Copied' : 'Share'}</span>
          </button>
        </div>
      </div>

      {/* Main Product Showcase Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-card p-6 sm:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Left Column: Product Visual Render */}
          <div className="lg:col-span-5 space-y-4">
            <div className="relative h-80 sm:h-96 w-full rounded-2xl bg-gradient-to-b from-slate-50 to-slate-100 p-6 flex items-center justify-center border border-slate-100 overflow-hidden">
              <img
                src={product.image}
                alt={product.name}
                className="max-h-full max-w-full object-contain drop-shadow-xl"
              />
              <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-md text-xs font-bold text-brand-navy shadow-sm border border-slate-200">
                {product.brand}
              </div>
              <div className="absolute top-4 right-4 bg-brand-blue text-white px-3 py-1 rounded-full text-[11px] font-semibold">
                {product.category}
              </div>
            </div>

            {/* Authorised Supply Guarantee Box */}
            <div className="p-4 rounded-xl bg-blue-50/70 border border-brand-bright/20 flex items-start space-x-3 text-xs">
              <ShieldCheck className="w-5 h-5 text-brand-blue shrink-0 mt-0.5" />
              <div>
                <strong className="text-brand-navy block">Authorised Channel Supply:</strong>
                <span className="text-slate-600">
                  Backed by official manufacturer warranty and True Power Solutions certified installation in Salem.
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Information & Actions */}
          <div className="lg:col-span-7 space-y-5">
            <div>
              <span className="text-xs font-mono font-bold text-brand-orange uppercase tracking-wider">
                {product.brand} • {product.category}
              </span>
              <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-brand-navy mt-1">
                {product.name}
              </h1>
              <p className="mt-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                {product.overview || product.shortDescription}
              </p>
            </div>

            {/* CTA Action Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => setIsModalOpen(true)}
                className="flex-1 py-3.5 px-6 rounded-xl bg-brand-orange hover:bg-brand-orange-hover text-white font-bold text-xs shadow-brand-orange transition-all text-center"
              >
                Request Quotation &amp; Sizing
              </button>

              <a
                href={`https://wa.me/${companyData.whatsapp.number}?text=${encodeURIComponent(whatsappMessage)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-3.5 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow transition-all flex items-center justify-center space-x-2"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Enquire on WhatsApp</span>
              </a>

              <a
                href={`tel:${companyData.primaryPhone}`}
                className="py-3.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-brand-navy font-semibold text-xs border border-slate-200 flex items-center justify-center space-x-1.5"
                title="Call Engineer"
              >
                <Phone className="w-4 h-4 text-brand-orange" />
                <span>Call Hotline</span>
              </a>
            </div>

            {/* Key Features */}
            {product.keyFeatures && (
              <div className="pt-4 border-t border-slate-100 space-y-2.5">
                <h3 className="font-heading font-bold text-sm text-brand-navy">
                  Key Engineering Features
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {product.keyFeatures.map((feat, idx) => (
                    <div key={idx} className="flex items-start space-x-2 text-xs text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-brand-orange shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Technical Specifications & Applications Tabs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Technical Specifications Table */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-card space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
            <Cpu className="w-5 h-5 text-brand-blue" />
            <h2 className="font-heading font-bold text-lg text-brand-navy">
              Technical Specifications
            </h2>
          </div>

          {product.technicalSpecifications ? (
            <div className="divide-y divide-slate-100 text-xs">
              {Object.entries(product.technicalSpecifications).map(([param, value]) => (
                <div key={param} className="py-2.5 flex justify-between items-center">
                  <span className="text-slate-500 font-medium">{param}</span>
                  <span className="font-bold text-brand-dark text-right">{value}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500">Contact our engineering team for exact datasheet ratings.</p>
          )}

          {/* Warranty & Installation Notes */}
          <div className="pt-4 border-t border-slate-100 space-y-2 text-xs">
            {product.installationInfo && (
              <div className="p-3 bg-slate-50 rounded-xl">
                <strong className="text-brand-navy block mb-0.5">Installation Guidance:</strong>
                <span className="text-slate-600">{product.installationInfo}</span>
              </div>
            )}
            {product.warrantyInfo && (
              <div className="p-3 bg-blue-50/50 rounded-xl">
                <strong className="text-brand-blue block mb-0.5">Warranty &amp; Service:</strong>
                <span className="text-slate-600">{product.warrantyInfo}</span>
              </div>
            )}
          </div>
        </div>

        {/* Applications & Suitability */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-card space-y-4">
            <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
              <Layers className="w-5 h-5 text-brand-orange" />
              <h2 className="font-heading font-bold text-lg text-brand-navy">
                Recommended Applications
              </h2>
            </div>

            {product.applications ? (
              <ul className="space-y-2.5 text-xs text-slate-700">
                {product.applications.map((app, idx) => (
                  <li key={idx} className="flex items-start space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{app}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-500">Ideal for domestic, commercial, and light industrial applications.</p>
            )}
          </div>

          {/* Technical Consultation Callout */}
          <div className="bg-[#082B55] text-white rounded-2xl p-6 shadow-xl space-y-3">
            <span className="text-[10px] font-mono uppercase tracking-wider text-brand-orange font-bold">
              ENGINEER'S DIRECT LINE
            </span>
            <h3 className="font-heading font-bold text-lg text-white">
              Unsure about pump sizing or head loss?
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Connect with <strong>A. LOGANATHAN B.E.</strong> for exact hydraulic calculation, pipe sizing, and free on-site consultation.
            </p>
            <a
              href={`tel:${companyData.primaryPhone}`}
              className="inline-flex items-center space-x-2 text-xs font-bold text-brand-orange hover:underline pt-1"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call +91 91597 87878</span>
            </a>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="space-y-6 pt-4">
          <div className="flex justify-between items-center">
            <h2 className="font-heading font-bold text-xl text-brand-navy">
              Related Systems from {product.brand}
            </h2>
            <Link to="/products" className="text-xs font-bold text-brand-blue hover:underline">
              View All Products &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {relatedProducts.map(rel => (
              <div key={rel.id} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col justify-between">
                <div className="h-40 bg-slate-50 rounded-lg p-3 flex items-center justify-center mb-3">
                  <img src={rel.image} alt={rel.name} className="max-h-full max-w-full object-contain" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-brand-orange uppercase">{rel.brand}</span>
                  <h4 className="font-heading font-bold text-sm text-brand-navy line-clamp-1">{rel.name}</h4>
                  <p className="text-[11px] text-slate-500 line-clamp-2 mt-1">{rel.shortDescription}</p>
                </div>
                <div className="mt-4 pt-2 border-t border-slate-100">
                  <Link
                    to={`/products/${rel.slug || rel.id}`}
                    className="w-full inline-flex items-center justify-center text-xs font-semibold text-brand-blue hover:text-brand-orange transition-colors"
                  >
                    View System &rarr;
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal */}
      <ProductEnquiryModal
        product={product}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
