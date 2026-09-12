import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link, useParams } from 'react-router-dom';
import { 
  ShieldCheck, Star, Sparkles, Phone, MessageSquare, 
  MapPin, CheckCircle2, ChevronDown, ChevronRight, 
  ArrowRight, Wrench, Laptop, Award, Cpu, Check, 
  ExternalLink, HelpCircle, Eye, ShoppingBag, Truck 
} from 'lucide-react';
import { Navbar, WhatsAppButton } from '../components/Navigation';
import { CartDrawer } from '../components/CartDrawer';
import { Footer } from '../components/InfoSections';
import { ProductQuickLookModal } from '../components/ProductQuickLookModal';
import { SEOHead } from '../components/SEOHead';
import { useApp } from '../context/AppContext';
import { SEO_PAGES, SEOPageConfig } from '../data/seoPagesData';
import { products as staticProducts } from '../data/products';
import { resolveProductImage, resolveProductPrice, resolveProductMrp } from '../utils/productUtils';

interface SEOLandingPageProps {
  pageId?: string;
}

export const SEOLandingPage: React.FC<SEOLandingPageProps> = ({ pageId: propPageId }) => {
  const { pageId: paramPageId } = useParams<{ pageId?: string }>();
  const pageKey = propPageId || paramPageId || 'refurbished-laptops-proddatur';
  const config: SEOPageConfig = SEO_PAGES[pageKey] || SEO_PAGES['refurbished-laptops-proddatur'];

  const { content, products: dbProducts, addToCart } = useApp();
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [quickLookProduct, setQuickLookProduct] = useState<any | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pageKey]);

  // Read editable SEO overrides from site_content if set in Admin Panel
  const pageTitle = content[`seo.${config.id}.title`] || config.defaultTitle;
  const pageMetaDesc = content[`seo.${config.id}.desc`] || config.defaultMetaDesc;
  const pageH1 = content[`seo.${config.id}.h1`] || config.defaultH1;
  const pageSubtitle = content[`seo.${config.id}.subtitle`] || config.defaultSubtitle;
  const phone = content['contact.phone_raw'] || '8712173339';
  const phoneDisplay = content['contact.phone'] || '+91 87121 73339';
  const whatsapp = content['contact.whatsapp_number'] || '918712173339';
  const addressLine1 = content['contact.address_line1'] || 'D.No 14/331, Church Complex Upstairs';
  const addressCity = content['contact.address_city'] || 'Proddatur, AP 516360';

  // Build JSON-LD Structured Data Schema for Google Indexing
  const schemaData = useMemo(() => {
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'LocalBusiness',
        'name': 'Universal Computers - ' + config.defaultH1,
        'image': 'https://universalcomputers.in/logo.png',
        'telephone': phoneDisplay,
        'email': 'uclaptopstore@gmail.com',
        'address': {
          '@type': 'PostalAddress',
          'streetAddress': addressLine1,
          'addressLocality': 'Proddatur',
          'addressRegion': 'Andhra Pradesh',
          'postalCode': '516360',
          'addressCountry': 'IN',
        },
        'url': 'https://universalcomputers.in' + config.path,
        'priceRange': '₹₹',
        'aggregateRating': {
          '@type': 'AggregateRating',
          'ratingValue': '4.8',
          'reviewCount': '233',
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        'itemListElement': [
          {
            '@type': 'ListItem',
            'position': 1,
            'name': 'Home',
            'item': 'https://universalcomputers.in/',
          },
          {
            '@type': 'ListItem',
            'position': 2,
            'name': pageH1,
            'item': 'https://universalcomputers.in' + config.path,
          },
        ],
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        'mainEntity': config.faqs.map((faq) => ({
          '@type': 'Question',
          'name': faq.question,
          'acceptedAnswer': {
            '@type': 'Answer',
            'text': faq.answer,
          },
        })),
      },
    ];
  }, [config, pageH1, phoneDisplay, addressLine1]);

  // Filter curated products matching category
  const relevantProducts = useMemo(() => {
    const rawList = dbProducts && dbProducts.length > 0 ? dbProducts : staticProducts;
    const formatted = rawList.map((p: any) => {
      const price = resolveProductPrice(p.price, p.name);
      const mrp = resolveProductMrp(p.mrp, price, p.name);
      return {
        id: String(p.id),
        name: p.name,
        brand: p.brand || 'Universal Computers',
        specs: p.specs || '',
        category: p.category || 'Laptops',
        tag: p.tag || '',
        price,
        mrp,
        savings: Math.max(0, mrp - price),
        discountPercent: mrp > 0 ? Math.round(((mrp - price) / mrp) * 100) : 0,
        image: resolveProductImage(p.image_url || p.image, p.name),
        secondaryImage: p.secondary_image_url || p.secondary_image ? resolveProductImage(p.secondary_image_url || p.secondary_image, p.name) : '',
        galleryImages: p.gallery_images || '',
      };
    });

    if (config.categoryFilter === 'All') {
      return formatted.slice(0, 8);
    }
    const filtered = formatted.filter((p) => 
      p.category.toLowerCase().includes(config.categoryFilter.toLowerCase()) ||
      (config.categoryFilter === 'Student' && (p.category.toLowerCase().includes('student') || p.price <= 25000)) ||
      (config.categoryFilter === 'Business' && (p.category.toLowerCase().includes('business') || p.category.toLowerCase().includes('high performance')))
    );
    return filtered.length > 0 ? filtered.slice(0, 8) : formatted.slice(0, 8);
  }, [dbProducts, config.categoryFilter]);

  const toggleFaq = (idx: number) => {
    setOpenFaqIndex(openFaqIndex === idx ? null : idx);
  };

  const otherPages = Object.values(SEO_PAGES).filter((p) => p.id !== config.id);

  return (
    <div className="bg-[#f8fafc] text-slate-900 min-h-screen font-['Inter',sans-serif] selection:bg-[#0B1E3D] selection:text-white">
      {/* Dynamic SEO Meta Tags, OpenGraph & Schema */}
      <SEOHead
        title={pageTitle}
        description={pageMetaDesc}
        canonicalUrl={`https://universalcomputers.in${config.path}`}
        keywords={config.defaultKeywords}
        schema={schemaData}
      />

      <Navbar />
      <CartDrawer />
      <WhatsAppButton />

      {/* Main Content Area */}
      <main className="pt-[90px] sm:pt-[105px] md:pt-[115px]">
        
        {/* ── BREADCRUMB ── */}
        <div className="bg-white border-b border-slate-200/80 py-3 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto flex items-center gap-2 text-xs text-slate-500 font-medium">
            <Link to="/" className="hover:text-brand-blue transition-colors">Home</Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <Link to="/products" className="hover:text-brand-blue transition-colors">Products</Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-900 font-bold truncate">{pageH1}</span>
          </div>
        </div>

        {/* ── HERO BANNER SECTION ── */}
        <section className="relative bg-[#0B1E3D] text-white py-14 sm:py-18 px-4 sm:px-6 lg:px-8 overflow-hidden">
          {/* Subtle Ambient Glows */}
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#E8A93B]/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-7xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* Left Content Area (7 Cols) */}
            <div className="lg:col-span-7 space-y-5">
              
              {/* Badge & Location Pill */}
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#E8A93B]/15 border border-[#E8A93B]/30 rounded-full text-xs font-bold uppercase tracking-wider text-[#E8A93B]">
                  <Sparkles className="w-3.5 h-3.5 text-[#E8A93B]" /> {config.badgeText}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 border border-white/15 rounded-full text-xs font-semibold text-slate-300">
                  <MapPin className="w-3.5 h-3.5 text-emerald-400" /> Church Complex, Proddatur
                </span>
              </div>

              {/* Unique H1 Heading */}
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white uppercase tracking-tight leading-[1.12]">
                {pageH1}
              </h1>

              {/* Subtitle */}
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal max-w-2xl">
                {pageSubtitle}
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <a
                  href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(config.whatsappMessage)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-7 py-3.5 bg-[#25D366] hover:bg-[#20ba59] text-slate-950 font-black text-xs sm:text-sm uppercase tracking-wider rounded-full shadow-lg shadow-green-500/20 flex items-center gap-2 transition-all active:scale-95 cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4 fill-slate-950" /> Inquire on WhatsApp
                </a>

                <a
                  href={`tel:${phone}`}
                  className="px-6 py-3.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs sm:text-sm uppercase tracking-wider rounded-full backdrop-blur-sm transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Phone className="w-4 h-4 text-[#E8A93B]" /> Call {phoneDisplay}
                </a>
              </div>

              {/* Micro Trust Points */}
              <div className="flex flex-wrap items-center gap-4 sm:gap-6 pt-3 text-[11px] sm:text-xs text-slate-400 font-medium">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" /> 1-Year Warranty Included
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#E8A93B]" /> 40-Point QC Passed
                </span>
                <span className="flex items-center gap-1.5">
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" /> 4.8★ (233+ Reviews)
                </span>
              </div>
            </div>

            {/* Right Feature Summary Card (5 Cols) */}
            <div className="lg:col-span-5 bg-white/5 border border-white/10 rounded-3xl p-6 sm:p-8 backdrop-blur-md shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="text-xs font-bold text-[#E8A93B] uppercase tracking-wider">
                  Store Assurance
                </span>
                <span className="text-xs font-bold text-emerald-400">
                  Ready Stock in Proddatur
                </span>
              </div>

              <div className="space-y-3 text-xs sm:text-sm text-slate-200">
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-xl bg-[#E8A93B]/20 text-[#E8A93B] flex items-center justify-center shrink-0 mt-0.5">
                    <Laptop className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-white block">Top Commercial Brands</span>
                    <span className="text-slate-300 text-xs">Dell Latitude, HP EliteBook & Lenovo ThinkPad.</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Truck className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-white block">Fast Regional Delivery</span>
                    <span className="text-slate-300 text-xs">Same-day pickup in Proddatur & express shipping across AP/Karnataka.</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Award className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-white block">Free Accessory Pack</span>
                    <span className="text-slate-300 text-xs">Every laptop includes a complimentary bag, mouse, cleaning kit & original OEM charger.</span>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-white/10">
                <a
                  href="#products-grid"
                  className="w-full py-3 bg-[#E8A93B] hover:bg-[#d8972a] text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer"
                >
                  View Available Stock <ChevronDown className="w-4 h-4" />
                </a>
              </div>
            </div>

          </div>
        </section>

        {/* ── KEY HIGHLIGHTS 4-CARD GRID ── */}
        <section className="py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold text-brand-blue uppercase tracking-wider block mb-1">
              Quality Guaranteed
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight uppercase">
              Why Universal Computers Is Proddatur’s #1 Choice
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {config.highlights.map((h, i) => (
              <div 
                key={i}
                className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm hover:shadow-lg hover:border-brand-blue/40 transition-all space-y-3 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-2xl bg-blue-50 text-[#133da6] flex items-center justify-center font-bold">
                      {i + 1}
                    </div>
                    {h.badge && (
                      <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-full border border-emerald-200">
                        {h.badge}
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-slate-900 leading-snug">
                    {h.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed mt-2 font-normal">
                    {h.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── SERVICES SECTION (IF LAPTOP SERVICE PAGE) ── */}
        {config.services && config.services.length > 0 && (
          <section className="bg-white py-14 px-4 sm:px-6 lg:px-8 border-y border-slate-200/80">
            <div className="max-w-7xl mx-auto">
              <div className="text-center max-w-2xl mx-auto mb-10">
                <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider block mb-1">
                  Comprehensive Repair Solutions
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight uppercase">
                  Laptop Repair & Upgrade Services in Proddatur
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Fast diagnosis, genuine spare components, and same-day turnaround on popular repair jobs.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {config.services.map((svc, i) => (
                  <div 
                    key={i}
                    className="bg-[#f8fafc] rounded-3xl p-6 border border-slate-200 hover:border-emerald-500 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                          <Wrench className="w-5 h-5" />
                        </div>
                        <span className="text-xs font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-lg">
                          {svc.priceEstimate}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 mb-1.5">
                        {svc.title}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed font-normal">
                        {svc.desc}
                      </p>
                    </div>
                    <div className="pt-4 mt-4 border-t border-slate-200/80 flex items-center justify-between text-[11px] text-slate-500 font-medium">
                      <span>⏱️ Turnaround: <strong>{svc.turnaround}</strong></span>
                      <a
                        href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(`Hi Universal Computers, I want to book laptop service for: ${svc.title}`)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-brand-blue font-bold hover:underline"
                      >
                        Book Now →
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ── CURATED PRODUCT SECTION ── */}
        <section id="products-grid" className="py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold text-[#E8A93B] uppercase tracking-wider block mb-1">
                Live Inventory in Proddatur
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight uppercase">
                Featured {config.categoryFilter === 'All' ? 'Refurbished Laptops' : `${config.categoryFilter} Laptops`}
              </h2>
            </div>
            <Link
              to="/products"
              className="text-xs font-bold text-brand-blue hover:text-[#0B1E3D] flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              Browse All 30+ Models <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relevantProducts.map((p) => {
              const formatPrice = (amt: number) => `₹${amt.toLocaleString('en-IN')}`;
              return (
                <div 
                  key={p.id}
                  className="bg-white rounded-3xl border border-slate-200 shadow-sm hover:shadow-xl hover:border-brand-blue/30 transition-all flex flex-col justify-between overflow-hidden group"
                >
                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                    {/* Top Badges */}
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider bg-slate-100 px-2 py-0.5 rounded-md">
                        {p.brand}
                      </span>
                      {p.tag && (
                        <span className="text-[10px] font-black text-white bg-[#0B1E3D] px-2 py-0.5 rounded-md uppercase">
                          {p.tag}
                        </span>
                      )}
                    </div>

                    {/* Image Area */}
                    <div className="w-full h-44 sm:h-48 rounded-2xl overflow-hidden bg-slate-50 flex items-center justify-center p-3 relative my-2">
                      <img 
                        src={p.image} 
                        alt={p.name} 
                        className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => { e.currentTarget.src = '/dell.jpeg'; }}
                      />
                      {p.discountPercent > 0 && (
                        <div className="absolute bottom-2 left-2 bg-[#E8A93B] text-slate-950 px-2 py-0.5 rounded-md text-[10px] font-black uppercase">
                          {p.discountPercent}% OFF
                        </div>
                      )}
                    </div>

                    {/* Product Name & Specs */}
                    <div>
                      <h3 className="text-xs sm:text-sm font-bold text-slate-900 line-clamp-2 leading-snug group-hover:text-brand-blue transition-colors">
                        {p.name}
                      </h3>
                      <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 font-normal">
                        {p.specs}
                      </p>
                    </div>

                    {/* Pricing */}
                    <div className="pt-3 mt-3 border-t border-slate-100 flex items-baseline justify-between">
                      <div>
                        <div className="text-base sm:text-lg font-black text-slate-900">
                          {formatPrice(p.price)}
                        </div>
                        {p.mrp > p.price && (
                          <div className="text-[11px] text-slate-400 line-through">
                            MRP {formatPrice(p.mrp)}
                          </div>
                        )}
                      </div>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                        1-Yr Warranty
                      </span>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="grid grid-cols-2 border-t border-slate-100 bg-slate-50/80 divide-x divide-slate-100">
                    <button
                      onClick={() => setQuickLookProduct(p)}
                      className="py-2.5 text-xs font-bold text-slate-700 hover:text-brand-blue flex items-center justify-center gap-1 transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" /> Quick View
                    </button>
                    <a
                      href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(`Hi Universal Computers, I am interested in buying ${p.name} (Price: ${formatPrice(p.price)}). Is this available in your Proddatur store?`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="py-2.5 text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center justify-center gap-1 transition-colors cursor-pointer bg-emerald-50/50"
                    >
                      <MessageSquare className="w-3.5 h-3.5" /> Order
                    </a>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-center mt-10">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#0B1E3D] hover:bg-[#133da6] text-white font-bold text-xs uppercase tracking-wider rounded-full shadow-md transition-all cursor-pointer"
            >
              View Full Store Catalog & Filters <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        {/* ── COMPARISON TABLE (IF CONFIGURED) ── */}
        {config.tableData && (
          <section className="py-14 px-4 sm:px-6 lg:px-8 bg-white border-y border-slate-200/80">
            <div className="max-w-5xl mx-auto">
              <div className="text-center max-w-2xl mx-auto mb-8">
                <span className="text-xs font-bold text-[#E8A93B] uppercase tracking-wider block mb-1">
                  Transparent Comparison
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight uppercase">
                  {config.tableData.title}
                </h2>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-slate-200 shadow-2xs">
                <table className="w-full text-left text-xs sm:text-sm border-collapse">
                  <thead>
                    <tr className="bg-[#0B1E3D] text-white">
                      {config.tableData.headers.map((h, i) => (
                        <th key={i} className="py-3.5 px-4 font-bold uppercase tracking-wider text-[11px] sm:text-xs">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {config.tableData.rows.map((row, i) => (
                      <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}>
                        <td className="py-3 px-4 font-bold text-slate-900">{row.feature}</td>
                        <td className="py-3 px-4 font-semibold text-emerald-700 bg-emerald-50/30">{row.val1}</td>
                        <td className="py-3 px-4 text-slate-600">{row.val2}</td>
                        <td className="py-3 px-4 text-slate-600">{row.val3}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* ── IN-DEPTH BUYER'S GUIDE & LOCAL INSIGHTS ── */}
        <section className="py-14 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-10">
          {config.guideSections.map((sec, idx) => (
            <div key={idx} className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/90 shadow-sm space-y-4">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                {sec.heading}
              </h2>
              {sec.paragraphs.map((p, pIdx) => (
                <p key={pIdx} className="text-xs sm:text-sm text-slate-700 leading-relaxed font-normal">
                  {p}
                </p>
              ))}
              {sec.bulletPoints && sec.bulletPoints.length > 0 && (
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                  {sec.bulletPoints.map((bp, bIdx) => (
                    <li key={bIdx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-800 font-medium">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{bp}</span>
                    </li>
                  ))}
                </ul>
              )}
              {sec.highlightBox && (
                <div className="mt-4 p-4 rounded-2xl bg-amber-50/80 border border-amber-200 text-xs sm:text-sm text-amber-900 font-semibold leading-relaxed">
                  {sec.highlightBox}
                </div>
              )}
            </div>
          ))}
        </section>

        {/* ── FAQ ACCORDION SECTION ── */}
        <section className="py-14 px-4 sm:px-6 lg:px-8 bg-white border-y border-slate-200/80">
          <div className="max-w-4xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-brand-blue text-xs font-bold uppercase tracking-wider mb-2">
                <HelpCircle className="w-3.5 h-3.5" /> Frequently Asked Questions
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight uppercase">
                Questions About {pageH1}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Everything you need to know about warranty, store inspection, pricing, and service in Proddatur.
              </p>
            </div>

            <div className="space-y-3">
              {config.faqs.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div 
                    key={idx}
                    className={`rounded-2xl border transition-all overflow-hidden ${
                      isOpen ? 'border-[#0B1E3D] bg-slate-50/50 shadow-xs' : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <button
                      onClick={() => toggleFaq(idx)}
                      className="w-full text-left py-4 px-5 sm:px-6 flex items-center justify-between gap-4 cursor-pointer font-bold text-xs sm:text-sm text-slate-900"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown 
                        className={`w-4 h-4 text-slate-500 transition-transform shrink-0 ${
                          isOpen ? 'rotate-180 text-[#0B1E3D]' : ''
                        }`} 
                      />
                    </button>
                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2 }}
                          className="px-5 sm:px-6 pb-5 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed font-normal border-t border-slate-100"
                        >
                          {faq.answer}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── STORE VISIT & CONTACT CTA BLOCK ── */}
        <section className="py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="bg-[#0B1E3D] rounded-3xl p-8 sm:p-12 text-white relative overflow-hidden shadow-2xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#E8A93B]/15 rounded-full blur-3xl pointer-events-none" />

            <div className="lg:col-span-8 space-y-4 relative z-10">
              <span className="text-xs font-bold text-[#E8A93B] uppercase tracking-widest block">
                Visit Our Proddatur Showroom
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white uppercase tracking-tight">
                {config.ctaHeadline}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl font-normal">
                {config.ctaSubtext}
              </p>
              
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(config.whatsappMessage)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-6 py-3.5 bg-[#25D366] hover:bg-[#20ba59] text-slate-950 font-black text-xs uppercase tracking-wider rounded-full shadow-lg flex items-center gap-2 cursor-pointer transition-all active:scale-95"
                >
                  <MessageSquare className="w-4 h-4 fill-slate-950" /> Message on WhatsApp
                </a>
                <a
                  href="https://maps.app.goo.gl/aeSvq9gcxcFew8iR8"
                  target="_blank"
                  rel="noreferrer"
                  className="px-6 py-3.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs uppercase tracking-wider rounded-full flex items-center gap-1.5 transition-all"
                >
                  <MapPin className="w-4 h-4 text-[#E8A93B]" /> Google Maps Directions
                </a>
              </div>
            </div>

            <div className="lg:col-span-4 bg-white/10 border border-white/15 rounded-2xl p-5 space-y-2.5 text-xs text-slate-200 backdrop-blur-sm">
              <div className="font-bold text-white uppercase text-xs tracking-wider mb-1">
                📍 Store Address:
              </div>
              <p className="text-slate-300 leading-relaxed font-normal">
                Universal Computers,<br />
                {addressLine1},<br />
                {addressCity}
              </p>
              <div className="pt-2 border-t border-white/10 text-slate-300">
                📞 Call: <a href={`tel:${phone}`} className="font-bold text-white hover:text-[#E8A93B]">{phoneDisplay}</a><br />
                ⏰ Mon–Sat: 9:00 AM – 8:30 PM (Sun: 10 AM – 6 PM)
              </div>
            </div>
          </div>
        </section>

        {/* ── RELATED PRODDATUR GUIDES & INTERNAL LINK HUB ── */}
        <section className="py-12 px-4 sm:px-6 lg:px-8 bg-[#f1f5f9] border-t border-slate-200">
          <div className="max-w-7xl mx-auto">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">
              Explore Popular IT Hubs & Guides in Proddatur
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {otherPages.map((op) => (
                <Link
                  key={op.id}
                  to={op.path}
                  className="bg-white p-4 rounded-2xl border border-slate-200/90 hover:border-brand-blue hover:shadow-md transition-all group flex items-center justify-between"
                >
                  <div className="min-w-0 pr-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Proddatur Guide
                    </span>
                    <h4 className="text-xs font-bold text-slate-800 group-hover:text-brand-blue truncate mt-0.5">
                      {op.defaultH1}
                    </h4>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-brand-blue group-hover:translate-x-1 transition-all shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        </section>

      </main>

      <Footer />

      {/* Quick Look Modal */}
      {quickLookProduct && (
        <ProductQuickLookModal
          product={quickLookProduct}
          isOpen={Boolean(quickLookProduct)}
          onClose={() => setQuickLookProduct(null)}
          onAddToCart={addToCart}
        />
      )}
    </div>
  );
};

export default SEOLandingPage;
