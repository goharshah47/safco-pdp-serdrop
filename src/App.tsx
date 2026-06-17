/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Search, 
  ShoppingCart, 
  Phone, 
  Truck, 
  ShieldCheck, 
  Check, 
  ChevronRight, 
  ChevronLeft, 
  Star, 
  X, 
  FileText, 
  AlertTriangle, 
  Heart, 
  Info, 
  List, 
  ThumbsUp, 
  ArrowRight,
  Plus,
  Minus,
  MessageSquare
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ProductVariant, ProductReview, CrossSellProduct } from './types';
import { CAVIWIPES_VARIANTS, CAVIWIPES_REVIEWS, BEST_VALUE_CROSS_SELLS, TRENDING_PRODUCTS } from './data';

// Helper image paths (the generated assets)
const IMAGE_CANISTER = '/src/assets/images/caviwipes_product_canister_1781686998040.jpg';
const IMAGE_BIBS = '/src/assets/images/dental_patient_bibs_1781687020144.jpg';
const IMAGE_ANGLES = '/src/assets/images/disposable_prophy_angles_1781687040504.jpg';

// Main Application
export default function App() {
  // --- STATE MANAGERS ---
  const [variants, setVariants] = useState<ProductVariant[]>(CAVIWIPES_VARIANTS);
  const [reviews, setReviews] = useState<ProductReview[]>(CAVIWIPES_REVIEWS);
  const [activeVariantIndex, setActiveVariantIndex] = useState<number>(0);
  
  // Quantities for main hero & each variant row
  const [heroQty, setHeroQty] = useState<number>(1);
  const [rowQuantities, setRowQuantities] = useState<{ [key: string]: number }>({
    "2502011": 1,
    "2502024": 1,
    "2502045": 1
  });

  // Image Gallery selection
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
  const imagesList = [
    { src: IMAGE_CANISTER, alt: "CaviWipes Canister - Product Front View" },
    { src: IMAGE_BIBS, alt: "Medical Disposable Dental Bibs - Material Highlight" },
    { src: IMAGE_ANGLES, alt: "Prophy Angles - Healthcare Use Case" }
  ];

  // Image Zoom coordinates
  const [zoomPos, setZoomPos] = useState({ x: 0, y: 0, show: false });
  const zoomContainerRef = useRef<HTMLDivElement>(null);

  // Cart Store
  const [cartOpen, setCartOpen] = useState<boolean>(false);
  const [cartItems, setCartItems] = useState<Array<{
    variant: ProductVariant;
    qty: number;
    unitPrice: number;
  }>>([]);

  // Sticky navigation bar display trigger
  const [showStickyBar, setShowStickyBar] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>("products");

  // Reviews Interactive Filter and Search
  const [reviewSearchQuery, setReviewSearchQuery] = useState<string>("");
  const [reviewRatingFilter, setReviewRatingFilter] = useState<number | string>("all");
  const [reviewMediaFilter, setReviewMediaFilter] = useState<boolean>(false);
  
  // "Write Review" states
  const [showWriteReview, setShowWriteReview] = useState<boolean>(false);
  const [newReviewName, setNewReviewName] = useState<string>("");
  const [newReviewRating, setNewReviewRating] = useState<number>(5);
  const [newReviewTitle, setNewReviewTitle] = useState<string>("");
  const [newReviewBody, setNewReviewBody] = useState<string>("");
  const [newReviewError, setNewReviewError] = useState<string>("");

  // Section Refs for smooth scroll & active tracking
  const heroRef = useRef<HTMLElement>(null);
  const productsTableRef = useRef<HTMLElement>(null);
  const descriptionRef = useRef<HTMLElement>(null);
  const reviewsRef = useRef<HTMLElement>(null);
  const crossSellRef = useRef<HTMLElement>(null);

  // Update sticky navbar and tab tracking on scroll
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      
      // Sticky bar should appear after hero details are scrolled out
      if (scrollY > 550) {
        setShowStickyBar(true);
      } else {
        setShowStickyBar(false);
      }

      // Track active tabs on scroll
      const getOffset = (ref: React.RefObject<HTMLElement | null>) => {
        if (!ref.current) return Infinity;
        const rect = ref.current.getBoundingClientRect();
        return Math.abs(rect.top);
      };

      const tableOffset = getOffset(productsTableRef);
      const descOffset = getOffset(descriptionRef);
      const revOffset = getOffset(reviewsRef);
      const crossOffset = getOffset(crossSellRef);

      const minOffset = Math.min(tableOffset, descOffset, revOffset, crossOffset);
      if (minOffset === tableOffset) {
        setActiveTab("products");
      } else if (minOffset === descOffset) {
        setActiveTab("description");
      } else if (minOffset === revOffset) {
        setActiveTab("reviews");
      } else if (minOffset === crossOffset) {
        setActiveTab("cross-sells");
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Set initial scroll values
  const scrollToSection = (ref: React.RefObject<HTMLElement | null>, tabName: string) => {
    setActiveTab(tabName);
    if (ref.current) {
      const headerOffset = 140; // accommodate header + sticky tabs heights
      const elementPosition = ref.current.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
      
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  // --- DERIVED CART CALCULATIONS ---
  const activeVariant = variants[activeVariantIndex];

  // Helper function to find tiered price based on quantity
  const getTieredUnitPrice = (variant: ProductVariant, qty: number): number => {
    let price = variant.tieredPricing[0].price;
    // Iterate through tiers (sorted descending by quantity)
    const sortedTiers = [...variant.tieredPricing].sort((a,b) => b.minQty - a.minQty);
    for (const tier of sortedTiers) {
      if (qty >= tier.minQty) {
        price = tier.price;
        break;
      }
    }
    return price;
  };

  const getSubtotal = () => {
    return cartItems.reduce((sum, item) => sum + (item.unitPrice * item.qty), 0);
  };

  const getTotalUnitsCount = () => {
    return cartItems.reduce((sum, item) => sum + item.qty, 0);
  };

  // Add Item to Cart (general purpose)
  const handleAddToCart = (variant: ProductVariant, qty: number) => {
    if (qty <= 0) return;
    
    setCartItems(prevItems => {
      const existingIdx = prevItems.findIndex(item => item.variant.itemNumber === variant.itemNumber);
      let updatedItems = [...prevItems];
      
      if (existingIdx > -1) {
        const newQty = updatedItems[existingIdx].qty + qty;
        const newUnitPrice = getTieredUnitPrice(variant, newQty);
        updatedItems[existingIdx] = {
          variant,
          qty: newQty,
          unitPrice: newUnitPrice
        };
      } else {
        const unitPrice = getTieredUnitPrice(variant, qty);
        updatedItems.push({
          variant,
          qty,
          unitPrice
        });
      }
      
      // Recalculate tiered pricing for all items (just in case)
      return updatedItems.map(item => ({
        ...item,
        unitPrice: getTieredUnitPrice(item.variant, item.qty)
      }));
    });
    
    // Automatically reveal the cart panel
    setCartOpen(true);
  };

  // Remove / Update Cart Item Quantities inside Drawer
  const updateCartItemQty = (itemNumber: string, newQty: number) => {
    if (newQty <= 0) {
      setCartItems(prev => prev.filter(item => item.variant.itemNumber !== itemNumber));
      return;
    }
    setCartItems(prev => prev.map(item => {
      if (item.variant.itemNumber === itemNumber) {
        return {
          ...item,
          qty: newQty,
          unitPrice: getTieredUnitPrice(item.variant, newQty)
        };
      }
      return item;
    }));
  };

  // --- REVIEWS STATISTICS & FILTERING ---
  const reviewScores = useMemo(() => {
    const total = reviews.length;
    const count5 = reviews.filter(r => r.rating === 5).length;
    const count4 = reviews.filter(r => r.rating === 4).length;
    const count3 = reviews.filter(r => r.rating === 3).length;
    const count2 = reviews.filter(r => r.rating === 2).length;
    const count1 = reviews.filter(r => r.rating === 1).length;

    const sum = reviews.reduce((acc, curr) => acc + curr.rating, 0);
    const average = total > 0 ? Number((sum / total).toFixed(2)) : 0;

    return {
      total,
      average,
      count5,
      count4,
      count3,
      count2,
      count1,
      pct5: total > 0 ? (count5 / total) * 100 : 0,
      pct4: total > 0 ? (count4 / total) * 100 : 0,
      pct3: total > 0 ? (count3 / total) * 100 : 0,
      pct2: total > 0 ? (count2 / total) * 100 : 0,
      pct1: total > 0 ? (count1 / total) * 100 : 0,
    };
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    return reviews.filter(rev => {
      // 1. Text Search query
      const matchesSearch = 
        rev.reviewer.toLowerCase().includes(reviewSearchQuery.toLowerCase()) ||
        rev.title.toLowerCase().includes(reviewSearchQuery.toLowerCase()) ||
        rev.body.toLowerCase().includes(reviewSearchQuery.toLowerCase());
      
      // 2. Star Rating Filter
      const matchesRating = reviewRatingFilter === "all" || rev.rating === Number(reviewRatingFilter);

      // 3. User Mock Media state
      const matchesMedia = !reviewMediaFilter || rev.body.includes("office") || rev.body.includes("canister");

      return matchesSearch && matchesRating && matchesMedia;
    });
  }, [reviews, reviewSearchQuery, reviewRatingFilter, reviewMediaFilter]);

  // Handle Voting "Helpful"
  const handleReviewFeedback = (id: string, dir: 'up' | 'down') => {
    setReviews(prev => prev.map(rev => {
      if (rev.id === id) {
        if (rev.userVoted) return rev; // only allowed to vote once
        return {
          ...rev,
          helpfulCount: dir === 'up' ? rev.helpfulCount + 1 : rev.helpfulCount,
          userVoted: dir === 'up' ? 'yes' : 'no'
        };
      }
      return rev;
    }));
  };

  // Submit dynamic user review
  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewName.trim() || !newReviewTitle.trim() || !newReviewBody.trim()) {
      setNewReviewError("All fields must be filled out before submitting.");
      return;
    }

    const newRevObj: ProductReview = {
      id: `new-rev-${Date.now()}`,
      reviewer: newReviewName,
      isVerified: true,
      date: new Date().toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' }),
      rating: newReviewRating,
      title: newReviewTitle,
      body: newReviewBody,
      helpfulCount: 0
    };

    setReviews([newRevObj, ...reviews]);
    
    // reset form fields
    setNewReviewName("");
    setNewReviewRating(5);
    setNewReviewTitle("");
    setNewReviewBody("");
    setNewReviewError("");
    setShowWriteReview(false);
  };

  // --- IMAGE ZOOM EVENT HANDLERS ---
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!zoomContainerRef.current) return;
    const { left, top, width, height } = zoomContainerRef.current.getBoundingClientRect();
    const x = e.clientX - left;
    const y = e.clientY - top;

    // Boundary check
    if (x < 0 || x > width || y < 0 || y > height) {
      setZoomPos(prev => ({ ...prev, show: false }));
    } else {
      setZoomPos({ x, y, show: true });
    }
  };

  const handleMouseLeave = () => {
    setZoomPos(prev => ({ ...prev, show: false }));
  };

  // Dynamic values based on selected quantities for hero
  const currentHeroUnitPrice = getTieredUnitPrice(activeVariant, heroQty);

  return (
    <div className="min-h-screen bg-[#fcfcfc] text-[#1a1a1a] flex flex-col font-sans antialiased text-[14px] leading-relaxed select-none">
      
      {/* 🚀 B2B EXCLUSIVE FLOATING NEWSLETTER BADGE (CRO SIGNALS IN MARGINS BUT POLISHED) */}
      <div className="fixed right-0 top-1/3 transform translate-y-1/2 z-40 bg-[#185fa5] text-white p-2 rounded-l-md hover:bg-[#124d8a] transition-all cursor-pointer shadow-lg hidden lg:block"
           onClick={() => scrollToSection(reviewsRef, "reviews")}>
        <div className="writing-mode-vertical flex items-center gap-1.5 py-2 font-semibold">
          <MessageSquare size={16} />
          <span className="text-[12px] uppercase tracking-wider">★ B2B Feedback</span>
        </div>
      </div>

      {/* --- HEADER --- */}
      <header className="bg-white border-b border-gray-200">
        {/* Top Notification Bar */}
        <div className="bg-[#185fa5] text-white py-1.5 px-4 text-[12px] font-medium flex justify-between items-center max-w-7xl mx-auto sm:px-6 lg:px-8 w-full">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <Phone size={13} />
              (800) 621-2178
            </span>
            <span className="hidden md:inline text-blue-100">|</span>
            <span className="hidden md:flex items-center gap-1">
              <Truck size={13} />
              Free Shipping on Orders Over $99
            </span>
          </div>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:underline">B2B Special Pricing Agreement</a>
            <a href="#" className="hover:underline">SDS Datasheets</a>
          </div>
        </div>

        {/* Main Header Row */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 w-full">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <span className="text-[#185fa5] font-extrabold text-[28px] tracking-tight flex items-center">
              safco
              <span className="text-[#1a6b3c] font-light text-[22px] ml-0.5">dental supply</span>
            </span>
            <span className="bg-[#1a6b3c]/10 text-[#1a6b3c] text-[10px] font-extrabold uppercase px-2 py-0.5 rounded tracking-wide h-fit mt-1">
              Direct Partner
            </span>
          </div>

          {/* Search Box */}
          <div className="w-full sm:max-w-md md:max-w-xl">
            <div className="relative flex rounded-md shadow-sm">
              <input 
                type="text" 
                placeholder="Search catalog by keyword, product name, item #..." 
                className="w-full pl-3 pr-10 py-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-1 focus:ring-[#185fa5] focus:border-[#185fa5] text-[13px]"
              />
              <button className="bg-[#185fa5] hover:bg-[#124d8a] text-white px-4 rounded-r-md flex items-center justify-center transition-colors">
                <Search size={18} />
              </button>
            </div>
            <div className="flex items-center gap-2 mt-1.5 text-[11px] text-gray-500 overflow-x-auto whitespace-nowrap pb-1">
              <span className="font-semibold text-gray-700">Quick:</span>
              <a href="#" className="underline hover:text-[#185fa5]">wipes</a>
              <span>•</span>
              <a href="#" className="underline hover:text-[#185fa5]">masks</a>
              <span>•</span>
              <a href="#" className="underline hover:text-[#185fa5]">sterile bibs</a>
              <span>•</span>
              <a href="#" className="underline hover:text-[#185fa5]">prophy</a>
              <span>•</span>
              <a href="#" className="underline hover:text-[#185fa5]">nitrile gloves</a>
            </div>
          </div>

          {/* Account & Cart actions */}
          <div className="flex items-center gap-4">
            <div className="text-right hidden md:block">
              <p className="text-[12px] text-gray-500 font-medium leading-none">Logged in as Office No. 9</p>
              <p className="text-[14px] text-gray-800 font-bold hover:text-[#185fa5] cursor-pointer">Test 123 Account ▼</p>
            </div>

            {/* Micro Shopping Cart Counter */}
            <button 
              onClick={() => setCartOpen(true)}
              className="bg-gray-100 hover:bg-gray-200 text-[#1a1a1a] p-2 px-3.5 rounded-md flex items-center gap-2 transition-all relative border border-gray-200"
            >
              <ShoppingCart size={18} className="text-[#185fa5]" />
              <span className="font-bold hidden sm:inline">Cart</span>
              <span className="bg-[#1a6b3c] text-white text-[11px] font-extrabold w-5 h-5 rounded-full flex items-center justify-center">
                {getTotalUnitsCount()}
              </span>
            </button>
          </div>
        </div>

        {/* Secondary Category Navigation */}
        <nav className="border-t border-gray-200 bg-gray-50 text-[13px] font-semibold text-gray-700">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-6 overflow-x-auto py-3">
            <a href="#" className="text-gray-900 border-b-2 border-[#185fa5] pb-0.5">All Products</a>
            <a href="#" className="hover:text-[#185fa5] transition-colors whitespace-nowrap">Restorative & Preventives</a>
            <a href="#" className="hover:text-[#185fa5] transition-colors whitespace-nowrap">Services & Equipment</a>
            <a href="#" className="hover:text-[#185fa5] transition-colors whitespace-nowrap">Laboratory</a>
            <a href="#" className="hover:text-[#185fa5] transition-colors whitespace-nowrap">Endodontics</a>
            <a href="#" className="hover:text-[#185fa5] transition-colors whitespace-nowrap text-[#185fa5] flex items-center gap-1 font-bold whitespace-nowrap">
              <span>★ Special Offers</span>
            </a>
            <a href="#" className="ml-auto text-[#1a6b3c] hover:underline font-bold whitespace-nowrap">Order History & Quick Order</a>
          </div>
        </nav>
      </header>

      {/* --- SCROLL-TRIGGERED STICKY BAR --- */}
      <AnimatePresence>
        {showStickyBar && (
          <motion.div 
            initial={{ y: -60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -60, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed top-0 left-0 right-0 z-50 bg-white border-b-2 border-slate-200 shadow-md"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img 
                  src={IMAGE_CANISTER} 
                  alt="Sticky CaviWipes Thumbnail" 
                  className="w-10 h-10 object-contain bg-gray-50 border border-gray-200 p-0.5 rounded"
                />
                <div>
                  <h4 className="font-bold text-gray-900 leading-tight">CaviWipes™ Disinfecting Towelettes</h4>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-gray-500 font-semibold">METREX</span>
                    <span className="text-[#1a6b3c] font-extrabold text-[13px]">From $9.99</span>
                    <span className="text-[11px] bg-[#1a6b3c]/10 text-[#1a6b3c] font-bold px-1.5 rounded">In stock</span>
                  </div>
                </div>
              </div>

              {/* Sticky Bar Controls */}
              <div className="flex items-center gap-4">
                {/* Variant Fast Selector */}
                <select 
                  value={activeVariantIndex}
                  onChange={(e) => {
                    const idx = Number(e.target.value);
                    setActiveVariantIndex(idx);
                    setActiveImageIndex(0); // switch back to canister
                  }}
                  className="bg-gray-50 border border-gray-300 rounded p-1.5 text-[12px] text-gray-700 font-semibold focus:outline-none focus:ring-1 focus:ring-[#185fa5]"
                >
                  {variants.map((v, idx) => (
                    <option key={v.itemNumber} value={idx}>
                      {v.itemNumber} - {v.size.split(',')[0]} (Reg: ${v.tieredPricing[0].price})
                    </option>
                  ))}
                </select>

                {/* Sticky Qty Picker */}
                <div className="flex items-center border border-gray-300 rounded bg-white">
                  <button 
                    onClick={() => setHeroQty(prev => Math.max(1, prev - 1))}
                    className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors"
                  >
                    <Minus size={14} />
                  </button>
                  <input 
                    type="number" 
                    value={heroQty}
                    onChange={(e) => {
                      const val = Math.max(1, Number(e.target.value));
                      setHeroQty(val);
                    }}
                    className="w-10 text-center font-bold text-gray-800 text-[13px] border-none focus:outline-none"
                  />
                  <button 
                    onClick={() => setHeroQty(prev => prev + 1)}
                    className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors"
                  >
                    <Plus size={14} />
                  </button>
                </div>

                <button 
                  onClick={() => handleAddToCart(activeVariant, heroQty)}
                  className="bg-[#1a6b3c] hover:bg-[#15542f] text-white hover:scale-[1.02] transform transition-all font-bold px-5 py-2 rounded flex items-center gap-2 shadow"
                >
                  <ShoppingCart size={15} />
                  <span>Add to Cart</span>
                </button>
              </div>
            </div>

            {/* Quick Sticky Tabs */}
            <div className="border-t border-gray-100 bg-gray-55 flex items-center justify-center gap-10 text-[12px] font-bold text-gray-600 py-1.5 shadow-inner">
              <button 
                onClick={() => scrollToSection(productsTableRef, "products")}
                className={`transition-colors hover:text-[#185fa5] ${activeTab === 'products' ? 'text-[#185fa5] border-b-2 border-[#185fa5] px-1' : ''}`}
              >
                Products & Variants Table
              </button>
              <button 
                onClick={() => scrollToSection(descriptionRef, "description")}
                className={`transition-colors hover:text-[#185fa5] ${activeTab === 'description' ? 'text-[#185fa5] border-b-2 border-[#185fa5] px-1' : ''}`}
              >
                Specification Description
              </button>
              <button 
                onClick={() => scrollToSection(reviewsRef, "reviews")}
                className={`transition-colors hover:text-[#185fa5] ${activeTab === 'reviews' ? 'text-[#185fa5] border-b-2 border-[#185fa5] px-1' : ''}`}
              >
                Verified Testimonials ({reviews.length})
              </button>
              <button 
                onClick={() => scrollToSection(crossSellRef, "cross-sells")}
                className={`transition-colors hover:text-[#185fa5] ${activeTab === 'cross-sells' ? 'text-[#185fa5] border-b-2 border-[#185fa5] px-1' : ''}`}
              >
                Related Dental Inventory
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- BREADCRUMBS --- */}
      <section className="bg-gray-100 border-b border-gray-200 py-2">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-[12px] text-gray-500 font-medium flex items-center gap-1">
          <a href="#" className="hover:text-gray-800 transition-colors">Home</a>
          <ChevronRight size={12} className="text-gray-400" />
          <a href="#" className="hover:text-gray-800 transition-colors">Dental Supplies</a>
          <ChevronRight size={12} className="text-gray-400" />
          <a href="#" className="hover:text-gray-800 transition-colors">Infection Control</a>
          <ChevronRight size={12} className="text-gray-400" />
          <a href="#" className="hover:text-gray-800 transition-colors">Disinfecting Wipes</a>
          <ChevronRight size={12} className="text-gray-400" />
          <span className="text-gray-850 font-bold">CaviWipes</span>
        </div>
      </section>

      {/* --- HERO SECTION --- */}
      <main ref={heroRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-grow">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* LEFT COLUMN: HERO IMAGE ZOOM SYSTEM */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            {/* Live Zoom Main Image Container */}
            <div 
              ref={zoomContainerRef}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              className="relative bg-white border border-gray-200 rounded-lg p-4 flex items-center justify-center cursor-crosshair overflow-hidden aspect-square shadow-sm select-none"
            >
              <img 
                src={imagesList[activeImageIndex].src} 
                alt={imagesList[activeImageIndex].alt} 
                className="max-h-[380px] max-w-full object-contain pointer-events-none"
              />

              {/* Magnifying Glass Indicator */}
              {zoomPos.show && (
                <div 
                  className="zoom-lens"
                  style={{
                    left: `${zoomPos.x - 70}px`,
                    top: `${zoomPos.y - 70}px`,
                    backgroundImage: `url(${imagesList[activeImageIndex].src})`,
                    backgroundSize: '1200px 1200px', // high zoom factor
                    backgroundPosition: `-${zoomPos.x * 2.8}px -${zoomPos.y * 2.8}px`
                  }}
                />
              )}

              {/* Custom Magnifier Cue Overlay */}
              {!zoomPos.show && (
                <div className="absolute bottom-2.5 right-2.5 bg-gray-900/10 text-gray-700 text-[10px] font-bold py-1 px-2 rounded backdrop-blur-xs flex items-center gap-1 border border-gray-200/20">
                  <Search size={10} />
                  <span>Hover to Zoom Product</span>
                </div>
              )}
            </div>

            {/* Thumbnail Navigation Grid */}
            <div className="grid grid-cols-3 gap-3">
              {imagesList.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`border rounded-md p-1.5 bg-white overflow-hidden aspect-square flex items-center justify-center transition-all ${
                    activeImageIndex === idx 
                      ? 'border-[#185fa5] ring-2 ring-[#185fa5]/10 scale-[1.03]' 
                      : 'border-gray-200 hover:border-gray-400'
                  }`}
                >
                  <img src={img.src} alt={img.alt} className="max-h-full max-w-full object-contain" />
                </button>
              ))}
            </div>

            {/* Micro CRO Security Trust Footer */}
            <div className="bg-gray-50 border border-gray-100 rounded-md p-3 flex gap-3.5 mt-2">
              <ShieldCheck className="text-[#1a6b3c] shrink-0 mt-0.5" size={18} />
              <div>
                <p className="text-[12px] font-bold text-gray-800">Direct Dental Sourcing</p>
                <p className="text-[11px] text-gray-500">Authorized US Distributor. Dynamic lot-tracked sterile storage parameters strictly followed on all items.</p>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: HERO DETAILS, CTAs & TRUST SIGNS */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            {/* Brand & Stars Summary Row */}
            <div className="flex items-center justify-between border-b border-gray-200 pb-3">
              <div className="flex flex-col">
                <span className="text-gray-500 font-extrabold text-[12px] uppercase tracking-widest leading-none">
                  Metrex Research
                </span>
                <span className="text-[11px] text-[#185fa5] font-semibold mt-1">Mfr Part #: {activeVariant.mfrNumber} | Safco SKU Prefix: 2502</span>
              </div>

              {/* Star Rating Hook */}
              <div 
                onClick={() => scrollToSection(reviewsRef, "reviews")}
                className="flex items-center gap-1.5 cursor-pointer hover:bg-gray-50 p-1.5 rounded transition-colors"
                title="Scroll down to customer verification reviews"
              >
                <div className="flex text-amber-500">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={15} fill="currentColor" />
                  ))}
                </div>
                <span className="font-extrabold text-gray-800 text-[13px]">5.0</span>
                <span className="text-gray-400">•</span>
                <span className="text-[#185fa5] underline font-bold text-[12px]">({reviews.length} total reviews)</span>
              </div>
            </div>

            {/* Product Title Segment */}
            <div>
              <h1 className="text-[26px] font-bold text-gray-900 tracking-tight leading-tight">
                CaviWipes™ Disinfecting Towelettes
              </h1>
              <p className="text-gray-500 text-[13px] mt-1 lg:max-w-2xl">
                Ready-to-use medical surface disinfectant wipes containing Metrex CaviCide solution. Low alcohol content protects clinic finishes.
              </p>
            </div>

            {/* ⭐ KEY REVIEW EXCERPT DIRECTLY UNDER TITLE segment */}
            <div className="bg-[#185fa5]/5 border-l-4 border-[#185fa5] p-3 text-gray-700 italic text-[12.5px] rounded-r shadow-xs">
              "These wipes are powerful for surface disinfectant in our clinical areas! They dispense easily. Our go-to wipes." 
              <span className="font-bold text-gray-800 block text-[11px] not-italic mt-1.5">— Mary E., Verified Safco Dental Buyer</span>
            </div>

            {/* Price section with strikethrough and savings pill */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 flex flex-col gap-2">
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="text-[12px] text-gray-400 font-bold uppercase tracking-wider">B2B Base Promo Rate:</span>
                <span className="text-[28px] font-extrabold text-[#1a6b3c] leading-none">
                  ${currentHeroUnitPrice.toFixed(2)}
                </span>
                <span className="text-gray-400 line-through text-[15px] font-medium">
                  Reg. ${activeVariant.itemNumber === "2502045" ? "12.99" : activeVariant.itemNumber === "2502024" ? "19.99" : "15.99"}
                </span>
                <span className="bg-[#1a6b3c] text-white text-[11px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider shadow-xs">
                  Save 23%
                </span>
              </div>

              {/* Tiered discounts preview */}
              <div className="text-[12px] text-gray-600 bg-white border border-gray-100 p-2 rounded flex flex-col gap-1 shadow-inner">
                <p className="font-bold text-gray-800">📦 Tiered Cash Volume Discount:</p>
                <div className="flex items-center gap-6">
                  {activeVariant.tieredPricing.map((t, idx) => (
                    <span key={idx} className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#1a6b3c]" />
                      Qty {t.minQty}+: <strong className="text-gray-900">${t.price.toFixed(2)} / can</strong>
                    </span>
                  ))}
                </div>
              </div>

              {/* Low price guarantee */}
              <div className="flex items-start gap-2 bg-[#1a6b3c]/5 border border-[#1a6b3c]/20 rounded p-2.5 mt-1">
                <Check size={16} className="text-[#1a6b3c] shrink-0 mt-0.5" />
                <p className="text-[11.5px] text-[#1a6b3c] font-semibold leading-snug">
                  <strong>CaviWipes™ - New EveryDay Low Price.</strong> Save up to $3.00 per unit! Discounted price is already applied. Contact team for volume rates on quarterly contracts.
                </p>
              </div>
            </div>

            {/* TRUST SIGNAL CHIPS IN A 2X2 GRID */}
            <div className="grid grid-cols-2 gap-3.5 my-1">
              <div className="border border-gray-200 bg-white rounded-md p-3 flex items-center gap-3 shadow-xs">
                <div className="bg-[#185fa5]/10 p-2 rounded text-[#185fa5]">
                  <Truck size={18} />
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 text-[12px] leading-tight">Free Shipping</h4>
                  <p className="text-[11px] text-gray-500">On all B2B orders over $99</p>
                </div>
              </div>

              <div className="border border-gray-200 bg-white rounded-md p-3 flex items-center gap-3 shadow-xs">
                <div className="bg-[#185fa5]/10 p-2 rounded text-[#185fa5]">
                  <Check size={18} />
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 text-[12px] leading-tight">Ships in 1-2 Days</h4>
                  <p className="text-[11px] text-gray-500">95% same-day dispatch rate</p>
                </div>
              </div>

              <div className="border border-[#1a6b3c]/20 bg-emerald-50/25 rounded-md p-3 flex items-center gap-3 shadow-xs">
                <div className="bg-[#1a6b3c]/10 p-2 rounded text-[#1a6b3c]">
                  <span className="w-2.5 h-2.5 bg-[#1a6b3c] rounded-full inline-block animate-pulse" />
                </div>
                <div>
                  <h4 className="font-bold text-[#1a6b3c] text-[12px] leading-tight">In Stock Ready</h4>
                  <p className="text-[11px] text-gray-500">Shipped from Ohio & Reno</p>
                </div>
              </div>

              <div className="border border-gray-200 bg-white rounded-md p-3 flex items-center gap-3 shadow-xs">
                <div className="bg-[#185fa5]/10 p-2 rounded text-[#185fa5]">
                  <ShieldCheck size={18} />
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 text-[12px] leading-tight">Secure Checkout</h4>
                  <p className="text-[11px] text-gray-500">256-bit bank-grade TLS encryption</p>
                </div>
              </div>
            </div>

            {/* HAZMAT air-shipping warning box */}
            <div className="bg-amber-50 border border-amber-300 rounded p-3 flex gap-3 text-amber-850">
              <AlertTriangle size={20} className="text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h5 className="font-bold text-[12px] leading-snug">HAZMAT Ground-Only Restriction</h5>
                <p className="text-[11px] text-amber-800 leading-snug">
                  This product group contains flammable chemicals (isopropanol/ethanol). Consequently, it <strong>may not be shipped via air</strong>. Delivery to AK & HI is limited to ocean container carrier freight only.
                </p>
              </div>
            </div>

            {/* ACTIVE VARIANT TOGGLER SEGMENT */}
            <div className="border-t border-gray-100 pt-3">
              <label className="text-[12px] text-gray-500 font-bold uppercase tracking-wider block mb-2">
                1. Select Size & Packing Format:
              </label>
              <div className="flex flex-col gap-2.5">
                {variants.map((v, idx) => (
                  <button
                    key={v.itemNumber}
                    onClick={() => {
                      setActiveVariantIndex(idx);
                      setActiveImageIndex(0); // reset back to canister
                    }}
                    className={`border rounded-lg p-3 text-left transition-all flex items-center justify-between ${
                      activeVariantIndex === idx 
                        ? 'border-[#1a6b3c] bg-[#1a6b3c]/5 ring-2 ring-[#1a6b3c]/15' 
                        : 'border-gray-200 hover:border-gray-400 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-4 h-4 rounded-full border border-gray-300 flex items-center justify-center ${activeVariantIndex === idx ? 'border-[#1a6b3c] bg-[#1a6b3c]' : ''}`}>
                        {activeVariantIndex === idx && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 text-[13.5px]">{v.size}</p>
                        <p className="text-[11px] text-gray-500">Mfr #: {v.mfrNumber} | Item #: {v.itemNumber}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-[#1a6b3c] text-[14px]">From ${(v.tieredPricing[v.tieredPricing.length - 1].price).toFixed(2)}</p>
                      <p className="text-[11px] text-gray-400 italic">As low as</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* TRANSACTION MODULE (QUANTITY & ADD TO) */}
            <div className="border-t border-gray-250 pt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 mt-2">
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] font-bold uppercase text-gray-400 tracking-wider">2. Quantity</span>
                {/* Quantity selector with large touch targets (min 40x40px, let's make 44x44px for awesome mobile touch accessibility) */}
                <div className="flex items-center border border-gray-300 rounded bg-white h-[44px]">
                  <button 
                    onClick={() => setHeroQty(prev => Math.max(1, prev - 1))}
                    type="button"
                    className="w-12 h-full flex items-center justify-center text-gray-600 hover:bg-gray-150 transition-colors border-r border-gray-250 font-bold cursor-pointer"
                    style={{ minHeight: '44px', minWidth: '44px' }}
                  >
                    <Minus size={16} />
                  </button>
                  <input 
                    type="number" 
                    value={heroQty}
                    onChange={(e) => setHeroQty(Math.max(1, Number(e.target.value)))}
                    className="w-14 text-center font-extrabold text-[#1a1a1a] text-[15px] border-none focus:outline-none"
                    style={{ minHeight: '44px' }}
                  />
                  <button 
                    onClick={() => setHeroQty(prev => prev + 1)}
                    type="button"
                    className="w-12 h-full flex items-center justify-center text-gray-600 hover:bg-gray-150 transition-colors border-l border-gray-250 font-bold cursor-pointer"
                    style={{ minHeight: '44px', minWidth: '44px' }}
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>

              {/* Primary Add To Cart Button */}
              <div className="flex-grow flex flex-col gap-1.5">
                <span className="text-[11px] font-bold opacity-0 hidden sm:block">spacer</span>
                <button
                  type="button"
                  onClick={() => handleAddToCart(activeVariant, heroQty)}
                  className="bg-[#1a6b3c] hover:bg-[#124d2c] text-white rounded font-bold uppercase tracking-wider text-[14px] px-8 h-[44px] flex items-center justify-center gap-2.5 cursor-pointer hover:shadow-md transform active:scale-[0.99] transition-all hover:scale-[1.01]"
                >
                  <ShoppingCart size={18} />
                  <span>Add To Cart Bundle</span>
                </button>
              </div>

              {/* Secondary Add To List Button */}
              <div className="flex flex-col gap-1.5 shrink-0">
                <span className="text-[11px] font-bold opacity-0 hidden sm:block">spacer</span>
                <button
                  type="button"
                  onClick={() => {
                    alert(`Item ${activeVariant.itemNumber} (Qty: ${heroQty}) successfully pinned to list "Standard Clinical Consumables"!`);
                  }}
                  className="border border-[#185fa5] text-[#185fa5] hover:bg-[#185fa5]/5 rounded font-bold px-4 h-[44px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <List size={16} />
                  <span>Add to List</span>
                </button>
              </div>
            </div>

            {/* Additional Info links */}
            <div className="flex items-center gap-6 text-[12px] text-gray-500 mt-1 font-semibold">
              <button onClick={() => scrollToSection(descriptionRef, "description")} className="hover:text-[#185fa5] hover:underline flex items-center gap-1">
                <FileText size={14} />
                <span>View Full Product Specifications</span>
              </button>
              <span>•</span>
              <a href="https://www.metrex.com/sites/default/files/caviwipes-sds-us.pdf" target="_blank" rel="noreferrer" className="hover:text-[#185fa5] hover:underline flex items-center gap-1">
                <Info size={14} />
                <span>Download Safety Datasheet (SDS)</span>
              </a>
            </div>

          </div>
        </div>
      </main>

      {/* --- IN-PAGE TAB NAVIGATION --- */}
      <section className="bg-white border-y border-gray-200 mt-10 sticky top-0 lg:top-[74px] z-30 shadow-xs hidden sm:block">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-center gap-10 text-[13px] font-bold text-gray-600 py-3.5">
          <button 
            type="button" 
            onClick={() => scrollToSection(productsTableRef, "products")}
            className={`cursor-pointer transition-all hover:text-[#185fa5] ${activeTab === 'products' ? 'text-[#185fa5] border-b-2 border-[#185fa5] pb-1' : 'pb-1'}`}
          >
            Product Variants
          </button>
          <button 
            type="button" 
            onClick={() => scrollToSection(descriptionRef, "description")}
            className={`cursor-pointer transition-all hover:text-[#185fa5] ${activeTab === 'description' ? 'text-[#185fa5] border-b-2 border-[#185fa5] pb-1' : 'pb-1'}`}
          >
            Material Specifications
          </button>
          <button 
            type="button" 
            onClick={() => scrollToSection(reviewsRef, "reviews")}
            className={`cursor-pointer transition-all hover:text-[#185fa5] ${activeTab === 'reviews' ? 'text-[#185fa5] border-b-2 border-[#185fa5] pb-1' : 'pb-1'}`}
          >
            Verified Testimonials ({reviews.length})
          </button>
          <button 
            type="button" 
            onClick={() => scrollToSection(crossSellRef, "cross-sells")}
            className={`cursor-pointer transition-all hover:text-[#185fa5] ${activeTab === 'cross-sells' ? 'text-[#185fa5] border-b-2 border-[#185fa5] pb-1' : 'pb-1'}`}
          >
            Consumable Cross-Sells
          </button>
        </div>
      </section>

      {/* --- SECTION 1: PRODUCT VARIANTS TABLE --- */}
      <section ref={productsTableRef} className="bg-white border-b border-gray-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="mb-6">
            <h2 className="text-[20px] font-bold text-gray-900 tracking-tight flex items-center gap-2">
              <span className="w-2.5 h-6 bg-[#185fa5] rounded-sm inline-block" />
              Product Variants & Dynamic Cash Brackets
            </h2>
            <p className="text-gray-500 text-[12.5px] mt-0.5">
              Confirm quantities and click Add to Cart per line below. Volumetric adjustments are compiled instantly in your Checkout basket.
            </p>
          </div>

          <div className="overflow-x-auto border border-gray-200 rounded-lg shadow-xs">
            <table className="w-full text-left text-[13px] border-collapse bg-white">
              <thead>
                <tr className="bg-gray-50 text-gray-500 font-bold border-b border-gray-200">
                  <th className="p-4 w-[120px]">Item #</th>
                  <th className="p-4 min-w-[200px]">Product Name & mfr part</th>
                  <th className="p-4 w-[110px]">Mfr #</th>
                  <th className="p-4 min-w-[160px]">Packing Specs</th>
                  <th className="p-4 w-[120px]">Stock Availability</th>
                  <th className="p-4 min-w-[150px]">Flexible Dynamic Price Bracket</th>
                  <th className="p-4 w-[200px]">Interactive Transaction Module</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {variants.map((v) => {
                  const qty = rowQuantities[v.itemNumber] || 1;
                  const itemUnitPrice = getTieredUnitPrice(v, qty);
                  
                  return (
                    <tr key={v.itemNumber} className="hover:bg-slate-50/50 transition-colors">
                      {/* Item # & Price drop sign */}
                      <td className="p-4">
                        <div className="flex flex-col gap-1.5">
                          <span className="font-mono text-gray-800 font-bold block bg-gray-100 px-2 py-0.5 rounded text-[11.5px] w-fit">
                            {v.itemNumber}
                          </span>
                          {v.hasPriceDrop && (
                            <span className="bg-[#1a6b3c]/10 text-[#1a6b3c] text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded tracking-wide w-fit">
                              Price Drop
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Name / title */}
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img 
                            src={IMAGE_CANISTER} 
                            alt={v.name} 
                            className="w-10 h-10 object-contain p-0.5 border border-gray-100 bg-white rounded flex-shrink-0"
                          />
                          <div>
                            <span className="font-bold text-gray-900 block hover:text-[#185fa5] cursor-pointer">
                              {v.name}
                            </span>
                            <span className="text-[11px] text-gray-500 block leading-tight mt-0.5">
                              Medical disinfectant composite
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Mfr Part */}
                      <td className="p-4 font-mono text-gray-600 font-medium text-[12px]">
                        {v.mfrNumber}
                      </td>

                      {/* Packaging specifications */}
                      <td className="p-4">
                        <div className="flex flex-col text-[12px] text-gray-700 font-medium">
                          <span>{v.size.split(',')[1]}</span>
                          <span className="text-[11px] text-gray-400 font-light mt-0.5">{v.size.split(',')[0]} Canister</span>
                        </div>
                      </td>

                      {/* Stock availability */}
                      <td className="p-4">
                        <div className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 bg-[#1a6b3c] rounded-full inline-block" />
                          <span className="text-[#1a6b3c] font-bold text-[12.5px]">{v.stockStatus}</span>
                          <span className="text-gray-400 cursor-pointer" title="Shipped from closest logistics depot (Ohio or Nevada)">
                            <Info size={13} className="inline" />
                          </span>
                        </div>
                      </td>

                      {/* Hierarchical Tiered Pricing blocks */}
                      <td className="p-4">
                        <div className="flex flex-col gap-1 bg-gray-50 p-2 rounded border border-gray-100">
                          {v.tieredPricing.map((tier, tIdx) => (
                            <div key={tIdx} className="flex justify-between items-center text-[12px] text-gray-650">
                              <span className="font-medium text-gray-500">Qty {tier.minQty == 1 ? "1 - 11" : `${tier.minQty}+`}:</span>
                              <span className="font-bold text-gray-800">${tier.price.toFixed(2)}</span>
                            </div>
                          ))}
                        </div>
                        <p className="text-[11px] text-gray-400 italic mt-1 leading-none text-right">
                          Active Price: <strong className="text-[#1a6b3c] font-bold">${itemUnitPrice.toFixed(2)}</strong>
                        </p>
                      </td>

                      {/* Per-row checkout block */}
                      <td className="p-4">
                        <div className="flex flex-col gap-1.5">
                          <div className="flex items-center border border-gray-300 rounded bg-white w-fit h-[36px]">
                            <button 
                              onClick={() => {
                                setRowQuantities(prev => ({
                                  ...prev,
                                  [v.itemNumber]: Math.max(1, (prev[v.itemNumber] || 1) - 1)
                                }));
                              }}
                              className="w-10 h-full flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors"
                              style={{ minHeight: '36px', minWidth: '36px' }}
                            >
                              <Minus size={14} />
                            </button>
                            <input 
                              type="number" 
                              value={qty}
                              onChange={(e) => {
                                const val = Math.max(1, Number(e.target.value));
                                setRowQuantities(prev => ({
                                  ...prev,
                                  [v.itemNumber]: val
                                }));
                              }}
                              className="w-10 text-center font-bold text-gray-800 text-[12.5px] border-none focus:outline-none"
                            />
                            <button 
                              onClick={() => {
                                setRowQuantities(prev => ({
                                  ...prev,
                                  [v.itemNumber]: (prev[v.itemNumber] || 1) + 1
                                }));
                              }}
                              className="w-10 h-full flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors"
                              style={{ minHeight: '36px', minWidth: '36px' }}
                            >
                              <Plus size={14} />
                            </button>
                          </div>

                          <button 
                            onClick={() => handleAddToCart(v, qty)}
                            className="bg-[#1a6b3c] hover:bg-[#124d2c] text-white font-bold py-1.5 px-3.5 rounded text-[11.5px] uppercase tracking-wide transition-all shadow-xs flex items-center justify-center gap-1.5"
                          >
                            <ShoppingCart size={13} />
                            <span>Add Row</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* --- SECTION 2: SPECIFICATION DESCRIPTION --- */}
      <section ref={descriptionRef} className="bg-gray-50 border-b border-gray-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Overview text */}
            <div className="lg:col-span-8 flex flex-col gap-5">
              <div>
                <h2 className="text-[20px] font-bold text-gray-900 tracking-tight flex items-center gap-2">
                  <span className="w-2.5 h-6 bg-[#185fa5] rounded-sm inline-block" />
                  Clinical Material Specification Details
                </h2>
                <h3 className="text-gray-500 text-[14px] mt-0.5">
                  Professional hospital grade multi-surface disinfection wipes
                </h3>
              </div>

              <div className="text-gray-700 space-y-4 max-w-3xl">
                <p>
                  <strong>CaviWipes™ Disinfecting Towelettes</strong> are non-woven, durable wipes pre-saturated with the world-trusted clinical disinfectant <strong>CaviCide™</strong>. It is designed to wipe down medical, surgical and dental operatory rooms, laboratory spaces, and clean-room tables with extreme surgical efficiency.
                </p>
                <p>
                  The unique low-alcohol composite formulation contains isopropanol (17.2%) and diisobutylphenoxyethoxyethyl dimethyl benzyl ammonium chloride (0.28%). Crucially, it balances powerful infection control kill claims with physical finish protection. It will not crack standard medical-grade vinyls, synthetic leathers, or hard plastics like other high-solvent solutions.
                </p>
              </div>

              {/* Bullet properties list */}
              <div className="bg-white border border-gray-200 rounded-md p-4 shadow-xs mt-2">
                <h4 className="font-bold text-gray-800 text-[14px] mb-3">⭐ Clinically Tested Performance Highlights</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3">
                  <div className="flex items-start gap-2 text-[12.5px] text-gray-700">
                    <Check className="text-[#1a6b3c] mt-0.5 shrink-0" size={15} />
                    <span><strong>1:10 Dilution Efficacy:</strong> Pre-mixed with exact concentrations. Avoids errors from automated water dilutors.</span>
                  </div>
                  <div className="flex items-start gap-2 text-[12.5px] text-gray-700">
                    <Check className="text-[#1a6b3c] mt-0.5 shrink-0" size={15} />
                    <span><strong>3-Minute Kill Claims:</strong> Destroys Mycobacterium tuberculosis (TB), MRSA, and VRE safely on hard non-porous surfaces.</span>
                  </div>
                  <div className="flex items-start gap-2 text-[12.5px] text-gray-700">
                    <Check className="text-[#1a6b3c] mt-0.5 shrink-0" size={15} />
                    <span><strong>2-Minute Virucidal Claims:</strong> Eradicates HBV, HCV, Influenza, and Human Coronavirus strains.</span>
                  </div>
                  <div className="flex items-start gap-2 text-[12.5px] text-gray-700">
                    <Check className="text-[#1a6b3c] mt-0.5 shrink-0" size={15} />
                    <span><strong>Deep Textured Non-Woven:</strong> Dense composite fabric prevents tearing even on rough sterile joints or instrument racks.</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Micro Specs sidebar table */}
            <div className="lg:col-span-4 bg-white border border-gray-200 rounded-lg p-5 shadow-xs">
              <h4 className="font-extrabold text-[13.5px] text-gray-900 border-b border-gray-200 pb-2 mb-3.5 uppercase tracking-wider">
                FDA / EPA Reference
              </h4>
              <div className="space-y-3 text-[12.5px] text-gray-600">
                <div className="flex justify-between border-b border-gray-100 pb-1.5">
                  <span className="font-semibold text-gray-500">EPA Registration No.</span>
                  <span className="font-mono text-gray-800 text-[11.5px] font-bold">46781-8</span>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-1.5">
                  <span className="font-semibold text-gray-500">Manufacturer</span>
                  <span className="text-gray-800 font-bold">Metrex Research (USA)</span>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-1.5">
                  <span className="font-semibold text-gray-500">OSHA Pathogen Compliant</span>
                  <span className="text-emerald-700 font-bold flex items-center gap-1">
                    <Check size={14} /> Yes
                  </span>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-1.5">
                  <span className="font-semibold text-gray-500">Alcohol Active Range</span>
                  <span className="text-gray-800 font-bold">17.2% Isopropanol</span>
                </div>
                <div className="flex justify-between pb-1">
                  <span className="font-semibold text-gray-500">Contact Time Required</span>
                  <span className="text-amber-700 font-bold">3 mins (Full TB log-3)</span>
                </div>

                <div className="bg-blue-50 text-blue-800 p-2.5 rounded-md text-[11px] leading-snug border border-blue-150 mt-4 font-medium">
                  <strong>Notice to Dental Hygenists:</strong> Wipes should remain securely closed when not in active dispensing. Always verify that lids have locked firmly to protect alcohol evaporation and maintain registration potency.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- SECTION 3: VERIFIED REVIEWS SECTION (MUST BE PLACED ABOVE CROSS SELLS) --- */}
      <section ref={reviewsRef} className="bg-white border-b border-gray-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          
          {/* Section Heading */}
          <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="text-[20px] font-bold text-gray-900 tracking-tight flex items-center gap-2">
                <span className="w-2.5 h-6 bg-[#185fa5] rounded-sm inline-block" />
                DSO & Dental Office Testimonials
              </h2>
              <p className="text-gray-500 text-[12.5px] mt-0.5">
                Authentic feedback gathered from licensed dental practitioner clinics across the United States.
              </p>
            </div>

            {/* CTA Trigger write review */}
            <button 
              type="button"
              onClick={() => setShowWriteReview(prev => !prev)}
              className="bg-[#185fa5] hover:bg-[#124d8a] text-white font-bold p-2 px-5 rounded text-[12.5px] transition-colors flex items-center gap-2 cursor-pointer shadow-xs"
            >
              <MessageSquare size={15} />
              <span>{showWriteReview ? "Cancel Review" : "Write a Verified Review"}</span>
            </button>
          </div>

          {/* DYNAMIC RATINGS PROGRESS BARS AND TOTAL OVERVIEW GRID */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 border border-gray-200 rounded-xl p-6 bg-slate-50/50 mb-8 items-center shadow-xs">
            {/* Average Big Numbers on Left */}
            <div className="md:col-span-4 flex flex-col items-center justify-center text-center md:border-r border-gray-200 py-4 pr-4">
              <span className="text-[64px] font-extrabold text-gray-900 leading-none">
                {reviewScores.average}
              </span>
              <div className="flex text-amber-500 my-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={20} fill="currentColor" />
                ))}
              </div>
              <p className="text-[13px] text-gray-500 font-semibold mt-1">Based on {reviewScores.total} Verified Reviews</p>
              <p className="text-[11px] text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded font-extrabold mt-2 uppercase tracking-wide">
                ✔ 100% Verified Clinicians
              </p>
            </div>

            {/* Progress Bar Distribution Center */}
            <div className="md:col-span-8 flex flex-col gap-2.5 max-w-xl mx-auto w-full py-2">
              <h4 className="text-[12px] font-bold text-gray-500 uppercase tracking-widest mb-1">Clinic Clean Rating Distribution:</h4>
              {[
                { label: "5 Stars", count: reviewScores.count5, pct: reviewScores.pct5 },
                { label: "4 Stars", count: reviewScores.count4, pct: reviewScores.pct4 },
                { label: "3 Stars", count: reviewScores.count3, pct: reviewScores.pct3 },
                { label: "2 Stars", count: reviewScores.count2, pct: reviewScores.pct2 },
                { label: "1 Star", count: reviewScores.count1, pct: reviewScores.pct1 },
              ].map((row, idx) => (
                <div key={idx} className="flex items-center gap-3.5 text-[12.5px]">
                  <span className="w-14 font-semibold text-gray-600 block text-right leading-none shrink-0">{row.label}</span>
                  <div className="flex-grow bg-gray-200 h-2 rounded overflow-hidden">
                    <div 
                      className="bg-[#1a6b3c] h-full" 
                      style={{ width: `${row.pct}%` }} 
                    />
                  </div>
                  <span className="w-10 text-gray-500 font-bold shrink-0">{row.count}</span>
                </div>
              ))}
            </div>
          </div>

          {/* DYNAMIC REVIEW FORM SLIDE INDEPENDENTLY */}
          <AnimatePresence>
            {showWriteReview && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden bg-[#f4f7f5] border border-[#1a6b3c]/20 rounded-lg p-5 mb-8"
              >
                <form onSubmit={handleReviewSubmit} className="space-y-4 max-w-2xl">
                  <h4 className="font-extrabold text-[15px] text-[#1a6b3c] flex items-center gap-2 border-b border-[#1a6b3c]/10 pb-2">
                    <Check size={16} /> Write Your Sterile Standard Review
                  </h4>
                  
                  {newReviewError && (
                    <p className="bg-rose-50 text-rose-800 text-[12px] p-2 rounded border border-rose-200 font-medium">{newReviewError}</p>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[12.5px] font-bold text-gray-600 mb-1">Your Full Name / Clinic Practice:</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Greenwood Pediatric Dental" 
                        value={newReviewName}
                        onChange={(e) => setNewReviewName(e.target.value)}
                        className="w-full bg-white border border-gray-350 p-2 rounded text-[13px] text-gray-800 focus:outline-none focus:ring-1 focus:ring-[#1a6b3c]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12.5px] font-bold text-gray-600 mb-1">Assign Star Score:</label>
                      <select 
                        value={newReviewRating}
                        onChange={(e) => setNewReviewRating(Number(e.target.value))}
                        className="w-full bg-white border border-gray-355 p-2 rounded text-[13px] text-gray-800 font-semibold focus:outline-none focus:ring-1 focus:ring-[#1a6b3c]"
                      >
                        <option value={5}>⭐⭐⭐⭐⭐ (5 Stars Excellent)</option>
                        <option value={4}>⭐⭐⭐⭐ (4 Stars Moderate)</option>
                        <option value={3}>⭐⭐⭐ (3 Stars Medial)</option>
                        <option value={2}>⭐⭐ (2 Stars Margined)</option>
                        <option value={1}>⭐ (1 Star Unacceptable)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-bold text-gray-600 mb-1">Review Summary Header:</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Best infection control product we've ordered to date"
                      value={newReviewTitle}
                      onChange={(e) => setNewReviewTitle(e.target.value)}
                      className="w-full bg-white border border-gray-350 p-2 rounded text-[13px] text-gray-800 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-bold text-gray-600 mb-1">Review Content Description:</label>
                    <textarea 
                      rows={4}
                      placeholder="Write your diagnostic clinical feedback detailing moisture retainability, container lids, or vinyl disinfection safely."
                      value={newReviewBody}
                      onChange={(e) => setNewReviewBody(e.target.value)}
                      className="w-full bg-white border border-gray-350 p-2 rounded text-[13px] text-gray-800 focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center gap-3">
                    <button 
                      type="submit" 
                      className="bg-[#1a6b3c] hover:bg-[#124d2c] text-white font-bold py-2 px-6 rounded text-[12.5px] uppercase tracking-wider transition-colors"
                    >
                      Publish Review
                    </button>
                    <span className="text-[11.5px] text-gray-500 font-medium">Auto-calculates rating bar percentages immediately!</span>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

          {/* REVIEWS SEARCH AND FILTER UTILITIES */}
          <div className="border border-gray-200 bg-gray-50 p-4 rounded-lg flex flex-col md:flex-row items-center justify-between gap-4 mb-6">
            <div className="w-full md:max-w-xs relative">
              <input 
                type="text" 
                placeholder="Search clinician reviews..." 
                value={reviewSearchQuery}
                onChange={(e) => setReviewSearchQuery(e.target.value)}
                className="w-full pl-3 pr-8 py-1.5 border border-gray-300 rounded bg-white text-[12.5px] focus:outline-none"
              />
              {reviewSearchQuery && (
                <button onClick={() => setReviewSearchQuery("")} className="absolute right-2.5 top-2.5 text-gray-400">
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
              {/* Star filter dropdown */}
              <div className="flex items-center gap-1.5 text-[12.5px] text-gray-600 font-semibold">
                <span>Filter Rating:</span>
                <select 
                  value={reviewRatingFilter}
                  onChange={(e) => setReviewRatingFilter(e.target.value)}
                  className="bg-white border border-gray-300 rounded p-1 text-[12px] font-bold"
                >
                  <option value="all">All Stars</option>
                  <option value="5">5 Stars only</option>
                  <option value="4">4 Stars only</option>
                </select>
              </div>

              {/* Media checker */}
              <div className="flex items-center gap-1.5 text-[12.5px] text-gray-600 font-semibold">
                <input 
                  type="checkbox" 
                  id="mediaFilter" 
                  checked={reviewMediaFilter}
                  onChange={(e) => setReviewMediaFilter(e.target.checked)}
                  className="rounded border-gray-300 text-[#185fa5] focus:ring-0"
                />
                <label htmlFor="mediaFilter" className="cursor-pointer">Contains keyword (Canister/Office)</label>
              </div>

              {/* Quick stats feedback */}
              <span className="text-[11.5px] text-gray-400 font-bold uppercase ml-auto md:ml-0">
                Found {filteredReviews.length} Matches
              </span>
            </div>
          </div>

          {/* DYNAMIC REVIEWS RENDERING CARDS GRID */}
          <div className="space-y-4">
            {filteredReviews.length === 0 ? (
              <div className="text-center py-10 bg-gray-50 border border-dashed border-gray-200 rounded text-gray-500">
                No matching dental ratings found. Try modifying your search parameters.
              </div>
            ) : (
              filteredReviews.map((rev) => (
                <div key={rev.id} className="border border-gray-200 rounded-lg p-5 hover:shadow-xs transition-shadow bg-white flex flex-col sm:flex-row justify-between gap-4">
                  {/* Left segment rating content */}
                  <div className="space-y-2 flex-grow">
                    <div className="flex items-center gap-2">
                      <div className="flex text-amber-500">
                        {[...Array(rev.rating)].map((_, i) => (
                          <Star key={i} size={14} fill="currentColor" />
                        ))}
                      </div>
                      <h4 className="font-bold text-gray-950 text-[14px]">"{rev.title}"</h4>
                    </div>

                    <p className="text-gray-850 text-[13px] leading-relaxed max-w-4xl">{rev.body}</p>

                    <div className="flex items-center gap-4 text-[12px] text-gray-500 font-semibold pt-1">
                      <span>By {rev.reviewer}</span>
                      <span className="text-gray-300">|</span>
                      <span>Published {rev.date}</span>
                      {rev.isVerified && (
                        <>
                          <span className="text-gray-300">|</span>
                          <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded text-[11px] uppercase tracking-wider flex items-center gap-0.5">
                            ✔ Verified Practice
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Right feedback helpers */}
                  <div className="flex flex-row sm:flex-col justify-between items-end shrink-0 sm:border-l sm:border-gray-100 sm:pl-5 text-right gap-2">
                    <span className="text-[11px] text-gray-400 font-bold leading-none uppercase">Was this helpful?</span>
                    <div className="flex items-center gap-1.5">
                      <button 
                        onClick={() => handleReviewFeedback(rev.id, 'up')}
                        disabled={rev.userVoted !== undefined}
                        className={`p-1.5 rounded border border-gray-200 flex items-center gap-1.5 text-[11.5px] font-bold transition-all ${
                          rev.userVoted === 'yes' 
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-300' 
                            : 'hover:bg-gray-100 text-gray-600'
                        }`}
                      >
                        <ThumbsUp size={13} />
                        <span>({rev.helpfulCount})</span>
                      </button>
                    </div>
                    {rev.userVoted && (
                      <span className="text-[10px] text-[#1a6b3c] font-bold block mt-0.5 leading-none">Thank you for voting!</span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

        </div>
      </section>

      {/* --- SECTION 4: BEST VALUE CROSS SELLS (GRID OF 4 CARDS) --- */}
      <section ref={crossSellRef} className="bg-gray-50 border-b border-gray-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="mb-8 flex justify-between items-end">
            <div>
              <h2 className="text-[20px] font-bold text-gray-900 tracking-tight flex items-center gap-2">
                <span className="w-2.5 h-6 bg-[#185fa5] rounded-sm inline-block" />
                Best Value Clinic Consumables (Complete Your Order)
              </h2>
              <p className="text-gray-500 text-[12.5px] mt-0.5">
                Bulk partner discounts automatically applied on complementary sterilization dental items.
              </p>
            </div>
          </div>

          {/* 4 Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {BEST_VALUE_CROSS_SELLS.map((prod) => (
              <div key={prod.id} className="bg-white border border-gray-200 rounded-lg p-4 flex flex-col justify-between hover:shadow-md transition-shadow">
                <div>
                  {/* Photo container */}
                  <div className="bg-slate-50 border border-gray-100 rounded aspect-square flex items-center justify-center p-3 mb-3 shrink-0">
                    <img 
                      src={prod.image} 
                      alt={prod.title} 
                      className="max-h-full max-w-full object-contain filter hover:scale-105 transition-transform" 
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <span className="text-[11px] text-gray-400 font-extrabold uppercase tracking-wide">{prod.brand}</span>
                  <h4 className="font-bold text-gray-900 text-[13px] leading-tight hover:text-[#185fa5] cursor-pointer mt-0.5">
                    {prod.title}
                  </h4>
                  <p className="text-[11.5px] text-gray-500 mt-1">Classification: {prod.category}</p>
                </div>

                <div className="pt-4 border-t border-gray-100 mt-4 flex items-end justify-between">
                  <div>
                    <span className="text-[11px] text-gray-400 block italic leading-none">As low as</span>
                    <span className="text-[16px] font-extrabold text-[#1a6b3c] block mt-0.5">${prod.minPrice.toFixed(2)}</span>
                  </div>
                  <button 
                    onClick={() => {
                      alert(`Initiated quick checkout overlay for ${prod.title}!`);
                    }}
                    className="bg-[#185fa5] hover:bg-[#124d8a] text-white text-[11.5px] font-bold py-1.5 px-3.5 rounded flex items-center gap-1 transition-colors"
                  >
                    <span>Shop Now</span>
                    <ArrowRight size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --- SECTION 5: TRENDING PRODUCTS (EXTRA POLISH FROM PDF) --- */}
      <section className="bg-white border-b border-gray-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="mb-8 font-semibold">
            <h2 className="text-[20px] font-bold text-gray-900 tracking-tight flex items-center gap-2">
              <span className="w-2.5 h-6 bg-[#185fa5] rounded-sm inline-block" />
              Trending Endodontics Instruments
            </h2>
            <p className="text-gray-500 text-[12.5px] font-normal mt-0.5">
              Top requested clinician-approved rotary instruments and hand flexible tools this season.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TRENDING_PRODUCTS.map((prod) => (
              <div key={prod.id} className="bg-white border border-gray-200 rounded-lg p-4 flex flex-col justify-between hover:shadow-md transition-shadow">
                <div>
                  <div className="bg-slate-50 border border-gray-100 rounded aspect-square flex items-center justify-center p-3 mb-3">
                    <img 
                      src={prod.image} 
                      alt={prod.title} 
                      className="max-h-full max-w-full object-contain filter hover:scale-105 transition-transform"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <span className="text-[11px] text-gray-400 font-extrabold uppercase tracking-wide">{prod.brand}</span>
                  <h4 className="font-bold text-gray-900 text-[13px] leading-tight hover:text-[#185fa5] cursor-pointer mt-0.5">
                    {prod.title}
                  </h4>
                  <p className="text-[11.5px] text-gray-500 mt-1">Classification: {prod.category}</p>
                </div>

                <div className="pt-4 border-t border-gray-100 mt-4 flex items-end justify-between">
                  <div>
                    <span className="text-[11px] text-gray-400 block italic leading-none">As low as</span>
                    <span className="text-[16px] font-extrabold text-[#1a6b3c] block mt-0.5">${prod.minPrice.toFixed(2)}</span>
                  </div>
                  <button 
                    onClick={() => {
                      alert(`Shop page launched for B2B instrument item ${prod.title}!`);
                    }}
                    className="bg-[#185fa5] hover:bg-[#124d8a] text-white text-[11.5px] font-bold py-1.5 px-3.5 rounded flex items-center gap-1 transition-colors"
                  >
                    <span>Shop Now</span>
                    <ArrowRight size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --- NEWSLETTER SAVINGS SECTION --- */}
      <section className="bg-slate-100 border-b border-gray-200 py-10">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-4">
          <h2 className="text-[18px] font-bold text-gray-950">✉ Sign Up For Exclusive Clinic Savings Alerts</h2>
          <p className="text-gray-500 text-[12.5px] max-w-lg mx-auto">
            Receive dynamic cash rebate coupons, flash clearances, or Metrex research literature on clinical sterile updates directly in your mailbox!
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2 max-w-md mx-auto pt-2">
            <input 
              type="email" 
              placeholder="Enter your practitioner or DSO work email..." 
              className="w-full bg-white border border-gray-300 p-2.5 rounded text-[13px] focus:outline-none"
            />
            <button 
              onClick={() => alert("Subscription recorded! Office coupon code SAFCOB2B has been sent successfully.")}
              className="w-full sm:w-auto bg-[#185fa5] hover:bg-[#124d8a] text-white font-bold p-2.5 px-6 rounded text-[13px] uppercase tracking-wide shrink-0 transition-colors cursor-pointer"
            >
              Subscribe
            </button>
          </div>
          <p className="text-[11px] text-gray-400 font-semibold italic">Safco respect policy: 100% HIPAA compliant. Unsubscribe securely with one trigger link.</p>
        </div>
      </section>

      {/* --- FOOTER --- */}
      <footer className="bg-white border-t border-gray-200 py-12 py-16 text-[13px] text-gray-600 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Col 1 Contact */}
          <div className="space-y-3">
            <span className="text-[#185fa5] font-extrabold text-[22px] tracking-tight flex items-center">
              safco
              <span className="text-[#1a6b3c] font-light ml-0.5">dental supply</span>
            </span>
            <p className="text-[11.5px] text-gray-500">
              More Products. More Savings. Delivered Direct on sterile schedule.
            </p>
            <div className="space-y-1.5 text-[12px] font-semibold text-gray-800">
              <p className="flex items-center gap-1">📞 Main Desk: (800) 621-2178</p>
              <p className="flex items-center gap-1">📠 Fax Ref: (847) 495-7494</p>
              <p className="flex items-center gap-1">✉ Email: support@safcodental.com</p>
            </div>
          </div>

          {/* Col 2 Info */}
          <div>
            <h4 className="font-bold text-gray-950 text-[12.5px] uppercase tracking-wider mb-4 border-b border-gray-100 pb-1">
              About Us / B2B
            </h4>
            <ul className="space-y-2 text-[12.5px]">
              <li><a href="#" className="hover:text-[#185fa5] transition-colors hover:underline">About Safco Dental History</a></li>
              <li><a href="#" className="hover:text-[#185fa5] transition-colors hover:underline">Careers at Corporate</a></li>
              <li><a href="#" className="hover:text-[#185fa5] transition-colors hover:underline">Direct Partner Brands</a></li>
              <li><a href="#" className="hover:text-[#185fa5] transition-colors hover:underline font-bold text-[#185fa5]">HIPAA & sterile Compliance certs</a></li>
              <li><a href="#" className="hover:text-[#185fa5] transition-colors hover:underline">Women in Dentistry Advocacy</a></li>
            </ul>
          </div>

          {/* Col 3 Accounts */}
          <div>
            <h4 className="font-bold text-gray-950 text-[12.5px] uppercase tracking-wider mb-4 border-b border-gray-100 pb-1">
              My Practice Portal
            </h4>
            <ul className="space-y-2 text-[12.5px]">
              <li><a href="#" className="hover:text-[#185fa5] transition-colors hover:underline">Quick Re-order Lists</a></li>
              <li><a href="#" className="hover:text-[#185fa5] transition-colors hover:underline">Special Pricing Agreements</a></li>
              <li><a href="#" className="hover:text-[#185fa5] transition-colors hover:underline">Invoice & Statements Desk</a></li>
              <li><a href="#" className="hover:text-[#185fa5] transition-colors hover:underline">Logistics & Route Map Tracking</a></li>
              <li><a href="#" className="hover:text-[#185fa5] transition-colors hover:underline text-rose-700 font-bold">Request Return (RMA)</a></li>
            </ul>
          </div>

          {/* Col 4 Customer Support */}
          <div>
            <h4 className="font-bold text-gray-950 text-[12.5px] uppercase tracking-wider mb-4 border-b border-gray-100 pb-1">
              Resources & Legal
            </h4>
            <ul className="space-y-2 text-[12.5px]">
              <li><a href="#" className="hover:text-[#185fa5] transition-colors hover:underline font-bold text-emerald-700">June Special Sales Flyer (PDF)</a></li>
              <li><a href="#" className="hover:text-[#185fa5] transition-colors hover:underline">DSO Corporate Contracts</a></li>
              <li><a href="#" className="hover:text-[#185fa5] transition-colors hover:underline font-bold">Download Metrex MSDS / SDS PDFs</a></li>
              <li><a href="#" className="hover:text-[#185fa5] transition-colors hover:underline">Privacy Policy & HIPAA disclosures</a></li>
            </ul>
          </div>

        </div>

        {/* Corporate terms */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-6 border-t border-gray-200 flex flex-col md:flex-row items-center justify-between gap-4 text-[12px] text-gray-400">
          <p>© 2026 Safco Dental Supply LLC. All Rights Reserved. All Metrex and CaviWipes designator trademarks are owned by Metrex Research group.</p>
          <div className="flex gap-4 font-bold text-gray-500">
            <span>Visa</span>
            <span>Mastercard</span>
            <span>American Express</span>
            <span>OSHA Certified Facility</span>
          </div>
        </div>
      </footer>

      {/* --- CART DRAWER OVERLAY --- */}
      <AnimatePresence>
        {cartOpen && (
          <div className="fixed inset-0 z-50 overflow-hidden font-sans">
            <div className="absolute inset-0 overflow-hidden">
              {/* Overlay Backdrop */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.5 }}
                exit={{ opacity: 0 }}
                onClick={() => setCartOpen(false)}
                className="absolute inset-0 bg-gray-900 transition-opacity cursor-pointer"
              />

              {/* Drawer Box */}
              <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
                <motion.div 
                  initial={{ x: "100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "100%" }}
                  transition={{ type: "spring", damping: 25, stiffness: 220 }}
                  className="pointer-events-auto w-screen max-w-md bg-white flex flex-col shadow-2xl h-full"
                >
                  {/* Header */}
                  <div className="bg-[#185fa5] text-white p-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <ShoppingCart size={18} />
                      <h3 className="font-extrabold text-[15px] uppercase tracking-wider">Your Practice Basket</h3>
                    </div>
                    <button 
                      onClick={() => setCartOpen(false)}
                      className="text-blue-100 hover:text-white transition-colors cursor-pointer"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  {/* Body Content */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {cartItems.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-center space-y-3.5 text-gray-400 py-12">
                        <ShoppingCart size={48} className="text-gray-300" />
                        <div>
                          <p className="font-bold text-gray-600 text-[15px]">Cart is currently empty</p>
                          <p className="text-[12px] text-gray-500 max-w-xs mx-auto mt-1">Select dental specifications above or try variant sizes to configure your DSO supply order.</p>
                        </div>
                        <button 
                          onClick={() => setCartOpen(false)}
                          className="bg-[#185fa5] text-white font-bold py-2 px-6 rounded text-[12.5px] uppercase"
                        >
                          Return to PDP
                        </button>
                      </div>
                    ) : (
                      <>
                        {/* Free Shipping Alert banner */}
                        <div className="border border-emerald-250 bg-emerald-50 rounded-lg p-3 text-emerald-850 flex items-start gap-2">
                          <Check className="text-emerald-700 shrink-0 mt-0.5" size={16} />
                          <div>
                            {getSubtotal() >= 99 ? (
                              <p className="text-[12px] font-bold">🎉 Congrats! Free Ground Shipping Activated!</p>
                            ) : (
                              <p className="text-[12px] font-bold">
                                You are only <strong className="text-emerald-900">${(99 - getSubtotal()).toFixed(2)}</strong> away from activating <strong>FREE GROUND SHIPPING!</strong>
                              </p>
                            )}
                            <p className="text-[11px] text-emerald-700">DSO minimum shipping thresholds strictly applied.</p>
                          </div>
                        </div>

                        {/* Order item rows list */}
                        <div className="space-y-3 divide-y divide-gray-150">
                          {cartItems.map((item, idx) => (
                            <div key={idx} className={`${idx > 0 ? 'pt-3' : ''} flex gap-3 text-[13px]`}>
                              <img 
                                src={IMAGE_CANISTER} 
                                alt={item.variant.name} 
                                className="w-12 h-12 object-contain bg-gray-50 p-1 border border-gray-200 rounded shrink-0"
                              />

                              <div className="flex-grow space-y-1">
                                <h4 className="font-bold text-gray-900 leading-tight">{item.variant.name}</h4>
                                <p className="text-[11px] text-gray-400">SKU: {item.variant.itemNumber} | Size: {item.variant.size.split(',')[0]}</p>
                                
                                <div className="flex items-center justify-between pt-1.5">
                                  {/* Qty edit inside drawer */}
                                  <div className="flex items-center border border-gray-300 rounded bg-white">
                                    <button 
                                      onClick={() => updateCartItemQty(item.variant.itemNumber, item.qty - 1)}
                                      className="w-7 h-7 flex items-center justify-center text-gray-600 hover:bg-gray-100"
                                    >
                                      <Minus size={12} />
                                    </button>
                                    <span className="w-8 text-center text-gray-800 font-extrabold text-[12px]">{item.qty}</span>
                                    <button 
                                      onClick={() => updateCartItemQty(item.variant.itemNumber, item.qty + 1)}
                                      className="w-7 h-7 flex items-center justify-center text-gray-600 hover:bg-gray-100"
                                    >
                                      <Plus size={12} />
                                    </button>
                                  </div>

                                  {/* Pricing details */}
                                  <div className="text-right">
                                    <span className="text-[#1a6b3c] font-bold block">${(item.unitPrice * item.qty).toFixed(2)}</span>
                                    {item.qty >= 12 && (
                                      <span className="text-[10px] bg-[#1a6b3c]/10 text-[#1a6b3c] font-bold px-1.5 rounded">Bulk Rate Applied!</span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </div>

                  {/* Summary checkout panel at the bottom */}
                  {cartItems.length > 0 && (
                    <div className="bg-gray-50 border-t border-gray-200 p-4 space-y-3.5">
                      <div className="space-y-1 text-[13px]">
                        <div className="flex justify-between text-gray-500">
                          <span>Subtotal ({getTotalUnitsCount()} cans)</span>
                          <span className="font-bold text-gray-900">${getSubtotal().toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-gray-500">
                          <span>Ground Shipping Estimate</span>
                          <span className="font-bold text-gray-900">
                            {getSubtotal() >= 99 ? "FREE" : "$12.50"}
                          </span>
                        </div>
                        <div className="flex justify-between text-gray-500">
                          <span>Taxes (Estimated)</span>
                          <span className="font-bold text-gray-900">Calculated on next page</span>
                        </div>
                        <div className="flex justify-between border-t border-gray-200 pt-2 text-[15px] font-extrabold text-gray-900">
                          <span>Est. Total</span>
                          <span className="text-[#1a6b3c]">
                            ${(getSubtotal() + (getSubtotal() >= 99 ? 0 : 12.50)).toFixed(2)}
                          </span>
                        </div>
                      </div>

                      <button 
                        onClick={() => {
                          alert(`Success! Opening Safco B2B secure transaction portal. Total checkout: $${(getSubtotal() + (getSubtotal() >= 99 ? 0 : 12.5)).toFixed(2)}`);
                        }}
                        className="w-full bg-[#1a6b3c] hover:bg-[#124d2c] text-white font-bold py-3 uppercase tracking-wider text-[13px] rounded flex items-center justify-center gap-2 shadow-xs cursor-pointer select-none"
                      >
                        <ShieldCheck size={18} />
                        <span>Proceed B2B Checkout</span>
                      </button>

                      <p className="text-[11px] text-gray-400 text-center">
                        Tax certificates, corporate DSO discounts, & purchase orders reviewed instantly during login validation.
                      </p>
                    </div>
                  )}

                </motion.div>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
