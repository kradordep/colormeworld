export const BUSINESS = {
  companyName: 'Color Me World',
  brandMark: 'ColorMeWorld',
  ownerName: 'Antonio Rodriguez',
  ownerFirstName: 'Antonio',
  ownerInitials: 'AR',
  ownerTitle: 'Owner & Lead Painter',
  phoneDisplay: '(949) 350-1552',
  phoneE164: '+19493501552',
  phoneTel: 'tel:+19493501552',
  phoneSms: 'sms:+19493501552',
  email: 'quotes@colormeworld.net',
  emailMailto: 'mailto:quotes@colormeworld.net',
  instagramHandle: '@color_me_world',
  instagramUrl: 'https://instagram.com/color_me_world',
  domain: 'https://colormeworld.net',
  vcardUrl: '/contact.vcf',
} as const;

export interface ServiceItem {
  id: string;
  icon: string;
  title: string;
  description: string;
  tags: string[];
  image?: {
    src: string;
    alt: string;
  };
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'walls-ceilings',
    icon: 'brush',
    title: 'Interior Walls & Ceilings',
    description:
      'Smooth, even coats & crisp cut lines. We patch small holes, fix drywall blemishes, and apply durable, washable paint that looks brand new for years.',
    tags: ['Flawless Cut Lines', 'Hole Patching Included', 'Washable Finishes'],
    image: {
      src: '/images/interior-walls.jpg',
      alt: 'Bright freshly painted modern California living room with warm white walls, crisp ceiling cut lines, morning sunlight on hardwood floors, and clean minimalist furniture',
    },
  },
  {
    id: 'trim-doors',
    icon: 'door_front',
    title: 'Trim, Doors & Baseboards',
    description:
      'Durable finishes built to resist scuffs. Crisp satin or semigloss detailing that frames every room with clean architectural definition.',
    tags: ['Enamel Baseboards', 'Window Casings', 'Solid Wood Doors'],
    image: {
      src: '/images/trim-doors.jpg',
      alt: 'Architectural interior detail of freshly painted crisp satin white baseboards, window casing, and a solid wood interior door framing a warm neutral wall in soft natural daylight',
    },
  },
  {
    id: 'kitchen-cabinets',
    icon: 'countertops',
    title: 'Kitchen Cabinet Refresh',
    description:
      'A smooth factory finish at a fraction of remodeling costs. Durable spray coatings in popular modern tones like sage, greige, or warm white.',
    tags: ['No Brush Marks', 'Durable Urethane', 'Save Thousands vs New'],
    image: {
      src: '/images/kitchen-cabinets.jpg',
      alt: 'Detailed view of custom fluted kitchen cabinetry refinished in smooth satin warm greige lacquer with brushed bronze hardware',
    },
  },
];

export interface ProcessStep {
  step: number;
  title: string;
  description: string;
}

export const PROCESS_STEPS: ProcessStep[] = [
  {
    step: 1,
    title: 'Free Walkthrough & Clear Quote',
    description:
      'No hidden fees, accurate upfront estimate, zero pressure. Antonio will review your space, discuss lighting, and provide one clear total price.',
  },
  {
    step: 2,
    title: 'Careful Prep & Protection',
    description:
      'Floors, furniture, hardware, and outlets are neatly taped, covered with fresh drop cloths, and thoroughly protected before any can is opened.',
  },
  {
    step: 3,
    title: 'Flawless Paint & Final Walkthrough',
    description:
      "Smooth coats, crisp lines, and full site cleanup. You don't pay the final balance until you're 100% happy with every single wall.",
  },
];

export interface PaintSwatch {
  id: string;
  shortName: string;
  fullName: string;
  roomUse: string;
  badge: string;
  hex: string;
  description: string;
  lightSwatch?: boolean;
}

