// ============================================================================
//  SITE CONFIG — Edit everything about the brand here.
// ============================================================================

export const site = {
  brand: "DUNCAN VENTURES",
  brandFull: "Duncan Ventures Inc",
  brandSuffix: "Commercial Real Estate. Buy, Sell & Manage.",
  tagline: "We buy, manage and sell real estate with intent.",
  contact: {
    phones: [
      { label: "Business", number: "888-672-8891" },
      { label: "Mobile", number: "818-442-8944" },
    ],
    emails: ["info@duncanven.com", "info.duncanven@gmail.com"],
    address: "6356 Van Nuys Blvd, Suite 209\nVan Nuys, CA 91401",
  },
  social: [],
};

export const chapters = [
  {
    no: "01",
    title: "Property",
    titleItalic: "Management",
    body: "We operate buildings with an owner's discipline. Scheduled maintenance, vendor oversight, tenant communications and monthly reporting are all handled so nothing falls through the cracks.",
    image: "/images/amenity-interior-1.png",
    secondaryImage: "/images/apartment-interior-2.png",
    tags: ["Operations", "Maintenance", "Reporting"],
  },
  {
    no: "02",
    title: "Acquisitions",
    titleItalic: "& Sales",
    body: "We buy commercial, retail and mixed use properties directly. Once acquired, we reposition and manage the asset, then sell when the time is right. If you're considering selling, we'd like to make an offer.",
    image: "/images/office-interior-1.png",
    secondaryImage: "/images/office-exterior-1.png",
    tags: ["Acquisitions", "Repositioning", "Disposition"],
  },
  {
    no: "03",
    title: "Residential",
    titleItalic: "Portfolios",
    body: "Apartments and residences managed end to end. Occupancy optimization, resident experience and property upkeep designed to compound long term returns, whether you're holding or preparing to sell.",
    image: "/images/residential-exterior-1.png",
    secondaryImage: "/images/apartment-interior-1.png",
    tags: ["Apartments", "Occupancy", "Experience"],
  },
];

export const stats = [
  { value: "Buy & Sell", label: "Full transaction support" },
  { value: "100%", label: "Owner-aligned management" },
  { value: "24/7", label: "Tenant support" },
];

export const portfolioImages = {
  commercial: [
    { src: "/images/office-exterior-2.png", alt: "Commercial glass facade at dusk" },
    { src: "/images/office-exterior-3.png", alt: "Corporate office building" },
    { src: "/images/office-interior-2.png", alt: "Modern open-plan workspace" },
  ],
  residential: [
    { src: "/images/residential-exterior-1.png", alt: "High-rise residential tower" },
    { src: "/images/residential-exterior-2.png", alt: "Modern apartment building" },
    { src: "/images/residential-exterior-3.png", alt: "Contemporary residential complex" },
  ],
  interiors: [
    { src: "/images/apartment-interior-1.png", alt: "Premium apartment bedroom" },
    { src: "/images/apartment-interior-2.png", alt: "Modern apartment living space" },
    { src: "/images/amenity-interior-1.png", alt: "Resident lounge and amenity space" },
  ],
};

export const values = [
  {
    no: "01",
    title: "Precision",
    body: "Every lease, invoice, inspection and closing is handled with attention to detail. We catch issues before they become problems.",
  },
  {
    no: "02",
    title: "Transparency",
    body: "Clear reporting and honest counsel, whether you're buying, selling or holding. You always know exactly where your asset stands.",
  },
  {
    no: "03",
    title: "Accountability",
    body: "One point of contact, one team responsible, from acquisition through management to eventual sale. We treat every property as if our name is on the building.",
  },
];

export const heroImage = "/images/office-exterior-2.png";
export const aboutImage = "/images/office-exterior-1.png";
export const aboutImageSecondary = "/images/residential-exterior-1.png";

export const chatbot = {
  title: "Duncan Ventures",
  subtitle: "How can we help?",
  greeting:
    "Welcome to Duncan Ventures. We acquire, manage and sell commercial and residential properties directly. Are you looking to sell a property to us, buy from our portfolio, or have a building managed?",
  quickReplies: [
    "I want to sell my property",
    "What do you have for sale",
    "I own a building and need management",
    "How do I reach your team?",
  ],
};
