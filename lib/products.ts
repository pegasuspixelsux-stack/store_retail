export const CATEGORIES = ["Audio", "Workspace", "Accessories", "Home"] as const;
export type Category = (typeof CATEGORIES)[number];
export const CATEGORY_LABEL: Record<Category, string> = { Audio: "Audio", Workspace: "Espacio de trabajo", Accessories: "Accesorios", Home: "Hogar" };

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
  { id: "p1", slug: "halo-headphones", name: "Auriculares Halo", subtitle: "Inalámbricos, con cancelación de ruido adaptativa", description: "Auriculares over-ear con 40 horas de batería, cancelación de ruido adaptativa y una diadema pensada para usar todo el día.", price: 349, category: "Audio", stock: 24, tint: "#172a4f" },
  { id: "p2", slug: "pebble-speaker", name: "Parlante Pebble", subtitle: "Sonido que llena la habitación, del tamaño de la palma", description: "Parlante portátil con cubierta de tela tejida, 12 horas de reproducción y emparejamiento estéreo.", price: 129, category: "Audio", stock: 40, tint: "#7a96b8" },
  { id: "p3", slug: "air-buds", name: "Air Buds", subtitle: "Inalámbricos, 30 h con el estuche", description: "Auriculares compactos con modo transparencia, estuche de carga inalámbrica y tres tamaños de almohadillas.", price: 179, category: "Audio", stock: 3, tint: "#b5cee3" },
  { id: "p4", slug: "studio-display-arm", name: "Soporte para monitor Studio", subtitle: "Con resorte de gas, un monitor", description: "Soporte de aluminio para monitor con canal para cables, rotación de 360° y ajuste de altura sin herramientas.", price: 189, category: "Workspace", stock: 18, tint: "#476385" },
  { id: "p5", slug: "linen-desk-mat", name: "Alfombrilla de lino", subtitle: "Fieltro y cuero vegano, 90 cm", description: "Alfombrilla de dos capas que amortigua el sonido del teclado y da una base prolija a tu escritorio.", price: 59, category: "Workspace", stock: 62, tint: "#9cb0c9" },
  { id: "p6", slug: "lumen-desk-lamp", name: "Lámpara de escritorio Lumen", subtitle: "De cálida a fría, regulación táctil", description: "Lámpara LED con ajuste de 2700–6500K, alimentación USB-C y un brazo delgado con contrapeso.", price: 99, category: "Workspace", stock: 0, tint: "#5b91d7" },
  { id: "p7", slug: "mechanical-keyboard", name: "Teclado Form", subtitle: "Perfil bajo, intercambiable en caliente", description: "Teclado mecánico 75% con montaje gasket, teclas PBT y conexión Bluetooth multidispositivo.", price: 159, category: "Workspace", stock: 15, tint: "#233f76" },
  { id: "p8", slug: "magsafe-charger", name: "Cargador Dock", subtitle: "Base de carga magnética 3 en 1", description: "Cargá un celular, un reloj y unos auriculares desde una sola base con peso y cable trenzado.", price: 89, category: "Accessories", stock: 33, tint: "#3275cd" },
  { id: "p9", slug: "leather-card-case", name: "Tarjetero de cuero", subtitle: "Curtido vegetal, delgado", description: "Tarjetero delgado de cuero de grano completo que gana pátina con el uso.", price: 49, category: "Accessories", stock: 51, tint: "#4583ba" },
  { id: "p10", slug: "travel-organiser", name: "Organizador de viaje", subtitle: "Bolso para cables resistente al agua", description: "Estuche estructurado con elásticos y bolsillos de malla para cargadores, cables y adaptadores.", price: 39, category: "Accessories", stock: 2, tint: "#364a63" },
  { id: "p11", slug: "ceramic-vase", name: "Jarrón de cerámica", subtitle: "Esmaltado a mano, blanco mate", description: "Jarrón torneado a mano con esmalte mate. Cada pieza varía levemente.", price: 74, category: "Home", stock: 12, tint: "#dae6f1" },
  { id: "p12", slug: "wool-throw", name: "Manta de merino", subtitle: "Liviana, 130 × 180 cm", description: "Manta suave de lana merino tejida en espiga.", price: 139, category: "Home", stock: 9, tint: "#bdcadb" },
];

export type OrderStatus = "Pending" | "Fulfilled" | "Shipped";
export type Order = { id: string; customer: string; items: number; total: number; status: OrderStatus; date: string };

export const SEED_ORDERS: Order[] = [
  { id: "#10428", customer: "Camila Rodríguez", items: 2, total: 478, status: "Pending", date: "Hoy" },
  { id: "#10427", customer: "Matías Pereira", items: 1, total: 189, status: "Shipped", date: "Hoy" },
  { id: "#10426", customer: "Valentina Silva", items: 3, total: 247, status: "Fulfilled", date: "Hoy" },
  { id: "#10425", customer: "Santiago Martínez", items: 1, total: 349, status: "Pending", date: "Ayer" },
  { id: "#10424", customer: "Sofía Rossi", items: 2, total: 218, status: "Shipped", date: "Ayer" },
  { id: "#10423", customer: "Federico Techera", items: 1, total: 59, status: "Fulfilled", date: "Lun" },
];
