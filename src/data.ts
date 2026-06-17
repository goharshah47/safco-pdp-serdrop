import { ProductVariant, ProductReview, CrossSellProduct } from './types';

export const CAVIWIPES_VARIANTS: ProductVariant[] = [
  {
    itemNumber: "2502011",
    name: "CaviWipes regular 13-1100",
    mfrNumber: "13-1100",
    size: "Regular, 6\" x 6.75\", 160/can",
    description: "Regular size towelette, ideal for general operatory surface wiping. Sturdy, multi-layered construction keeps surfaces wet for full contact time.",
    stockStatus: "In stock",
    hasPriceDrop: true,
    tieredPricing: [
      { minQty: 1, price: 12.99 },
      { minQty: 12, price: 12.39 }
    ]
  },
  {
    itemNumber: "2502024",
    name: "CaviWipes XL 13-1150",
    mfrNumber: "13-1150",
    size: "X-large, 9\" x 12\", 65/can",
    description: "Extra large size is perfect for larger hospital-grade equipment, chairs, and benches. Thinner canister counts with massive, heavy duty sheets.",
    stockStatus: "In stock",
    hasPriceDrop: true,
    tieredPricing: [
      { minQty: 1, price: 15.29 },
      { minQty: 12, price: 14.99 }
    ]
  },
  {
    itemNumber: "2502045",
    name: "CaviWipes FlatPack 13-1224",
    mfrNumber: "13-1224",
    size: "FlatPack, 7\" x 9\", 45/pkg",
    description: "Compact FlatPack packaging maximizes cabinet room and organizes workspaces. Fits nicely in drawers or portable doctor bags.",
    stockStatus: "In stock",
    hasPriceDrop: true,
    tieredPricing: [
      { minQty: 1, price: 9.99 },
      { minQty: 20, price: 9.79 }
    ]
  }
];

export const CAVIWIPES_REVIEWS: ProductReview[] = [
  {
    id: "rev-1",
    reviewer: "Domenicsoffice",
    isVerified: true,
    date: "12/01/2023",
    rating: 5,
    title: "quality and value are expected",
    body: "Quality and value are expected at Safco! Thanks for continual cohesive service and timely delivery. The wipes are essential for our practice.",
    helpfulCount: 14
  },
  {
    id: "rev-2",
    reviewer: "Brian P.",
    isVerified: true,
    date: "10/02/2023",
    rating: 5,
    title: "Work great!",
    body: "These work great! No complaints. They hold moisture well and don't dry out in the canister as long as the lid is closed correctly.",
    helpfulCount: 9
  },
  {
    id: "rev-3",
    reviewer: "Thomas M.",
    isVerified: true,
    date: "05/21/2023",
    rating: 5,
    title: "I received the products on",
    body: "I received the products on time and no hassle. Always satisfied with the quick processing and good packaging.",
    helpfulCount: 5
  },
  {
    id: "rev-4",
    reviewer: "Nasrin G.",
    isVerified: true,
    date: "04/17/2023",
    rating: 5,
    title: "Easy to use, sells good",
    body: "Easy to use, sells good too. Very convenient wipes. Highly recommended for busy clinics.",
    helpfulCount: 4
  },
  {
    id: "rev-5",
    reviewer: "James T.",
    isVerified: true,
    date: "04/17/2023",
    rating: 5,
    title: "Love the brand and the",
    body: "Love the brand and the price. Excellent sterilization standards. Metrex always delivers confidence.",
    helpfulCount: 11
  },
  {
    id: "rev-6",
    reviewer: "Christy",
    isVerified: true,
    date: "03/10/2023",
    rating: 5,
    title: "Wonderful product and always get",
    body: "Wonderful product and always get it quickly after ordering! Safco has the best B2B logistics for small dental offices.",
    helpfulCount: 2
  },
  {
    id: "rev-7",
    reviewer: "Mary E.",
    isVerified: true,
    date: "01/21/2023",
    rating: 5,
    title: "Great product!",
    body: "These wipes are powerful for surface disinfectant in our clinical areas! They dispense easily. Our go-to wipes.",
    helpfulCount: 28
  },
  {
    id: "rev-8",
    reviewer: "Linda",
    isVerified: true,
    date: "01/23/2023",
    rating: 5,
    title: "Great for wiping down the",
    body: "Great for wiping down the office and keeping everything clean. Highly recommended for any clean environment.",
    helpfulCount: 3
  },
  {
    id: "rev-9",
    reviewer: "Ken B.",
    isVerified: true,
    date: "01/13/2023",
    rating: 4,
    title: "caviwipes",
    body: "We've been using for years. The dispenser is not great but it's the same as all other wipes. The wipes themselves are flawless.",
    helpfulCount: 18
  },
  {
    id: "rev-10",
    reviewer: "Jeff E.",
    isVerified: true,
    date: "12/27/2022",
    rating: 5,
    title: "Works great",
    body: "Does what it is supposed to. Quick contact time (3 minutes for TB, 2 minutes for most other viruses is fantastic relative to competitor brands).",
    helpfulCount: 7
  },
  {
    id: "rev-11",
    reviewer: "Dr. Rachel F.",
    isVerified: true,
    date: "11/14/2022",
    rating: 5,
    title: "Hospital standard efficacy",
    body: "We use these across three clinical operatory rooms. Never had dry canisters. Highly reliable disinfection.",
    helpfulCount: 8
  },
  {
    id: "rev-12",
    reviewer: "Steven K., RDH",
    isVerified: true,
    date: "10/05/2022",
    rating: 4,
    title: "Safe on dental chairs",
    body: "Very gentle on our medical vinyl chairs compared to other harsh alcohol products. Doesn't cause cracking yet has standard hospital kill claims.",
    helpfulCount: 12
  }
];

