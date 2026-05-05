// backend/data/products.seed.js
// Données initiales — iPhones 13 à 17, toutes variantes et états

const products = [

  // ─── iPhone 13 ───────────────────────────────────────────────
  {
    name: "iPhone 13",
    model: "iPhone 13",
    variant: "standard",
    condition: "neuf",
    conditionGrade: null,
    storage: "128 Go",
    color: "Minuit",
    priceOriginal: 799,
    priceReduced: 749,
    description: "L'iPhone 13 embarque la puce A15 Bionic, un double capteur photo 12 MP avec mode nuit amélioré, et une autonomie en hausse de 2,5h par rapport à son prédécesseur. Écran Super Retina XDR 6,1\". Neuf, scellé, avec garantie Apple 1 an.",
    specs: {
      ecran: "6,1\" OLED Super Retina XDR",
      puce: "A15 Bionic",
      appareilPhoto: "Double 12 MP (grand-angle + ultra grand-angle)",
      batterie: "3 227 mAh — jusqu'à 19h de lecture vidéo",
      connectivite: "5G, Wi-Fi 6, Bluetooth 5.0",
      os: "iOS 17 (mise à jour incluse)"
    },
    stock: 8,
    featured: false,
    images: [
      "assets/images/products/iphone13/iphone13-noir-1.jpg",
      "assets/images/products/iphone13/iphone13-noir-2.jpg",
      "assets/images/products/iphone13/iphone13-noir-3.jpg"
    ]
  },
  {
    name: "iPhone 13 Pro",
    model: "iPhone 13",
    variant: "pro",
    condition: "neuf",
    conditionGrade: null,
    storage: "256 Go",
    color: "Graphite",
    priceOriginal: 1099,
    priceReduced: 1029,
    description: "iPhone 13 Pro avec système photo Pro triple capteur, affichage ProMotion 120 Hz et puce A15 Bionic. Finition acier inoxydable mat. Neuf, sous blister, garantie Apple 1 an.",
    specs: {
      ecran: "6,1\" OLED ProMotion 120 Hz",
      puce: "A15 Bionic",
      appareilPhoto: "Triple 12 MP (grand-angle, ultra grand-angle, téléobjectif 3x)",
      batterie: "3 095 mAh — jusqu'à 22h de lecture vidéo",
      connectivite: "5G, Wi-Fi 6, Bluetooth 5.0",
      os: "iOS 17"
    },
    stock: 5,
    featured: true,
    images: [
      "assets/images/products/iphone13/iphone13pro-graphite-1.jpg",
      "assets/images/products/iphone13/iphone13pro-graphite-2.jpg",
      "assets/images/products/iphone13/iphone13pro-graphite-3.jpg"
    ]
  },
  {
    name: "iPhone 13 Pro Max",
    model: "iPhone 13",
    variant: "pro-max",
    condition: "occasion",
    conditionGrade: "A",
    storage: "256 Go",
    color: "Or",
    priceOriginal: 1199,
    priceReduced: 849,
    description: "iPhone 13 Pro Max reconditionné Grade A. Appareil en excellent état cosmétique (légères traces invisibles à l'usage), batterie ≥ 85%. Testé et certifié par nos techniciens. Garantie iStore 6 mois.",
    specs: {
      ecran: "6,7\" OLED ProMotion 120 Hz",
      puce: "A15 Bionic",
      appareilPhoto: "Triple 12 MP + LiDAR",
      batterie: "4 352 mAh — jusqu'à 28h de lecture vidéo",
      connectivite: "5G, Wi-Fi 6, Bluetooth 5.0",
      os: "iOS 17"
    },
    stock: 3,
    featured: false,
    images: [
      "assets/images/products/iphone13/iphone13promax-or-1.jpg",
      "assets/images/products/iphone13/iphone13promax-or-2.jpg",
      "assets/images/products/iphone13/iphone13promax-or-3.jpg"
    ]
  },

  // ─── iPhone 14 ───────────────────────────────────────────────
  {
    name: "iPhone 14",
    model: "iPhone 14",
    variant: "standard",
    condition: "neuf",
    conditionGrade: null,
    storage: "128 Go",
    color: "Bleu",
    priceOriginal: 899,
    priceReduced: 849,
    description: "iPhone 14 neuf avec mode Action, détection des accidents de voiture et connexion par satellite d'urgence. Puce A15 Bionic, écran 6,1\" Super Retina XDR. Garantie Apple 1 an.",
    specs: {
      ecran: "6,1\" OLED Super Retina XDR",
      puce: "A15 Bionic",
      appareilPhoto: "Double 12 MP avec photonics engine",
      batterie: "3 279 mAh — jusqu'à 20h",
      connectivite: "5G, Wi-Fi 6, Bluetooth 5.3",
      os: "iOS 17"
    },
    stock: 10,
    featured: true,
    images: [
      "assets/images/products/iphone14/iphone14-bleu-1.jpg",
      "assets/images/products/iphone14/iphone14-bleu-2.jpg",
      "assets/images/products/iphone14/iphone14-bleu-3.jpg"
    ]
  },
  {
    name: "iPhone 14 Pro",
    model: "iPhone 14",
    variant: "pro",
    condition: "neuf",
    conditionGrade: null,
    storage: "256 Go",
    color: "Violet intense",
    priceOriginal: 1229,
    priceReduced: 1149,
    description: "iPhone 14 Pro avec Dynamic Island, capteur principal 48 MP et écran toujours actif. Puce A16 Bionic. Neuf, scellé. Garantie Apple 1 an.",
    specs: {
      ecran: "6,1\" OLED Super Retina XDR — Always-On",
      puce: "A16 Bionic",
      appareilPhoto: "Triple 48 MP + 12 MP + 12 MP",
      batterie: "3 200 mAh — jusqu'à 23h",
      connectivite: "5G, Wi-Fi 6E, Bluetooth 5.3",
      os: "iOS 17"
    },
    stock: 6,
    featured: true,
    images: [
      "assets/images/products/iphone14/iphone14pro-violet-1.jpg",
      "assets/images/products/iphone14/iphone14pro-violet-2.jpg",
      "assets/images/products/iphone14/iphone14pro-violet-3.jpg"
    ]
  },
  {
    name: "iPhone 14 Pro Max",
    model: "iPhone 14",
    variant: "pro-max",
    condition: "occasion",
    conditionGrade: "B",
    storage: "256 Go",
    color: "Argent",
    priceOriginal: 1329,
    priceReduced: 879,
    description: "iPhone 14 Pro Max reconditionné Grade B. Légères micro-rayures sur la coque, écran parfait. Batterie ≥ 80%. Toutes fonctionnalités testées. Garantie iStore 6 mois.",
    specs: {
      ecran: "6,7\" OLED ProMotion 120 Hz — Always-On",
      puce: "A16 Bionic",
      appareilPhoto: "Triple 48 MP + LiDAR",
      batterie: "4 323 mAh — jusqu'à 29h",
      connectivite: "5G, Wi-Fi 6E, Bluetooth 5.3",
      os: "iOS 17"
    },
    stock: 4,
    featured: false,
    images: [
      "assets/images/products/iphone14/iphone14promax-argent-1.jpg",
      "assets/images/products/iphone14/iphone14promax-argent-2.jpg",
      "assets/images/products/iphone14/iphone14promax-argent-3.jpg"
    ]
  },

  // ─── iPhone 15 ───────────────────────────────────────────────
  {
    name: "iPhone 15",
    model: "iPhone 15",
    variant: "standard",
    condition: "neuf",
    conditionGrade: null,
    storage: "128 Go",
    color: "Rose",
    priceOriginal: 969,
    priceReduced: 919,
    description: "iPhone 15 avec Dynamic Island, port USB-C et capteur 48 MP. Puce A16 Bionic. Design en aluminium avec verre dépoli. Neuf sous blister, garantie Apple 1 an.",
    specs: {
      ecran: "6,1\" OLED Super Retina XDR",
      puce: "A16 Bionic",
      appareilPhoto: "Double 48 MP + 12 MP",
      batterie: "3 349 mAh — jusqu'à 20h",
      connectivite: "5G, Wi-Fi 6, USB-C, Bluetooth 5.3",
      os: "iOS 17"
    },
    stock: 12,
    featured: true,
    images: [
      "assets/images/products/iphone15/iphone15-rose-1.jpg",
      "assets/images/products/iphone15/iphone15-rose-2.jpg",
      "assets/images/products/iphone15/iphone15-rose-3.jpg"
    ]
  },
  {
    name: "iPhone 15 Pro",
    model: "iPhone 15",
    variant: "pro",
    condition: "neuf",
    conditionGrade: null,
    storage: "256 Go",
    color: "Titane naturel",
    priceOriginal: 1329,
    priceReduced: 1249,
    description: "iPhone 15 Pro en titane avec bouton Action personnalisable, USB 3 et téléobjectif tétraprisme 5x. Puce A17 Pro. Neuf, garantie Apple 1 an.",
    specs: {
      ecran: "6,1\" OLED ProMotion 120 Hz",
      puce: "A17 Pro",
      appareilPhoto: "Triple 48 MP + 12 MP + 12 MP (téléobjectif 5x)",
      batterie: "3 274 mAh — jusqu'à 23h",
      connectivite: "5G, Wi-Fi 6E, USB-C 3.0, Bluetooth 5.3",
      os: "iOS 17"
    },
    stock: 7,
    featured: true,
    images: [
      "assets/images/products/iphone15/iphone15pro-titane-1.jpg",
      "assets/images/products/iphone15/iphone15pro-titane-2.jpg",
      "assets/images/products/iphone15/iphone15pro-titane-3.jpg"
    ]
  },
  {
    name: "iPhone 15 Pro Max",
    model: "iPhone 15",
    variant: "pro-max",
    condition: "neuf",
    conditionGrade: null,
    storage: "512 Go",
    color: "Titane noir",
    priceOriginal: 1599,
    priceReduced: 1499,
    description: "iPhone 15 Pro Max 512 Go avec téléobjectif 5x exclusif, titane ultra-résistant et puce A17 Pro. Le summum de la gamme 2023. Neuf, scellé, garantie Apple 1 an.",
    specs: {
      ecran: "6,7\" OLED ProMotion 120 Hz",
      puce: "A17 Pro",
      appareilPhoto: "Triple 48 MP + 12 MP + 12 MP (téléobjectif 5x exclusif)",
      batterie: "4 422 mAh — jusqu'à 29h",
      connectivite: "5G, Wi-Fi 6E, USB-C 3.0, Bluetooth 5.3",
      os: "iOS 17"
    },
    stock: 4,
    featured: false,
    images: [
      "assets/images/products/iphone15/iphone15promax-noir-1.jpg",
      "assets/images/products/iphone15/iphone15promax-noir-2.jpg",
      "assets/images/products/iphone15/iphone15promax-noir-3.jpg"
    ]
  },
  {
    name: "iPhone 15 Pro",
    model: "iPhone 15",
    variant: "pro",
    condition: "occasion",
    conditionGrade: "A",
    storage: "128 Go",
    color: "Titane blanc",
    priceOriginal: 1329,
    priceReduced: 979,
    description: "iPhone 15 Pro reconditionné Grade A. État quasi-neuf, batterie ≥ 88%. Titane blanc légèrement porté mais sans rayure visible. Certifié iStore. Garantie 6 mois.",
    specs: {
      ecran: "6,1\" OLED ProMotion 120 Hz",
      puce: "A17 Pro",
      appareilPhoto: "Triple 48 MP",
      batterie: "3 274 mAh — autonomie ≥ 88% origine",
      connectivite: "5G, Wi-Fi 6E, USB-C 3.0",
      os: "iOS 17"
    },
    stock: 5,
    featured: false,
    images: [
      "assets/images/products/iphone15/iphone15pro-blanc-occ-1.jpg",
      "assets/images/products/iphone15/iphone15pro-blanc-occ-2.jpg",
      "assets/images/products/iphone15/iphone15pro-blanc-occ-3.jpg"
    ]
  },

  // ─── iPhone 16 ───────────────────────────────────────────────
  {
    name: "iPhone 16",
    model: "iPhone 16",
    variant: "standard",
    condition: "neuf",
    conditionGrade: null,
    storage: "128 Go",
    color: "Ultramarine",
    priceOriginal: 1029,
    priceReduced: 979,
    description: "iPhone 16 avec bouton Appareil photo dédié, puce A18 et compatibilité Apple Intelligence. Dynamic Island, USB-C. Neuf, scellé, garantie Apple 1 an.",
    specs: {
      ecran: "6,1\" OLED Super Retina XDR",
      puce: "A18",
      appareilPhoto: "Double 48 MP + 12 MP",
      batterie: "3 561 mAh — jusqu'à 22h",
      connectivite: "5G, Wi-Fi 7, USB-C, Bluetooth 5.3",
      os: "iOS 18"
    },
    stock: 15,
    featured: true,
    images: [
      "assets/images/products/iphone16/iphone16-ultramarine-1.jpg",
      "assets/images/products/iphone16/iphone16-ultramarine-2.jpg",
      "assets/images/products/iphone16/iphone16-ultramarine-3.jpg"
    ]
  },
  {
    name: "iPhone 16 Pro",
    model: "iPhone 16",
    variant: "pro",
    condition: "neuf",
    conditionGrade: null,
    storage: "256 Go",
    color: "Titane désert",
    priceOriginal: 1479,
    priceReduced: 1389,
    description: "iPhone 16 Pro avec écran agrandi 6,3\", bouton Appareil photo, puce A18 Pro et Apple Intelligence. Titane désert exclusif. Neuf, garantie Apple 1 an.",
    specs: {
      ecran: "6,3\" OLED ProMotion 120 Hz",
      puce: "A18 Pro",
      appareilPhoto: "Triple 48 MP + 48 MP ultra grand-angle + 12 MP 5x",
      batterie: "3 582 mAh — jusqu'à 27h",
      connectivite: "5G, Wi-Fi 7, USB-C 3.0, Bluetooth 5.3",
      os: "iOS 18"
    },
    stock: 9,
    featured: true,
    images: [
      "assets/images/products/iphone16/iphone16pro-desert-1.jpg",
      "assets/images/products/iphone16/iphone16pro-desert-2.jpg",
      "assets/images/products/iphone16/iphone16pro-desert-3.jpg"
    ]
  },
  {
    name: "iPhone 16 Pro Max",
    model: "iPhone 16",
    variant: "pro-max",
    condition: "neuf",
    conditionGrade: null,
    storage: "256 Go",
    color: "Titane naturel",
    priceOriginal: 1629,
    priceReduced: 1529,
    description: "iPhone 16 Pro Max, le plus grand écran jamais produit sur un iPhone Pro (6,9\"). Puce A18 Pro, autonomie record 33h, téléobjectif 5x. Neuf, garantie Apple 1 an.",
    specs: {
      ecran: "6,9\" OLED ProMotion 120 Hz",
      puce: "A18 Pro",
      appareilPhoto: "Triple 48 MP + 48 MP + 12 MP 5x",
      batterie: "4 685 mAh — jusqu'à 33h",
      connectivite: "5G, Wi-Fi 7, USB-C 3.0, Bluetooth 5.3",
      os: "iOS 18"
    },
    stock: 6,
    featured: true,
    images: [
      "assets/images/products/iphone16/iphone16promax-naturel-1.jpg",
      "assets/images/products/iphone16/iphone16promax-naturel-2.jpg",
      "assets/images/products/iphone16/iphone16promax-naturel-3.jpg"
    ]
  },
  {
    name: "iPhone 16",
    model: "iPhone 16",
    variant: "standard",
    condition: "occasion",
    conditionGrade: "B",
    storage: "128 Go",
    color: "Noir",
    priceOriginal: 1029,
    priceReduced: 689,
    description: "iPhone 16 reconditionné Grade B. Quelques micro-rayures sur la coque, écran sans défaut. Batterie ≥ 82%. Toutes fonctionnalités opérationnelles. Garantie iStore 6 mois.",
    specs: {
      ecran: "6,1\" OLED Super Retina XDR",
      puce: "A18",
      appareilPhoto: "Double 48 MP",
      batterie: "3 561 mAh — autonomie ≥ 82% origine",
      connectivite: "5G, Wi-Fi 7, USB-C",
      os: "iOS 18"
    },
    stock: 3,
    featured: false,
    images: [
      "assets/images/products/iphone16/iphone16-noir-occ-1.jpg",
      "assets/images/products/iphone16/iphone16-noir-occ-2.jpg",
      "assets/images/products/iphone16/iphone16-noir-occ-3.jpg"
    ]
  },
  {
    name: "iPhone 16 Pro",
    model: "iPhone 16",
    variant: "pro",
    condition: "occasion",
    conditionGrade: "C",
    storage: "128 Go",
    color: "Titane noir",
    priceOriginal: 1479,
    priceReduced: 879,
    description: "iPhone 16 Pro reconditionné Grade C. Rayures visibles sur la coque (pas sur l'écran), batterie ≥ 75%. Parfaitement fonctionnel. Idéal pour petit budget. Garantie iStore 3 mois.",
    specs: {
      ecran: "6,3\" OLED ProMotion 120 Hz",
      puce: "A18 Pro",
      appareilPhoto: "Triple 48 MP",
      batterie: "3 582 mAh — autonomie ≥ 75% origine",
      connectivite: "5G, Wi-Fi 7, USB-C 3.0",
      os: "iOS 18"
    },
    stock: 2,
    featured: false,
    images: [
      "assets/images/products/iphone16/iphone16pro-noir-occ-1.jpg",
      "assets/images/products/iphone16/iphone16pro-noir-occ-2.jpg",
      "assets/images/products/iphone16/iphone16pro-noir-occ-3.jpg"
    ]
  },

  // ─── iPhone 17 ───────────────────────────────────────────────
  {
    name: "iPhone 17",
    model: "iPhone 17",
    variant: "standard",
    condition: "neuf",
    conditionGrade: null,
    storage: "128 Go",
    color: "Blanc",
    priceOriginal: 1099,
    priceReduced: 1049,
    description: "iPhone 17, dernière génération. Design affiné en aluminium et verre, puce A19, bouton Appareil photo 2e génération et Apple Intelligence avancée. Neuf, scellé, garantie Apple 1 an.",
    specs: {
      ecran: "6,1\" OLED ProMotion 120 Hz",
      puce: "A19",
      appareilPhoto: "Double 48 MP + 12 MP",
      batterie: "3 700 mAh — jusqu'à 24h",
      connectivite: "5G, Wi-Fi 7, USB-C 3.0, Bluetooth 5.4",
      os: "iOS 18"
    },
    stock: 20,
    featured: true,
    images: [
      "assets/images/products/iphone17/iphone17-blanc-1.jpg",
      "assets/images/products/iphone17/iphone17-blanc-2.jpg",
      "assets/images/products/iphone17/iphone17-blanc-3.jpg"
    ]
  },
  {
    name: "iPhone 17 Pro",
    model: "iPhone 17",
    variant: "pro",
    condition: "neuf",
    conditionGrade: null,
    storage: "256 Go",
    color: "Titane graphite",
    priceOriginal: 1549,
    priceReduced: 1459,
    description: "iPhone 17 Pro en titane graphite avec puce A19 Pro, capteur photo 50 MP nouvelle génération, téléobjectif 6x et autonomie améliorée. Le Pro ultime de 2025. Neuf, garanti 1 an.",
    specs: {
      ecran: "6,3\" OLED ProMotion 120 Hz — Always-On",
      puce: "A19 Pro",
      appareilPhoto: "Triple 50 MP + 48 MP + 12 MP 6x",
      batterie: "3 800 mAh — jusqu'à 28h",
      connectivite: "5G, Wi-Fi 7, USB-C 3.0, Bluetooth 5.4",
      os: "iOS 18"
    },
    stock: 11,
    featured: true,
    images: [
      "assets/images/products/iphone17/iphone17pro-graphite-1.jpg",
      "assets/images/products/iphone17/iphone17pro-graphite-2.jpg",
      "assets/images/products/iphone17/iphone17pro-graphite-3.jpg"
    ]
  },
  {
    name: "iPhone 17 Pro Max",
    model: "iPhone 17",
    variant: "pro-max",
    condition: "neuf",
    conditionGrade: null,
    storage: "512 Go",
    color: "Titane naturel",
    priceOriginal: 1779,
    priceReduced: 1679,
    description: "iPhone 17 Pro Max 512 Go — le fleuron absolu d'Apple en 2025. Écran 6,9\" ProMotion, puce A19 Pro, autonomie 35h, 6x optique, Apple Intelligence complète. Neuf, scellé, garantie Apple 1 an.",
    specs: {
      ecran: "6,9\" OLED ProMotion 120 Hz — Always-On",
      puce: "A19 Pro",
      appareilPhoto: "Triple 50 MP + 48 MP + 12 MP 6x + LiDAR",
      batterie: "4 900 mAh — jusqu'à 35h",
      connectivite: "5G, Wi-Fi 7, USB-C 3.0, Bluetooth 5.4",
      os: "iOS 18"
    },
    stock: 8,
    featured: true,
    images: [
      "assets/images/products/iphone17/iphone17promax-naturel-1.jpg",
      "assets/images/products/iphone17/iphone17promax-naturel-2.jpg",
      "assets/images/products/iphone17/iphone17promax-naturel-3.jpg"
    ]
  },
  {
    name: "iPhone 17 Pro Max",
    model: "iPhone 17",
    variant: "pro-max",
    condition: "neuf",
    conditionGrade: null,
    storage: "256 Go",
    color: "Titane désert",
    priceOriginal: 1679,
    priceReduced: 1579,
    description: "iPhone 17 Pro Max 256 Go en titane désert, coloris exclusif 2025. Puce A19 Pro, écran 6,9\", toutes les fonctionnalités Apple Intelligence. Neuf, garanti 1 an.",
    specs: {
      ecran: "6,9\" OLED ProMotion 120 Hz — Always-On",
      puce: "A19 Pro",
      appareilPhoto: "Triple 50 MP + 48 MP + 12 MP 6x + LiDAR",
      batterie: "4 900 mAh — jusqu'à 35h",
      connectivite: "5G, Wi-Fi 7, USB-C 3.0, Bluetooth 5.4",
      os: "iOS 18"
    },
    stock: 6,
    featured: false,
    images: [
      "assets/images/products/iphone17/iphone17promax-desert-1.jpg",
      "assets/images/products/iphone17/iphone17promax-desert-2.jpg",
      "assets/images/products/iphone17/iphone17promax-desert-3.jpg"
    ]
  }
];

module.exports = products;
