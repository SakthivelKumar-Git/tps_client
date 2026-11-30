import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Filter, X } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import ProductEnquiryModal from '../components/ProductEnquiryModal';
import EngineeringBackground from '../components/EngineeringBackground';
import { Reveal, StaggerContainer, StaggerItem } from '../components/MotionPrimitives';
import CustomSelect from '../components/admin/CustomSelect';
import { useCompany } from '../context/CompanyContext';
import { api } from '../services/api';

export default function Products() {
  const { brands: contextBrands } = useCompany();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [brandsList, setBrandsList] = useState(contextBrands || []);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'All');
  const [selectedBrand, setSelectedBrand] = useState(searchParams.get('brand') || 'All');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    let active = true;
    const loadCatalog = () => {
      setLoading(true);
      Promise.all([api.getProducts({ status: 'Active' }), api.getBrands()])
        .then(([prods, brs]) => {
          if (!active) return;
          if (Array.isArray(prods)) setProducts(prods.filter((p) => p.status !== 'Inactive'));
          if (Array.isArray(brs)) setBrandsList(brs.filter((b) => b.status !== 'Inactive'));
        })
        .catch(() => {})
        .finally(() => {
          if (active) setLoading(false);
        });
    };
    loadCatalog();
    window.addEventListener('website-content-updated', loadCatalog);
    return () => {
      active = false;
      window.removeEventListener('website-content-updated', loadCatalog);
    };
  }, []);

  const categories = [
    'All',
    'Pressure Pumps',
    'Water Pumps',
    'Pumps & Motors',
    'Heat Pumps',
    'Solar Water Heaters',
    'Water Heaters',
    'Pump Controllers',
    'Rainwater Filters',
    'Water Softeners'
  ];

  const brands = ['All', ...brandsList.map((b) => b.name)];

  useEffect(() => {
    const brandParam = searchParams.get('brand');
    const categoryParam = searchParams.get('category');
    if (brandParam) setSelectedBrand(brandParam);
    if (categoryParam) setSelectedCategory(categoryParam);
  }, [searchParams]);

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    const next = new URLSearchParams(searchParams);
    if (cat === 'All') next.delete('category');
    else next.set('category', cat);
    setSearchParams(next);
  };

  const handleBrandChange = (brand) => {
    setSelectedBrand(brand);
    const next = new URLSearchParams(searchParams);
    if (brand === 'All') next.delete('brand');
    else next.set('brand', brand);
    setSearchParams(next);
  };

  const clearFilters = () => {
    setSelectedCategory('All');
    setSelectedBrand('All');
    setSearchQuery('');
    setSearchParams({});
  };

  const filteredProducts = products.filter((product) => {
    const matchesCategory = selectedCategory === 'All' || product.category.toLowerCase() === selectedCategory.toLowerCase();
    const matchesBrand = selectedBrand === 'All' || product.brand.toLowerCase() === selectedBrand.toLowerCase();
    const matchesSearch =
      !searchQuery.trim() ||
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.shortDescription.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesBrand && matchesSearch;
  });

  return (
    <div className="bg-white">
      <section className="relative py-16 bg-brand-light/70 border-b border-slate-100 overflow-hidden">
        <EngineeringBackground variant="light" />
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <Reveal>
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-blue">
              Product Portfolio
            </span>
            <h1 className="mt-3 font-heading font-bold text-3xl sm:text-4xl text-brand-navy">
              Water Pumps, Motors &amp; Heating Systems
            </h1>
            <p className="mt-3 text-sm sm:text-base text-brand-slate leading-relaxed">
              Factory-backed pressure boosters, centrifugal motors, thermodynamic heat pumps, water softeners, and smart controllers.
            </p>
          </Reveal>
        </div>
      </section>

      <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Filter Bar */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-card space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search product name, brand, or category..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-8 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blue text-xs bg-brand-light/40"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="md:col-span-3">
              <CustomSelect
                searchable={false}
                value={selectedBrand}
                onChange={handleBrandChange}
                options={brands.map((b) => ({ value: b, label: b === 'All' ? 'All Brands' : b }))}
                ariaLabel="Filter by brand"
              />
            </div>

            <div className="md:col-span-3">
              <CustomSelect
                searchable={false}
                value={selectedCategory}
                onChange={handleCategoryChange}
                options={categories.map((c) => ({ value: c, label: c === 'All' ? 'All Categories' : c }))}
                ariaLabel="Filter by category"
              />
            </div>

            <div className="md:col-span-1">
              <button
                type="button"
                onClick={clearFilters}
                className="w-full py-2.5 px-2 rounded-xl bg-brand-light hover:bg-slate-200 text-brand-navy text-xs font-semibold transition-colors"
              >
                Reset
              </button>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryChange(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                  selectedCategory === cat
                    ? 'bg-brand-navy text-white'
                    : 'bg-brand-light text-brand-slate hover:text-brand-navy'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="text-xs text-brand-slate">
          Showing <strong className="text-brand-navy">{filteredProducts.length}</strong> products
          {selectedCategory !== 'All' && <span> in <strong className="text-brand-blue">{selectedCategory}</strong></span>}
          {selectedBrand !== 'All' && <span> · <strong className="text-brand-orange">{selectedBrand}</strong></span>}
        </div>

        {filteredProducts.length > 0 ? (
          <StaggerContainer key={`${selectedCategory}-${selectedBrand}`} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => (
              <StaggerItem key={product.id}>
                <ProductCard
                  product={product}
                  onQuickEnquire={(p) => {
                    setSelectedProduct(p);
                    setIsModalOpen(true);
                  }}
                />
              </StaggerItem>
            ))}
          </StaggerContainer>
        ) : (
          <div className="bg-brand-light rounded-2xl border border-slate-200 p-12 text-center space-y-3">
            <div className="w-12 h-12 bg-white text-brand-slate rounded-full flex items-center justify-center mx-auto">
              <Filter className="w-5 h-5" />
            </div>
            <h3 className="font-heading font-bold text-lg text-brand-navy">No products match your filter</h3>
            <p className="text-xs text-brand-slate max-w-sm mx-auto">
              Try adjusting your search terms or reset the brand and category filters.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="px-5 py-2.5 rounded-full bg-brand-navy text-white text-xs font-semibold hover:bg-brand-blue transition-colors"
            >
              Clear All Filters
            </button>
          </div>
        )}
      </div>

      <ProductEnquiryModal
        product={selectedProduct}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
