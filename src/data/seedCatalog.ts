import type { Category, Product, StoreSettings } from '../types/store';

export const HERO_VIDEO_URL =
  'https://raw.githubusercontent.com/oneslack71-jpg/SOUL-CHEZ-SHOP/main/Commercial_video_for_luxury_show%E2%80%A6_626228d5.mp4';

export const HERO_POSTER_URL = '/src/assets/images/hero_luxury_poster_1798238491455.jpg';

export const STUDIO_IMAGE_PRESETS = [
  {
    label: 'Sneakers Noir & Or',
    url: '/src/assets/images/product_sneakers_gold_1798238491797.jpg',
  },
  {
    label: 'Parfum Oud Ambré',
    url: '/src/assets/images/product_perfume_oud_1798238491375.jpg',
  },
  {
    label: 'Sac à Dos Cuir',
    url: '/src/assets/images/product_backpack_leather_1798238491621.jpg',
  },
  {
    label: 'Batterie Lithium & Panneau',
    url: '/src/assets/images/product_solar_lithium_1798238492440.jpg',
  },
  {
    label: 'Réfrigérateur Noir Mat',
    url: '/src/assets/images/product_fridge_modern_1798238493158.jpg',
  },
];

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  brandName: 'SOUL CHEZ SHOP',
  whatsappNumber: '+22370000000',
  phoneDisplay: '+223 70 00 00 00',
  email: 'contact@soulchezshop.com',
  address: 'ACI 2000, Avenue du Mali',
  city: 'Bamako',
  bamakoDeliveryFeeXof: 2500,
  regionsDeliveryFeeXof: 6000,
  freeDeliveryThresholdXof: 250000,
  orangeMoneyEnabled: true,
  orangeMoneyInfo:
    'Aucune validation automatique. Après commande, confirmez votre transfert Orange Money directement avec notre équipe via WhatsApp.',
  moovMoneyEnabled: true,
  moovMoneyInfo:
    'Aucune validation automatique. Le paiement Moov Money est vérifié manuellement avant préparation et expédition.',
  instagramUrl: 'https://instagram.com',
  facebookUrl: 'https://facebook.com',
  tiktokUrl: 'https://tiktok.com',
};

export const SEED_CATEGORIES: Category[] = [
  {
    id: 'cat-mode',
    slug: 'mode',
    name: 'Mode & Accessoires',
    description: 'Sneakers en cuir, parfums signature, sacs à dos structurés et accessoires premium.',
    sortOrder: 1,
    active: true,
  },
  {
    id: 'cat-solaire',
    slug: 'solaire',
    name: 'Énergie Solaire',
    description: 'Batteries lithium LiFePO4, panneaux monocristallins et onduleurs hybrides durables.',
    sortOrder: 2,
    active: true,
  },
  {
    id: 'cat-electromenager',
    slug: 'electromenager',
    name: 'Électroménager',
    description: 'Réfrigérateurs modernes, congélateurs économes et équipements de refroidissement.',
    sortOrder: 3,
    active: true,
  },
];