export const BEST_VALUE_CROSS_SELLS: CrossSellProduct[] = [
  {
    id: "cs-1",
    brand: "Safco",
    title: "Safco Maxim K-Files and hedstroms",
    minPrice: 8.49,
    image: "/src/assets/images/dental_patient_bibs_1781687020144.jpg", // placeholder, but let's map them nicely
    category: "Endodontics"
  },
  {
    id: "cs-2",
    brand: "Safco",
    title: "Safco Contour 4-Ply Fitted Bibs",
    minPrice: 59.99,
    image: "/src/assets/images/dental_patient_bibs_1781687020144.jpg", // Real generated image!
    category: "Disposables"
  },
  {
    id: "cs-3",
    brand: "Safco",
    title: "Safco Microtipped gutta percha points",
    minPrice: 9.49,
    image: "/src/assets/images/disposable_prophy_angles_1781687040504.jpg",
    category: "Endodontics"
  },
  {
    id: "cs-4",
    brand: "Safco",
    title: "Safco CleanCare disposable prophy angles",
    minPrice: 26.99,
    image: "/src/assets/images/disposable_prophy_angles_1781687040504.jpg", // Real generated image!
    category: "Preventives"
  }
];

export const TRENDING_PRODUCTS: CrossSellProduct[] = [
  {
    id: "tr-1",
    brand: "Safco",
    title: "Safco RoyalFlex rotary files",
    minPrice: 25.49,
    image: "/src/assets/images/disposable_prophy_angles_1781687040504.jpg",
    category: "Endodontics"
  },
  {
    id: "tr-2",
    brand: "Safco",
    title: "Safco hedstrom files",
    minPrice: 11.49,
    image: "/src/assets/images/dental_patient_bibs_1781687020144.jpg",
    category: "Endodontics"
  },
  {
    id: "tr-3",
    brand: "Safco",
    title: "Safco flexible files",
    minPrice: 9.99,
    image: "/src/assets/images/disposable_prophy_angles_1781687040504.jpg",
    category: "Endodontics"
  },
  {
    id: "tr-4",
    brand: "Coltene",
    title: "HyFlex EDM nickel titanium rotary files",
    minPrice: 62.49,
    image: "/src/assets/images/dental_patient_bibs_1781687020144.jpg",
    category: "Endodontics"
  }
];