export const PAINT_SWATCHES: PaintSwatch[] = [
  {
    id: 'warm-white',
    shortName: 'Warm White',
    fullName: 'Warm White (Simply White)',
    roomUse: 'Living & Hallways',
    badge: '#1 Pick',
    hex: '#FAF8F5',
    description: 'Bright, open living rooms & hallways. Clean without feeling sterile.',
    lightSwatch: true,
  },
  {
    id: 'soft-sage',
    shortName: 'Soft Sage Green',
    fullName: 'Soft Sage Green',
    roomUse: 'Bedrooms & Accents',
    badge: 'Serene',
    hex: '#8DA399',
    description: 'Calming bedrooms & accent walls. Earthy and fresh natural foliage feel.',
  },
  {
    id: 'cozy-greige',
    shortName: 'Cozy Greige',
    fullName: 'Cozy Greige',
    roomUse: 'Kitchen & Dining',
    badge: 'Warm',
    hex: '#C5BCB2',
    description: 'Warm, neutral family dining & kitchens. Soft cozy undertones.',
  },
  {
    id: 'dusty-blue',
    shortName: 'Dusty Blue',
    fullName: 'Dusty Blue',
    roomUse: 'Bath & Office',
    badge: 'Calm',
    hex: '#8FA5B0',
    description: 'Inviting bathrooms & home offices. Crisp, relaxing coastal air.',
  },
  {
    id: 'warm-cream',
    shortName: 'Warm Cream',
    fullName: 'Warm Cream',
    roomUse: 'Nursery & Guest',
    badge: 'Classic',
    hex: '#ECE6DA',
    description: 'Soft, cozy nurseries & guest spaces. Velvety morning sunshine.',
    lightSwatch: true,
  },
];

export const PROJECT_TYPES = [
  'Interior Walls & Ceilings',
  'Kitchen Cabinet Refresh',
  'Full House Interior Painting',
  'Trim, Doors & Baseboards',
  'Single Room / Accent Wall',
] as const;

export const SERVICE_AREA_CITIES = [
  'Santa Ana',
  'Costa Mesa',
  'Irvine',
  'Newport Beach',
  'Tustin',
  'Orange',
  'Huntington Beach',
  'Laguna Beach',
  'Mission Viejo',
  'Lake Forest',
  'Anaheim',
  'Fullerton',
] as const;

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQS: FaqItem[] = [
  {
    question:
      'How long does interior house painting or kitchen cabinet refinishing take in Orange County?',
    answer:
      "Most single rooms and accent walls are completed in one day, while a full home interior in Orange County typically takes two to four days depending on square footage and ceiling height. Kitchen cabinet refinishing usually takes three to five days so doors and drawers can be properly cleaned, sanded, primed, sprayed, and cured to a smooth factory finish. Antonio gives you an exact schedule during your free walkthrough so you can plan around your family's routine.",
  },
  {
    question: 'What surface prep and dust protection are included before you start painting?',
    answer:
      'Every project begins with thorough protection of your home before a single paint can is opened. Floors are covered with clean drop cloths, furniture is shifted and wrapped in plastic sheeting, and hardware, outlet covers, and baseboards are carefully masked. We also patch nail holes, sand minor drywall blemishes, and caulk trim seams so the finished coats look crisp and even.',
  },
  {
    question: 'Do you use low VOC or zero VOC paints that are safe for families and pets?',
    answer:
      'Yes, Color Me World regularly uses premium low VOC and zero VOC interior paints from Benjamin Moore and Sherwin Williams. These modern formulas dry quickly with minimal odor, making them ideal for occupied family homes, bedrooms, nurseries, and kitchens. Antonio helps you choose the right washable sheen for each room during your estimate.',
  },
  {
    question: 'Which Orange County cities does Color Me World serve?',
    answer:
      'Color Me World serves homeowners throughout Orange County, California, including Santa Ana, Costa Mesa, Irvine, Newport Beach, Tustin, Orange, Huntington Beach, Laguna Beach, Mission Viejo, Lake Forest, Anaheim, and Fullerton. If you live in a neighboring Orange County community, call or text Antonio at (949) 350-1552 to confirm availability for your home.',
  },
  {
    question: 'How do I get a free painting estimate from Antonio Rodriguez?',
    answer:
      'You can request a free estimate using the quote form on this page, or text photos of your rooms or cabinets directly to Antonio at (949) 350-1552 for a fast ballpark range. Antonio personally conducts every walkthrough, answers your color and finish questions, and provides one clear upfront price with no hidden fees.',
  },
];
