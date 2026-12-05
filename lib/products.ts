export const CATEGORIES = ["Audio", "Workspace", "Accessories", "Home"] as const;
export type Category = (typeof CATEGORIES)[number];

export type Product = {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  price: number;
  category: Category;
  stock: number;
  tint: string;
  image?: string;
  published?: boolean; // undefined = published
};

export const SEED_PRODUCTS: Product[] = [
  { id: "p1", slug: "halo-headphones", name: "Halo Headphones", subtitle: "Wireless, adaptive noise control", description: "Over-ear headphones with 40-hour battery, adaptive noise control and a headband tuned for all-day wear.", price: 349, category: "Audio", stock: 24, tint: "#1D1D1F" },
  { id: "p2", slug: "pebble-speaker", name: "Pebble Speaker", subtitle: "Room-filling sound, palm-sized", description: "A portable speaker with a woven fabric shell, 12-hour playback and stereo pairing.", price: 129, category: "Audio", stock: 40, tint: "#8E8E93" },
  { id: "p3", slug: "air-buds", name: "Air Buds", subtitle: "True wireless, 30h with case", description: "Compact earbuds with transparency mode, wireless charging case and three ear-tip sizes.", price: 179, category: "Audio", stock: 3, tint: "#C7C7CC" },
  { id: "p4", slug: "studio-display-arm", name: "Studio Monitor Arm", subtitle: "Gas-spring, single monitor", description: "Aluminium monitor arm with cable channel, 360° rotation and tool-free height adjustment.", price: 189, category: "Workspace", stock: 18, tint: "#6E6E73" },
  { id: "p5", slug: "linen-desk-mat", name: "Linen Desk Mat", subtitle: "Felt and vegan leather, 90 cm", description: "A two-layer desk mat that quiets keystrokes and gives your setup a clean base.", price: 59, category: "Workspace", stock: 62, tint: "#AEAEB2" },
  { id: "p6", slug: "lumen-desk-lamp", name: "Lumen Desk Lamp", subtitle: "Warm to cool, touch dimming", description: "An LED lamp with 2700–6500K tuning, USB-C power and a slim counterweighted arm.", price: 99, category: "Workspace", stock: 0, tint: "#FFD60A" },
  { id: "p7", slug: "mechanical-keyboard", name: "Form Keyboard", subtitle: "Low-profile, hot-swappable", description: "A 75% mechanical keyboard with gasket mount, PBT keycaps and Bluetooth multi-device pairing.", price: 159, category: "Workspace", stock: 15, tint: "#3A3A3C" },
  { id: "p8", slug: "magsafe-charger", name: "Dock Charger", subtitle: "3-in-1 magnetic charging stand", description: "Charge a phone, watch and earbuds from one weighted stand with a braided cable.", price: 89, category: "Accessories", stock: 33, tint: "#0071E3" },
  { id: "p9", slug: "leather-card-case", name: "Leather Card Case", subtitle: "Vegetable-tanned, slim", description: "A slim card case in full-grain leather that develops a patina with use.", price: 49, category: "Accessories", stock: 51, tint: "#A2845E" },
  { id: "p10", slug: "travel-organiser", name: "Travel Organiser", subtitle: "Water-resistant cable pouch", description: "A structured pouch with elastic loops and mesh pockets for chargers, cables and adapters.", price: 39, category: "Accessories", stock: 2, tint: "#48484A" },
  { id: "p11", slug: "ceramic-vase", name: "Ceramic Vase", subtitle: "Hand-glazed, matte white", description: "A hand-thrown vase with a matte glaze. Each piece varies slightly.", price: 74, category: "Home", stock: 12, tint: "#E5E5EA" },
  { id: "p12", slug: "wool-throw", name: "Merino Throw", subtitle: "Lightweight, 130 × 180 cm", description: "A soft merino wool throw woven in a herringbone pattern.", price: 139, category: "Home", stock: 9, tint: "#D1D1D6" },
];

export type OrderStatus = "Pending" | "Fulfilled" | "Shipped";
export type Order = { id: string; customer: string; items: number; total: number; status: OrderStatus; date: string };

export const SEED_ORDERS: Order[] = [
  { id: "#10428", customer: "Maya Chen", items: 2, total: 478, status: "Pending", date: "Today" },
  { id: "#10427", customer: "Jonas Weber", items: 1, total: 189, status: "Shipped", date: "Today" },
  { id: "#10426", customer: "Priya Nair", items: 3, total: 247, status: "Fulfilled", date: "Today" },
  { id: "#10425", customer: "Leo Martins", items: 1, total: 349, status: "Pending", date: "Yesterday" },
  { id: "#10424", customer: "Sofia Rossi", items: 2, total: 218, status: "Shipped", date: "Yesterday" },
  { id: "#10423", customer: "Amir Haddad", items: 1, total: 59, status: "Fulfilled", date: "Mon" },
];