export const SEED_PRODUCTS: Product[] = [
  {
    id: 'prod-sneakers-atelier-noir',
    slug: 'sneakers-atelier-noir-or',
    name: 'Sneakers Atelier Noir & Or',
    description:
      'Sneakers basses en cuir de veau pleine fleur noir mat, œillets dorés brossés et semelle sculptée haute endurance. Conçues pour un confort urbain durable sous le climat sahélien.',
    priceXof: 68000,
    categoryId: 'cat-mode',
    categorySlug: 'mode',
    subcategory: 'Chaussures',
    stock: 14,
    available: true,
    featured: true,
    imageUrl: '/src/assets/images/product_sneakers_gold_1798238491797.jpg',
    specs: [
      'Cuir pleine fleur noir mat',
      'Finitions œillets laiton doré',
      'Pointures disponibles : 40 à 45',
      'Semelle intérieure ergonomique respirante',
    ],
    isDemo: true,
  },
  {
    id: 'prod-parfum-oud-ambre',
    slug: 'parfum-oud-ambre-royal',
    name: 'Parfum Oud Ambré Royal',
    description:
      'Eau de parfum intense 100 ml au flacon en verre fumé et bouchon magnétique or brossé. Notes de tête safran et bergamote, cœur boisé oud et fond ambré longue tenue.',
    priceXof: 45000,
    categoryId: 'cat-mode',
    categorySlug: 'mode',
    subcategory: 'Parfums',
    stock: 22,
    available: true,
    featured: true,
    imageUrl: '/src/assets/images/product_perfume_oud_1798238491375.jpg',
    specs: [
      'Contenance : 100 ml',
      'Concentration : Eau de Parfum',
      'Tenue longue durée 12h+',
      'Coffret rigide prêt à offrir',
    ],
    isDemo: true,
  },
  {
    id: 'prod-sac-cuir-urbain',
    slug: 'sac-a-dos-cuir-urbain',
    name: 'Sac à Dos Cuir Urbain',
    description:
      'Sac à dos structuré en cuir grainé noir mat avec fermetures éclair dorées discrètes et compartiment rembourré pour ordinateur 16 pouces. Idéal pour les déplacements professionnels.',
    priceXof: 79000,
    categoryId: 'cat-mode',
    categorySlug: 'mode',
    subcategory: 'Sacs à dos',
    stock: 9,
    available: true,
    featured: true,
    imageUrl: '/src/assets/images/product_backpack_leather_1798238491621.jpg',
    specs: [
      'Compartiment ordinateur 16"',
      'Cuir grainé résistant',
      'Zips métalliques dorés brossés',
      'Dos respirant & bretelles renforcées',
    ],
    isDemo: true,
  },
  {
    id: 'prod-batterie-lithium-5kwh',
    slug: 'batterie-lithium-lifepo4-5kwh',
    name: 'Batterie Lithium LiFePO4 5 kWh',
    description:
      'Unité murale de stockage solaire 48V 100Ah haute sécurité avec BMS intelligent intégré. Conçue pour garantir une autonomie fiable face aux coupures réseau à Bamako et en régions.',
    priceXof: 890000,
    categoryId: 'cat-solaire',
    categorySlug: 'solaire',
    subcategory: 'Batteries Lithium',
    stock: 6,
    available: true,
    featured: true,
    imageUrl: '/src/assets/images/product_solar_lithium_1798238492440.jpg',
    specs: [
      'Capacité utile : 5,12 kWh (48V / 100Ah)',
      'Plus de 6 000 cycles à 80% DoD',
      'BMS intelligent & protection thermique',
      'Garantie constructeur : 5 ans',
    ],
    isDemo: true,
  },
  {
    id: 'prod-panneau-solaire-550w',
    slug: 'panneau-solaire-monocristallin-550w',
    name: 'Panneau Solaire Monocristallin 550W',
    description:
      'Module photovoltaïque haute efficacité à cellules demi-coupées, cadre aluminium anodisé noir résistant à la poussière et aux fortes chaleurs d’Afrique de l’Ouest.',
    priceXof: 135000,
    categoryId: 'cat-solaire',
    categorySlug: 'solaire',
    subcategory: 'Panneaux Solaires',
    stock: 30,
    available: true,
    featured: false,
    imageUrl: '',
    specs: [
      'Puissance nominale : 550 Wc',
      'Rendement module : 21,3 %',
      'Verre trempé anti-reflet IP68',
      'Cadre noir anodisé haute rigidité',
    ],
    isDemo: true,
  },
  {
    id: 'prod-onduleur-hybride-5kva',
    slug: 'onduleur-hybride-solaire-5kva',
    name: 'Onduleur Hybride Solaire 5 kVA MPPT',
    description:
      'Convertisseur-chargeur pur sinus avec régulateur MPPT haute tension. Bascule instantanée entre solaire, batterie lithium et réseau EDM pour protéger vos appareils sensibles.',
    priceXof: 420000,
    categoryId: 'cat-solaire',
    categorySlug: 'solaire',
    subcategory: 'Accessoires Solaires',
    stock: 5,
    available: true,
    featured: false,
    imageUrl: '',
    specs: [
      'Puissance : 5 kVA / 48V Pur Sinus',
      'Régulateur MPPT 100A intégré',
      'Compatible batteries Lithium & AGM',
      'Monitoring consommation façade',
    ],
    isDemo: true,
  },
  {
    id: 'prod-refrigerateur-multi-portes-520l',
    slug: 'refrigerateur-multi-portes-noir-mat-520l',
    name: 'Réfrigérateur Multi-Portes Noir Mat 520L',
    description:
      'Réfrigérateur américain finition acier brossé noir mat, froid ventilé No Frost et compresseur Inverter ultra-silencieux basse consommation idéal sur installation solaire.',
    priceXof: 695000,
    categoryId: 'cat-electromenager',
    categorySlug: 'electromenager',
    subcategory: 'Réfrigérateurs',
    stock: 4,
    available: true,
    featured: true,
    imageUrl: '/src/assets/images/product_fridge_modern_1798238493158.jpg',
    specs: [
      'Volume net : 520 litres',
      'Technologie Inverter No Frost',
      'Distributeur d’eau fraîche intégré',
      'Basse consommation énergétique A++',
    ],
    isDemo: true,
  },
  {
    id: 'prod-congelateur-coffre-400l',
    slug: 'congelateur-coffre-inverter-400l',
    name: 'Congélateur Coffre Inverter 400L',
    description:
      'Congélateur horizontal grande capacité conçu pour maintenir le froid jusqu’à 48 heures en cas de coupure d’électricité. Parfait pour les foyers exigeants et commerces.',
    priceXof: 340000,
    categoryId: 'cat-electromenager',
    categorySlug: 'electromenager',
    subcategory: 'Congélateurs',
    stock: 7,
    available: true,
    featured: false,
    imageUrl: '',
    specs: [
      'Capacité : 400 litres',
      'Autonomie thermique 48h sans courant',
      'Classe climatique tropicale (T)',
      'Serrure intégrée & panier amovible',
    ],
    isDemo: true,
  },
  {
    id: 'prod-refrigerateur-combine-360l',
    slug: 'refrigerateur-combine-eco-360l',
    name: 'Réfrigérateur Combiné Éco A++ 360L',
    description:
      'Réfrigérateur combiné compact avec congélateur inférieur, clayettes en verre trempé et éclairage LED doux. Optimisé pour les appartements modernes et kits solaires domestiques.',
    priceXof: 385000,
    categoryId: 'cat-electromenager',
    categorySlug: 'electromenager',
    subcategory: 'Réfrigérateurs',
    stock: 11,
    available: true,
    featured: false,
    imageUrl: '',
    specs: [
      'Volume total : 360 litres',
      'Compatible stabilisateur & solaire',
      'Portes réversibles finition sombre',
      'Garantie pièces : 24 mois',
    ],
    isDemo: true,
  },
];
