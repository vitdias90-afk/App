export type IphoneCatalogCategory = 'iPhone Lacrado' | 'iPhone Seminovo' | 'iPhone Vitrine' | 'iPhone CPO';

export interface IphoneInstallments {
  '10': number;
  '12': number;
  '18': number;
  '24': number;
}

export interface IphoneCatalogVariant {
  color: string;
  pix: number;
  payments: IphoneInstallments;
}

export interface IphoneCatalogItem {
  id: number;
  category: IphoneCatalogCategory;
  name: string;
  note: string;
  variants: IphoneCatalogVariant[];
  priceFrom: number;
  priceTo: number;
  featured: number;
  updated: string;
}

export const IPHONE_CATALOG_CATEGORIES: IphoneCatalogCategory[] = [
  'iPhone Lacrado',
  'iPhone Seminovo',
  'iPhone Vitrine',
  'iPhone CPO',
];

export const IPHONE_CATALOG_UPDATED = "08/10/2026";

export const IPHONE_CATALOG: IphoneCatalogItem[] = [
  {
    "id": 1,
    "category": "iPhone Lacrado",
    "name": "iPhone 18 Pro Max 256GB",
    "note": "",
    "variants": [
      {
        "color": "Branco",
        "pix": 9249.9,
        "payments": {
          "10": 1049.9,
          "12": 889.9,
          "18": 619.9,
          "24": 504.9
        }
      },
      {
        "color": "Prata",
        "pix": 9349.9,
        "payments": {
          "10": 1059.9,
          "12": 899.9,
          "18": 624.9,
          "24": 509.9
        }
      },
      {
        "color": "Preto",
        "pix": 9399.9,
        "payments": {
          "10": 1064.9,
          "12": 904.9,
          "18": 629.9,
          "24": 509.9
        }
      },
      {
        "color": "Azul Glacial",
        "pix": 9699.9,
        "payments": {
          "10": 1099.9,
          "12": 929.9,
          "18": 649.9,
          "24": 529.9
        }
      },
      {
        "color": "Burgundy",
        "pix": 10399.9,
        "payments": {
          "10": 1179.9,
          "12": 999.9,
          "18": 694.9,
          "24": 564.9
        }
      }
    ],
    "priceFrom": 9249.9,
    "priceTo": 10399.9,
    "featured": 100,
    "updated": "08/10/2026"
  },
  {
    "id": 2,
    "category": "iPhone Vitrine",
    "name": "iPhone 18 Pro Max 512GB",
    "note": "1 ano de Apple informado • sem caixa • confirmar cobertura",
    "variants": [
      {
        "color": "Azul",
        "pix": 10599.9,
        "payments": {
          "10": 1199.9,
          "12": 1019.9,
          "18": 709.9,
          "24": 574.9
        }
      }
    ],
    "priceFrom": 10599.9,
    "priceTo": 10599.9,
    "featured": 100,
    "updated": "08/10/2026"
  },
  {
    "id": 3,
    "category": "iPhone Lacrado",
    "name": "iPhone 18 Pro Max 512GB",
    "note": "",
    "variants": [
      {
        "color": "Preto",
        "pix": 10899.9,
        "payments": {
          "10": 1234.9,
          "12": 1044.9,
          "18": 729.9,
          "24": 594.9
        }
      },
      {
        "color": "Azul",
        "pix": 10949.9,
        "payments": {
          "10": 1239.9,
          "12": 1049.9,
          "18": 734.9,
          "24": 594.9
        }
      },
      {
        "color": "Azul Glacial",
        "pix": 11549.9,
        "payments": {
          "10": 1309.9,
          "12": 1109.9,
          "18": 774.9,
          "24": 629.9
        }
      },
      {
        "color": "Branco",
        "pix": 11899.9,
        "payments": {
          "10": 1344.9,
          "12": 1144.9,
          "18": 794.9,
          "24": 644.9
        }
      },
      {
        "color": "Prata",
        "pix": 11899.9,
        "payments": {
          "10": 1344.9,
          "12": 1144.9,
          "18": 794.9,
          "24": 644.9
        }
      },
      {
        "color": "Burgundy",
        "pix": 12849.9,
        "payments": {
          "10": 1454.9,
          "12": 1234.9,
          "18": 859.9,
          "24": 699.9
        }
      }
    ],
    "priceFrom": 10899.9,
    "priceTo": 12849.9,
    "featured": 100,
    "updated": "08/10/2026"
  },
  {
    "id": 4,
    "category": "iPhone Lacrado",
    "name": "iPhone 18 Pro Max 1TB",
    "note": "",
    "variants": [
      {
        "color": "Azul",
        "pix": 15949.9,
        "payments": {
          "10": 1804.9,
          "12": 1529.9,
          "18": 1064.9,
          "24": 864.9
        }
      },
      {
        "color": "Burgundy",
        "pix": 17299.9,
        "payments": {
          "10": 1954.9,
          "12": 1659.9,
          "18": 1154.9,
          "24": 939.9
        }
      },
      {
        "color": "Azul Glacial",
        "pix": 17349.9,
        "payments": {
          "10": 1964.9,
          "12": 1664.9,
          "18": 1159.9,
          "24": 939.9
        }
      },
      {
        "color": "Preto",
        "pix": 17549.9,
        "payments": {
          "10": 1984.9,
          "12": 1684.9,
          "18": 1174.9,
          "24": 954.9
        }
      }
    ],
    "priceFrom": 15949.9,
    "priceTo": 17549.9,
    "featured": 100,
    "updated": "08/10/2026"
  },
  {
    "id": 5,
    "category": "iPhone Lacrado",
    "name": "iPhone 18 Pro Max 2TB",
    "note": "",
    "variants": [
      {
        "color": "Azul",
        "pix": 19449.9,
        "payments": {
          "10": 2199.9,
          "12": 1864.9,
          "18": 1299.9,
          "24": 1054.9
        }
      },
      {
        "color": "Prata",
        "pix": 19449.9,
        "payments": {
          "10": 2199.9,
          "12": 1864.9,
          "18": 1299.9,
          "24": 1054.9
        }
      },
      {
        "color": "Preto",
        "pix": 19649.9,
        "payments": {
          "10": 2224.9,
          "12": 1884.9,
          "18": 1314.9,
          "24": 1064.9
        }
      },
      {
        "color": "Azul Glacial",
        "pix": 19949.9,
        "payments": {
          "10": 2254.9,
          "12": 1914.9,
          "18": 1334.9,
          "24": 1084.9
        }
      },
      {
        "color": "Burgundy",
        "pix": 20849.9,
        "payments": {
          "10": 2359.9,
          "12": 1999.9,
          "18": 1394.9,
          "24": 1129.9
        }
      }
    ],
    "priceFrom": 19449.9,
    "priceTo": 20849.9,
    "featured": 100,
    "updated": "08/10/2026"
  },
  {
    "id": 6,
    "category": "iPhone Lacrado",
    "name": "iPhone 18 Pro 256GB",
    "note": "",
    "variants": [
      {
        "color": "Azul",
        "pix": 7999.9,
        "payments": {
          "10": 904.9,
          "12": 769.9,
          "18": 534.9,
          "24": 434.9
        }
      },
      {
        "color": "Branco",
        "pix": 7999.9,
        "payments": {
          "10": 904.9,
          "12": 769.9,
          "18": 534.9,
          "24": 434.9
        }
      },
      {
        "color": "Azul Glacial",
        "pix": 8149.9,
        "payments": {
          "10": 924.9,
          "12": 784.9,
          "18": 544.9,
          "24": 444.9
        }
      },
      {
        "color": "Prata",
        "pix": 8149.9,
        "payments": {
          "10": 924.9,
          "12": 784.9,
          "18": 544.9,
          "24": 444.9
        }
      },
      {
        "color": "Preto",
        "pix": 8149.9,
        "payments": {
          "10": 924.9,
          "12": 784.9,
          "18": 544.9,
          "24": 444.9
        }
      },
      {
        "color": "Burgundy",
        "pix": 8849.9,
        "payments": {
          "10": 1004.9,
          "12": 849.9,
          "18": 594.9,
          "24": 479.9
        }
      }
    ],
    "priceFrom": 7999.9,
    "priceTo": 8849.9,
    "featured": 95,
    "updated": "08/10/2026"
  },
  {
    "id": 7,
    "category": "iPhone Lacrado",
    "name": "iPhone 18 Pro 512GB",
    "note": "",
    "variants": [
      {
        "color": "Azul Glacial",
        "pix": 10449.9,
        "payments": {
          "10": 1184.9,
          "12": 1004.9,
          "18": 699.9,
          "24": 569.9
        }
      },
      {
        "color": "Preto",
        "pix": 10599.9,
        "payments": {
          "10": 1199.9,
          "12": 1019.9,
          "18": 709.9,
          "24": 574.9
        }
      },
      {
        "color": "Burgundy",
        "pix": 10949.9,
        "payments": {
          "10": 1239.9,
          "12": 1049.9,
          "18": 734.9,
          "24": 594.9
        }
      }
    ],
    "priceFrom": 10449.9,
    "priceTo": 10949.9,
    "featured": 95,
    "updated": "08/10/2026"
  },
  {
    "id": 8,
    "category": "iPhone Lacrado",
    "name": "iPhone 18 Pro 1TB",
    "note": "",
    "variants": [
      {
        "color": "Azul",
        "pix": 14849.9,
        "payments": {
          "10": 1679.9,
          "12": 1424.9,
          "18": 994.9,
          "24": 804.9
        }
      },
      {
        "color": "Preto",
        "pix": 14849.9,
        "payments": {
          "10": 1679.9,
          "12": 1424.9,
          "18": 994.9,
          "24": 804.9
        }
      },
      {
        "color": "Burgundy",
        "pix": 15299.9,
        "payments": {
          "10": 1729.9,
          "12": 1469.9,
          "18": 1024.9,
          "24": 829.9
        }
      }
    ],
    "priceFrom": 14849.9,
    "priceTo": 15299.9,
    "featured": 95,
    "updated": "08/10/2026"
  },
  {
    "id": 9,
    "category": "iPhone Lacrado",
    "name": "iPhone 17 Pro Max 256GB",
    "note": "",
    "variants": [
      {
        "color": "Laranja",
        "pix": 7399.9,
        "payments": {
          "10": 839.9,
          "12": 709.9,
          "18": 494.9,
          "24": 404.9
        }
      },
      {
        "color": "Azul",
        "pix": 7549.9,
        "payments": {
          "10": 854.9,
          "12": 724.9,
          "18": 504.9,
          "24": 409.9
        }
      },
      {
        "color": "Prata",
        "pix": 8049.9,
        "payments": {
          "10": 909.9,
          "12": 774.9,
          "18": 539.9,
          "24": 439.9
        }
      }
    ],
    "priceFrom": 7399.9,
    "priceTo": 8049.9,
    "featured": 90,
    "updated": "08/10/2026"
  },
  {
    "id": 10,
    "category": "iPhone Seminovo",
    "name": "iPhone 17 Pro Max 256GB",
    "note": "AS-IS • 100% bateria • não ativado conforme fornecedor",
    "variants": [
      {
        "color": "Azul",
        "pix": 7449.9,
        "payments": {
          "10": 844.9,
          "12": 714.9,
          "18": 499.9,
          "24": 404.9
        }
      },
      {
        "color": "Laranja",
        "pix": 7449.9,
        "payments": {
          "10": 844.9,
          "12": 714.9,
          "18": 499.9,
          "24": 404.9
        }
      }
    ],
    "priceFrom": 7449.9,
    "priceTo": 7449.9,
    "featured": 90,
    "updated": "08/10/2026"
  },
  {
    "id": 11,
    "category": "iPhone Seminovo",
    "name": "iPhone 17 Pro Max 512GB",
    "note": "100% bateria • não ativado conforme fornecedor",
    "variants": [
      {
        "color": "Laranja",
        "pix": 8199.9,
        "payments": {
          "10": 929.9,
          "12": 789.9,
          "18": 549.9,
          "24": 444.9
        }
      },
      {
        "color": "Azul",
        "pix": 8299.9,
        "payments": {
          "10": 939.9,
          "12": 799.9,
          "18": 554.9,
          "24": 449.9
        }
      }
    ],
    "priceFrom": 8199.9,
    "priceTo": 8299.9,
    "featured": 90,
    "updated": "08/10/2026"
  },
  {
    "id": 12,
    "category": "iPhone Lacrado",
    "name": "iPhone 17 Pro Max 512GB",
    "note": "",
    "variants": [
      {
        "color": "Prata",
        "pix": 8999.9,
        "payments": {
          "10": 1019.9,
          "12": 864.9,
          "18": 604.9,
          "24": 489.9
        }
      },
      {
        "color": "Azul",
        "pix": 9099.9,
        "payments": {
          "10": 1029.9,
          "12": 874.9,
          "18": 609.9,
          "24": 494.9
        }
      },
      {
        "color": "Laranja",
        "pix": 9099.9,
        "payments": {
          "10": 1029.9,
          "12": 874.9,
          "18": 609.9,
          "24": 494.9
        }
      }
    ],
    "priceFrom": 8999.9,
    "priceTo": 9099.9,
    "featured": 90,
    "updated": "08/10/2026"
  },
  {
    "id": 13,
    "category": "iPhone Lacrado",
    "name": "iPhone 17 Pro Max 1TB",
    "note": "",
    "variants": [
      {
        "color": "Prata",
        "pix": 10899.9,
        "payments": {
          "10": 1234.9,
          "12": 1044.9,
          "18": 729.9,
          "24": 594.9
        }
      },
      {
        "color": "Laranja",
        "pix": 11549.9,
        "payments": {
          "10": 1309.9,
          "12": 1109.9,
          "18": 774.9,
          "24": 629.9
        }
      }
    ],
    "priceFrom": 10899.9,
    "priceTo": 11549.9,
    "featured": 90,
    "updated": "08/10/2026"
  },
  {
    "id": 14,
    "category": "iPhone Lacrado",
    "name": "iPhone 17 Pro Max 2TB",
    "note": "",
    "variants": [
      {
        "color": "Laranja",
        "pix": 12599.9,
        "payments": {
          "10": 1424.9,
          "12": 1209.9,
          "18": 844.9,
          "24": 684.9
        }
      }
    ],
    "priceFrom": 12599.9,
    "priceTo": 12599.9,
    "featured": 90,
    "updated": "08/10/2026"
  },
  {
    "id": 15,
    "category": "iPhone Seminovo",
    "name": "iPhone 17 Pro 256GB",
    "note": "100% bateria • não ativado conforme fornecedor • Seminovo americano",
    "variants": [
      {
        "color": "Laranja",
        "pix": 6899.9,
        "payments": {
          "10": 779.9,
          "12": 664.9,
          "18": 464.9,
          "24": 374.9
        }
      },
      {
        "color": "Azul",
        "pix": 6949.9,
        "payments": {
          "10": 789.9,
          "12": 669.9,
          "18": 464.9,
          "24": 379.9
        }
      },
      {
        "color": "Branco",
        "pix": 7099.9,
        "payments": {
          "10": 804.9,
          "12": 684.9,
          "18": 474.9,
          "24": 384.9
        }
      }
    ],
    "priceFrom": 6899.9,
    "priceTo": 7099.9,
    "featured": 85,
    "updated": "08/10/2026"
  },
  {
    "id": 16,
    "category": "iPhone Lacrado",
    "name": "iPhone 17 Pro 256GB",
    "note": "",
    "variants": [
      {
        "color": "Laranja",
        "pix": 7099.9,
        "payments": {
          "10": 804.9,
          "12": 684.9,
          "18": 474.9,
          "24": 384.9
        }
      },
      {
        "color": "Azul",
        "pix": 7249.9,
        "payments": {
          "10": 819.9,
          "12": 694.9,
          "18": 484.9,
          "24": 394.9
        }
      },
      {
        "color": "Prata",
        "pix": 7249.9,
        "payments": {
          "10": 819.9,
          "12": 694.9,
          "18": 484.9,
          "24": 394.9
        }
      }
    ],
    "priceFrom": 7099.9,
    "priceTo": 7249.9,
    "featured": 85,
    "updated": "08/10/2026"
  },
  {
    "id": 17,
    "category": "iPhone Lacrado",
    "name": "iPhone 17 Pro 512GB",
    "note": "",
    "variants": [
      {
        "color": "Laranja",
        "pix": 8799.9,
        "payments": {
          "10": 994.9,
          "12": 844.9,
          "18": 589.9,
          "24": 479.9
        }
      },
      {
        "color": "Prata",
        "pix": 8849.9,
        "payments": {
          "10": 1004.9,
          "12": 849.9,
          "18": 594.9,
          "24": 479.9
        }
      },
      {
        "color": "Azul",
        "pix": 9099.9,
        "payments": {
          "10": 1029.9,
          "12": 874.9,
          "18": 609.9,
          "24": 494.9
        }
      }
    ],
    "priceFrom": 8799.9,
    "priceTo": 9099.9,
    "featured": 85,
    "updated": "08/10/2026"
  },
  {
    "id": 18,
    "category": "iPhone Lacrado",
    "name": "iPhone 17 Pro 1TB",
    "note": "",
    "variants": [
      {
        "color": "Laranja",
        "pix": 9949.9,
        "payments": {
          "10": 1124.9,
          "12": 954.9,
          "18": 664.9,
          "24": 539.9
        }
      }
    ],
    "priceFrom": 9949.9,
    "priceTo": 9949.9,
    "featured": 85,
    "updated": "08/10/2026"
  },
  {
    "id": 19,
    "category": "iPhone Lacrado",
    "name": "iPhone 17e 256GB",
    "note": "",
    "variants": [
      {
        "color": "Branco",
        "pix": 3999.9,
        "payments": {
          "10": 454.9,
          "12": 384.9,
          "18": 269.9,
          "24": 219.9
        }
      },
      {
        "color": "Rosa",
        "pix": 3999.9,
        "payments": {
          "10": 454.9,
          "12": 384.9,
          "18": 269.9,
          "24": 219.9
        }
      },
      {
        "color": "Preto",
        "pix": 4049.9,
        "payments": {
          "10": 459.9,
          "12": 389.9,
          "18": 274.9,
          "24": 219.9
        }
      }
    ],
    "priceFrom": 3999.9,
    "priceTo": 4049.9,
    "featured": 75,
    "updated": "08/10/2026"
  },
  {
    "id": 20,
    "category": "iPhone Lacrado",
    "name": "iPhone 17e 512GB",
    "note": "",
    "variants": [
      {
        "color": "Branco",
        "pix": 4949.9,
        "payments": {
          "10": 559.9,
          "12": 474.9,
          "18": 334.9,
          "24": 269.9
        }
      },
      {
        "color": "Preto",
        "pix": 4949.9,
        "payments": {
          "10": 559.9,
          "12": 474.9,
          "18": 334.9,
          "24": 269.9
        }
      },
      {
        "color": "Rosa",
        "pix": 4949.9,
        "payments": {
          "10": 559.9,
          "12": 474.9,
          "18": 334.9,
          "24": 269.9
        }
      }
    ],
    "priceFrom": 4949.9,
    "priceTo": 4949.9,
    "featured": 75,
    "updated": "08/10/2026"
  },
  {
    "id": 21,
    "category": "iPhone Lacrado",
    "name": "iPhone 17 Air 256GB",
    "note": "",
    "variants": [
      {
        "color": "Azul Céu",
        "pix": 5499.9,
        "payments": {
          "10": 624.9,
          "12": 529.9,
          "18": 369.9,
          "24": 299.9
        }
      },
      {
        "color": "Dourado Claro",
        "pix": 5499.9,
        "payments": {
          "10": 624.9,
          "12": 529.9,
          "18": 369.9,
          "24": 299.9
        }
      },
      {
        "color": "Preto",
        "pix": 5549.9,
        "payments": {
          "10": 629.9,
          "12": 534.9,
          "18": 374.9,
          "24": 304.9
        }
      },
      {
        "color": "Preto Espacial",
        "pix": 5699.9,
        "payments": {
          "10": 644.9,
          "12": 549.9,
          "18": 384.9,
          "24": 309.9
        }
      },
      {
        "color": "Branco Nuvem",
        "pix": 5749.9,
        "payments": {
          "10": 649.9,
          "12": 554.9,
          "18": 384.9,
          "24": 314.9
        }
      }
    ],
    "priceFrom": 5499.9,
    "priceTo": 5749.9,
    "featured": 75,
    "updated": "08/10/2026"
  },
  {
    "id": 22,
    "category": "iPhone Lacrado",
    "name": "iPhone 17 256GB",
    "note": "",
    "variants": [
      {
        "color": "Sage",
        "pix": 5749.9,
        "payments": {
          "10": 649.9,
          "12": 554.9,
          "18": 384.9,
          "24": 314.9
        }
      },
      {
        "color": "Verde",
        "pix": 5749.9,
        "payments": {
          "10": 649.9,
          "12": 554.9,
          "18": 384.9,
          "24": 314.9
        }
      },
      {
        "color": "Mist Blue",
        "pix": 5799.9,
        "payments": {
          "10": 659.9,
          "12": 559.9,
          "18": 389.9,
          "24": 314.9
        }
      },
      {
        "color": "Lavanda",
        "pix": 5899.9,
        "payments": {
          "10": 669.9,
          "12": 569.9,
          "18": 394.9,
          "24": 319.9
        }
      },
      {
        "color": "Preto",
        "pix": 5899.9,
        "payments": {
          "10": 669.9,
          "12": 569.9,
          "18": 394.9,
          "24": 319.9
        }
      },
      {
        "color": "Roxo",
        "pix": 5899.9,
        "payments": {
          "10": 669.9,
          "12": 569.9,
          "18": 394.9,
          "24": 319.9
        }
      },
      {
        "color": "Branco",
        "pix": 5949.9,
        "payments": {
          "10": 674.9,
          "12": 574.9,
          "18": 399.9,
          "24": 324.9
        }
      }
    ],
    "priceFrom": 5749.9,
    "priceTo": 5949.9,
    "featured": 75,
    "updated": "08/10/2026"
  },
  {
    "id": 23,
    "category": "iPhone Lacrado",
    "name": "iPhone 17 Air 512GB",
    "note": "",
    "variants": [
      {
        "color": "Branco Nuvem",
        "pix": 6649.9,
        "payments": {
          "10": 754.9,
          "12": 639.9,
          "18": 444.9,
          "24": 364.9
        }
      },
      {
        "color": "Dourado Claro",
        "pix": 6649.9,
        "payments": {
          "10": 754.9,
          "12": 639.9,
          "18": 444.9,
          "24": 364.9
        }
      },
      {
        "color": "Azul Céu",
        "pix": 6849.9,
        "payments": {
          "10": 774.9,
          "12": 659.9,
          "18": 459.9,
          "24": 374.9
        }
      },
      {
        "color": "Preto Espacial",
        "pix": 6899.9,
        "payments": {
          "10": 779.9,
          "12": 664.9,
          "18": 464.9,
          "24": 374.9
        }
      }
    ],
    "priceFrom": 6649.9,
    "priceTo": 6899.9,
    "featured": 75,
    "updated": "08/10/2026"
  },
  {
    "id": 24,
    "category": "iPhone Lacrado",
    "name": "iPhone 17 Air 1TB",
    "note": "",
    "variants": [
      {
        "color": "Dourado Claro",
        "pix": 7599.9,
        "payments": {
          "10": 859.9,
          "12": 729.9,
          "18": 509.9,
          "24": 414.9
        }
      },
      {
        "color": "Preto Espacial",
        "pix": 7699.9,
        "payments": {
          "10": 874.9,
          "12": 739.9,
          "18": 514.9,
          "24": 419.9
        }
      },
      {
        "color": "Azul Céu",
        "pix": 8199.9,
        "payments": {
          "10": 929.9,
          "12": 789.9,
          "18": 549.9,
          "24": 444.9
        }
      },
      {
        "color": "Branco Nuvem",
        "pix": 8249.9,
        "payments": {
          "10": 934.9,
          "12": 794.9,
          "18": 554.9,
          "24": 449.9
        }
      }
    ],
    "priceFrom": 7599.9,
    "priceTo": 8249.9,
    "featured": 75,
    "updated": "08/10/2026"
  },
  {
    "id": 25,
    "category": "iPhone Seminovo",
    "name": "iPhone 12 128GB",
    "note": "Seminovo • condição, saúde da bateria e disponibilidade sujeitas à confirmação",
    "variants": [
      {
        "color": "Branco",
        "pix": 1699.9,
        "payments": {
          "10": 194.9,
          "12": 164.9,
          "18": 114.9,
          "24": 94.9
        }
      },
      {
        "color": "Preto",
        "pix": 1699.9,
        "payments": {
          "10": 194.9,
          "12": 164.9,
          "18": 114.9,
          "24": 94.9
        }
      },
      {
        "color": "Verde",
        "pix": 1699.9,
        "payments": {
          "10": 194.9,
          "12": 164.9,
          "18": 114.9,
          "24": 94.9
        }
      }
    ],
    "priceFrom": 1699.9,
    "priceTo": 1699.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 26,
    "category": "iPhone Vitrine",
    "name": "iPhone 12 128GB",
    "note": "100% de bateria informado • somente aparelho",
    "variants": [
      {
        "color": "Branco",
        "pix": 1699.9,
        "payments": {
          "10": 194.9,
          "12": 164.9,
          "18": 114.9,
          "24": 94.9
        }
      },
      {
        "color": "Preto",
        "pix": 1699.9,
        "payments": {
          "10": 194.9,
          "12": 164.9,
          "18": 114.9,
          "24": 94.9
        }
      }
    ],
    "priceFrom": 1699.9,
    "priceTo": 1699.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 27,
    "category": "iPhone Seminovo",
    "name": "iPhone 12 Pro 128GB",
    "note": "Seminovo • condição, saúde da bateria e disponibilidade sujeitas à confirmação",
    "variants": [
      {
        "color": "Branco",
        "pix": 1949.9,
        "payments": {
          "10": 224.9,
          "12": 189.9,
          "18": 134.9,
          "24": 109.9
        }
      },
      {
        "color": "Dourado",
        "pix": 1949.9,
        "payments": {
          "10": 224.9,
          "12": 189.9,
          "18": 134.9,
          "24": 109.9
        }
      },
      {
        "color": "Preto",
        "pix": 1949.9,
        "payments": {
          "10": 224.9,
          "12": 189.9,
          "18": 134.9,
          "24": 109.9
        }
      }
    ],
    "priceFrom": 1949.9,
    "priceTo": 1949.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 28,
    "category": "iPhone Vitrine",
    "name": "iPhone 13 128GB",
    "note": "100% de bateria informado • somente aparelho",
    "variants": [
      {
        "color": "Branco",
        "pix": 1999.9,
        "payments": {
          "10": 229.9,
          "12": 194.9,
          "18": 134.9,
          "24": 109.9
        }
      },
      {
        "color": "Rosa",
        "pix": 1999.9,
        "payments": {
          "10": 229.9,
          "12": 194.9,
          "18": 134.9,
          "24": 109.9
        }
      }
    ],
    "priceFrom": 1999.9,
    "priceTo": 1999.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 29,
    "category": "iPhone Seminovo",
    "name": "iPhone 13 128GB",
    "note": "Seminovo • condição, saúde da bateria e disponibilidade sujeitas à confirmação",
    "variants": [
      {
        "color": "Azul",
        "pix": 2099.9,
        "payments": {
          "10": 239.9,
          "12": 204.9,
          "18": 144.9,
          "24": 114.9
        }
      },
      {
        "color": "Branco",
        "pix": 2099.9,
        "payments": {
          "10": 239.9,
          "12": 204.9,
          "18": 144.9,
          "24": 114.9
        }
      },
      {
        "color": "Preto",
        "pix": 2099.9,
        "payments": {
          "10": 239.9,
          "12": 204.9,
          "18": 144.9,
          "24": 114.9
        }
      },
      {
        "color": "Vermelho",
        "pix": 2099.9,
        "payments": {
          "10": 239.9,
          "12": 204.9,
          "18": 144.9,
          "24": 114.9
        }
      },
      {
        "color": "Rosa",
        "pix": 2149.9,
        "payments": {
          "10": 244.9,
          "12": 209.9,
          "18": 144.9,
          "24": 119.9
        }
      }
    ],
    "priceFrom": 2099.9,
    "priceTo": 2149.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 30,
    "category": "iPhone Seminovo",
    "name": "iPhone 13 256GB",
    "note": "Seminovo • condição, saúde da bateria e disponibilidade sujeitas à confirmação",
    "variants": [
      {
        "color": "Azul",
        "pix": 2149.9,
        "payments": {
          "10": 244.9,
          "12": 209.9,
          "18": 144.9,
          "24": 119.9
        }
      },
      {
        "color": "Preto",
        "pix": 2149.9,
        "payments": {
          "10": 244.9,
          "12": 209.9,
          "18": 144.9,
          "24": 119.9
        }
      },
      {
        "color": "Todas As Cores",
        "pix": 2249.9,
        "payments": {
          "10": 254.9,
          "12": 219.9,
          "18": 154.9,
          "24": 124.9
        }
      }
    ],
    "priceFrom": 2149.9,
    "priceTo": 2249.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 31,
    "category": "iPhone Seminovo",
    "name": "iPhone 14 128GB",
    "note": "Seminovo • condição, saúde da bateria e disponibilidade sujeitas à confirmação",
    "variants": [
      {
        "color": "Preto",
        "pix": 2149.9,
        "payments": {
          "10": 244.9,
          "12": 209.9,
          "18": 144.9,
          "24": 119.9
        }
      },
      {
        "color": "Vermelho",
        "pix": 2149.9,
        "payments": {
          "10": 244.9,
          "12": 209.9,
          "18": 144.9,
          "24": 119.9
        }
      },
      {
        "color": "Azul",
        "pix": 2249.9,
        "payments": {
          "10": 254.9,
          "12": 219.9,
          "18": 154.9,
          "24": 124.9
        }
      },
      {
        "color": "Branco",
        "pix": 2249.9,
        "payments": {
          "10": 254.9,
          "12": 219.9,
          "18": 154.9,
          "24": 124.9
        }
      },
      {
        "color": "Lilás",
        "pix": 2249.9,
        "payments": {
          "10": 254.9,
          "12": 219.9,
          "18": 154.9,
          "24": 124.9
        }
      }
    ],
    "priceFrom": 2149.9,
    "priceTo": 2249.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 32,
    "category": "iPhone Seminovo",
    "name": "iPhone 12 Pro Max 128GB",
    "note": "Seminovo • condição, saúde da bateria e disponibilidade sujeitas à confirmação",
    "variants": [
      {
        "color": "Branco",
        "pix": 2249.9,
        "payments": {
          "10": 254.9,
          "12": 219.9,
          "18": 154.9,
          "24": 124.9
        }
      },
      {
        "color": "Dourado",
        "pix": 2249.9,
        "payments": {
          "10": 254.9,
          "12": 219.9,
          "18": 154.9,
          "24": 124.9
        }
      }
    ],
    "priceFrom": 2249.9,
    "priceTo": 2249.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 33,
    "category": "iPhone Seminovo",
    "name": "iPhone 14 256GB",
    "note": "Seminovo • condição, saúde da bateria e disponibilidade sujeitas à confirmação",
    "variants": [
      {
        "color": "Todas As Cores",
        "pix": 2349.9,
        "payments": {
          "10": 269.9,
          "12": 229.9,
          "18": 159.9,
          "24": 129.9
        }
      }
    ],
    "priceFrom": 2349.9,
    "priceTo": 2349.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 34,
    "category": "iPhone Seminovo",
    "name": "iPhone 14 Plus 128GB",
    "note": "Seminovo • condição, saúde da bateria e disponibilidade sujeitas à confirmação",
    "variants": [
      {
        "color": "Lilás",
        "pix": 2499.9,
        "payments": {
          "10": 284.9,
          "12": 239.9,
          "18": 169.9,
          "24": 139.9
        }
      },
      {
        "color": "Preto",
        "pix": 2499.9,
        "payments": {
          "10": 284.9,
          "12": 239.9,
          "18": 169.9,
          "24": 139.9
        }
      },
      {
        "color": "Vermelho",
        "pix": 2499.9,
        "payments": {
          "10": 284.9,
          "12": 239.9,
          "18": 169.9,
          "24": 139.9
        }
      }
    ],
    "priceFrom": 2499.9,
    "priceTo": 2499.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 35,
    "category": "iPhone Seminovo",
    "name": "iPhone 13 Pro 128GB",
    "note": "Seminovo • condição, saúde da bateria e disponibilidade sujeitas à confirmação",
    "variants": [
      {
        "color": "Branco",
        "pix": 2599.9,
        "payments": {
          "10": 294.9,
          "12": 249.9,
          "18": 174.9,
          "24": 144.9
        }
      },
      {
        "color": "Dourado",
        "pix": 2599.9,
        "payments": {
          "10": 294.9,
          "12": 249.9,
          "18": 174.9,
          "24": 144.9
        }
      },
      {
        "color": "Prata",
        "pix": 2599.9,
        "payments": {
          "10": 294.9,
          "12": 249.9,
          "18": 174.9,
          "24": 144.9
        }
      }
    ],
    "priceFrom": 2599.9,
    "priceTo": 2599.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 36,
    "category": "iPhone Vitrine",
    "name": "iPhone 13 Pro 128GB",
    "note": "100% de bateria informado • somente aparelho",
    "variants": [
      {
        "color": "Prata",
        "pix": 2699.9,
        "payments": {
          "10": 309.9,
          "12": 259.9,
          "18": 184.9,
          "24": 149.9
        }
      }
    ],
    "priceFrom": 2699.9,
    "priceTo": 2699.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 37,
    "category": "iPhone Seminovo",
    "name": "iPhone 13 Pro 256GB",
    "note": "Seminovo • condição, saúde da bateria e disponibilidade sujeitas à confirmação",
    "variants": [
      {
        "color": "Azul",
        "pix": 2799.9,
        "payments": {
          "10": 319.9,
          "12": 269.9,
          "18": 189.9,
          "24": 154.9
        }
      },
      {
        "color": "Preto",
        "pix": 2799.9,
        "payments": {
          "10": 319.9,
          "12": 269.9,
          "18": 189.9,
          "24": 154.9
        }
      },
      {
        "color": "Dourado",
        "pix": 2849.9,
        "payments": {
          "10": 324.9,
          "12": 274.9,
          "18": 194.9,
          "24": 154.9
        }
      },
      {
        "color": "Prata",
        "pix": 2849.9,
        "payments": {
          "10": 324.9,
          "12": 274.9,
          "18": 194.9,
          "24": 154.9
        }
      }
    ],
    "priceFrom": 2799.9,
    "priceTo": 2849.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 38,
    "category": "iPhone Vitrine",
    "name": "iPhone 13 Pro 256GB",
    "note": "100% de bateria informado • somente aparelho",
    "variants": [
      {
        "color": "Dourado",
        "pix": 2799.9,
        "payments": {
          "10": 319.9,
          "12": 269.9,
          "18": 189.9,
          "24": 154.9
        }
      },
      {
        "color": "Prata",
        "pix": 2799.9,
        "payments": {
          "10": 319.9,
          "12": 269.9,
          "18": 189.9,
          "24": 154.9
        }
      },
      {
        "color": "Preto",
        "pix": 2799.9,
        "payments": {
          "10": 319.9,
          "12": 269.9,
          "18": 189.9,
          "24": 154.9
        }
      }
    ],
    "priceFrom": 2799.9,
    "priceTo": 2799.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 39,
    "category": "iPhone Vitrine",
    "name": "iPhone 13 Pro Max 128GB",
    "note": "100% de bateria informado • somente aparelho",
    "variants": [
      {
        "color": "Dourado",
        "pix": 2899.9,
        "payments": {
          "10": 329.9,
          "12": 279.9,
          "18": 194.9,
          "24": 159.9
        }
      }
    ],
    "priceFrom": 2899.9,
    "priceTo": 2899.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 40,
    "category": "iPhone Seminovo",
    "name": "iPhone 15 128GB",
    "note": "Seminovo • condição, saúde da bateria e disponibilidade sujeitas à confirmação",
    "variants": [
      {
        "color": "Amarelo",
        "pix": 2899.9,
        "payments": {
          "10": 329.9,
          "12": 279.9,
          "18": 194.9,
          "24": 159.9
        }
      },
      {
        "color": "Verde",
        "pix": 2899.9,
        "payments": {
          "10": 329.9,
          "12": 279.9,
          "18": 194.9,
          "24": 159.9
        }
      },
      {
        "color": "Azul",
        "pix": 2949.9,
        "payments": {
          "10": 334.9,
          "12": 284.9,
          "18": 199.9,
          "24": 159.9
        }
      },
      {
        "color": "Preto",
        "pix": 2949.9,
        "payments": {
          "10": 334.9,
          "12": 284.9,
          "18": 199.9,
          "24": 159.9
        }
      },
      {
        "color": "Rosa",
        "pix": 2949.9,
        "payments": {
          "10": 334.9,
          "12": 284.9,
          "18": 199.9,
          "24": 159.9
        }
      }
    ],
    "priceFrom": 2899.9,
    "priceTo": 2949.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 41,
    "category": "iPhone Seminovo",
    "name": "iPhone 13 Pro Max 128GB",
    "note": "Seminovo • condição, saúde da bateria e disponibilidade sujeitas à confirmação",
    "variants": [
      {
        "color": "Verde",
        "pix": 2949.9,
        "payments": {
          "10": 334.9,
          "12": 284.9,
          "18": 199.9,
          "24": 159.9
        }
      },
      {
        "color": "Dourado",
        "pix": 3149.9,
        "payments": {
          "10": 359.9,
          "12": 304.9,
          "18": 214.9,
          "24": 174.9
        }
      },
      {
        "color": "Preto",
        "pix": 3149.9,
        "payments": {
          "10": 359.9,
          "12": 304.9,
          "18": 214.9,
          "24": 174.9
        }
      },
      {
        "color": "Roxo",
        "pix": 3149.9,
        "payments": {
          "10": 359.9,
          "12": 304.9,
          "18": 214.9,
          "24": 174.9
        }
      }
    ],
    "priceFrom": 2949.9,
    "priceTo": 3149.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 42,
    "category": "iPhone Seminovo",
    "name": "iPhone 16e 128GB",
    "note": "Seminovo • condição, saúde da bateria e disponibilidade sujeitas à confirmação",
    "variants": [
      {
        "color": "Preto",
        "pix": 2949.9,
        "payments": {
          "10": 334.9,
          "12": 284.9,
          "18": 199.9,
          "24": 159.9
        }
      }
    ],
    "priceFrom": 2949.9,
    "priceTo": 2949.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 43,
    "category": "iPhone Seminovo",
    "name": "iPhone 14 Pro 128GB",
    "note": "Seminovo • condição, saúde da bateria e disponibilidade sujeitas à confirmação",
    "variants": [
      {
        "color": "Branco",
        "pix": 3049.9,
        "payments": {
          "10": 344.9,
          "12": 294.9,
          "18": 204.9,
          "24": 169.9
        }
      },
      {
        "color": "Dourado",
        "pix": 3049.9,
        "payments": {
          "10": 344.9,
          "12": 294.9,
          "18": 204.9,
          "24": 169.9
        }
      },
      {
        "color": "Preto",
        "pix": 3049.9,
        "payments": {
          "10": 344.9,
          "12": 294.9,
          "18": 204.9,
          "24": 169.9
        }
      },
      {
        "color": "Roxo",
        "pix": 3049.9,
        "payments": {
          "10": 344.9,
          "12": 294.9,
          "18": 204.9,
          "24": 169.9
        }
      }
    ],
    "priceFrom": 3049.9,
    "priceTo": 3049.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 44,
    "category": "iPhone Seminovo",
    "name": "iPhone 15 Plus 128GB",
    "note": "Seminovo • condição, saúde da bateria e disponibilidade sujeitas à confirmação",
    "variants": [
      {
        "color": "Amarelo",
        "pix": 3099.9,
        "payments": {
          "10": 354.9,
          "12": 299.9,
          "18": 209.9,
          "24": 169.9
        }
      },
      {
        "color": "Azul",
        "pix": 3099.9,
        "payments": {
          "10": 354.9,
          "12": 299.9,
          "18": 209.9,
          "24": 169.9
        }
      },
      {
        "color": "Preto",
        "pix": 3099.9,
        "payments": {
          "10": 354.9,
          "12": 299.9,
          "18": 209.9,
          "24": 169.9
        }
      },
      {
        "color": "Rosa",
        "pix": 3099.9,
        "payments": {
          "10": 354.9,
          "12": 299.9,
          "18": 209.9,
          "24": 169.9
        }
      }
    ],
    "priceFrom": 3099.9,
    "priceTo": 3099.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 45,
    "category": "iPhone CPO",
    "name": "iPhone 13 128GB",
    "note": "CPO • confira a origem e a cobertura de garantia antes da compra",
    "variants": [
      {
        "color": "Preto",
        "pix": 3149.9,
        "payments": {
          "10": 359.9,
          "12": 304.9,
          "18": 214.9,
          "24": 174.9
        }
      },
      {
        "color": "Branco",
        "pix": 3399.9,
        "payments": {
          "10": 384.9,
          "12": 329.9,
          "18": 229.9,
          "24": 184.9
        }
      }
    ],
    "priceFrom": 3149.9,
    "priceTo": 3399.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 46,
    "category": "iPhone Seminovo",
    "name": "iPhone 14 Pro 256GB",
    "note": "Seminovo • condição, saúde da bateria e disponibilidade sujeitas à confirmação",
    "variants": [
      {
        "color": "Branco",
        "pix": 3199.9,
        "payments": {
          "10": 364.9,
          "12": 309.9,
          "18": 214.9,
          "24": 174.9
        }
      },
      {
        "color": "Dourado",
        "pix": 3199.9,
        "payments": {
          "10": 364.9,
          "12": 309.9,
          "18": 214.9,
          "24": 174.9
        }
      },
      {
        "color": "Preto",
        "pix": 3249.9,
        "payments": {
          "10": 369.9,
          "12": 314.9,
          "18": 219.9,
          "24": 179.9
        }
      },
      {
        "color": "Roxo",
        "pix": 3249.9,
        "payments": {
          "10": 369.9,
          "12": 314.9,
          "18": 219.9,
          "24": 179.9
        }
      }
    ],
    "priceFrom": 3199.9,
    "priceTo": 3249.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 47,
    "category": "iPhone Seminovo",
    "name": "iPhone 13 Pro Max 256GB",
    "note": "Seminovo • condição, saúde da bateria e disponibilidade sujeitas à confirmação",
    "variants": [
      {
        "color": "Azul",
        "pix": 3299.9,
        "payments": {
          "10": 374.9,
          "12": 319.9,
          "18": 224.9,
          "24": 179.9
        }
      },
      {
        "color": "Preto",
        "pix": 3299.9,
        "payments": {
          "10": 374.9,
          "12": 319.9,
          "18": 224.9,
          "24": 179.9
        }
      },
      {
        "color": "Verde",
        "pix": 3299.9,
        "payments": {
          "10": 374.9,
          "12": 319.9,
          "18": 224.9,
          "24": 179.9
        }
      }
    ],
    "priceFrom": 3299.9,
    "priceTo": 3299.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 48,
    "category": "iPhone Vitrine",
    "name": "iPhone 14 Pro Max 128GB",
    "note": "100% de bateria informado • somente aparelho",
    "variants": [
      {
        "color": "Dourado",
        "pix": 3299.9,
        "payments": {
          "10": 374.9,
          "12": 319.9,
          "18": 224.9,
          "24": 179.9
        }
      },
      {
        "color": "Prata",
        "pix": 3299.9,
        "payments": {
          "10": 374.9,
          "12": 319.9,
          "18": 224.9,
          "24": 179.9
        }
      },
      {
        "color": "Roxo",
        "pix": 3299.9,
        "payments": {
          "10": 374.9,
          "12": 319.9,
          "18": 224.9,
          "24": 179.9
        }
      }
    ],
    "priceFrom": 3299.9,
    "priceTo": 3299.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 49,
    "category": "iPhone CPO",
    "name": "iPhone 13 Pro 128GB",
    "note": "CPO • confira a origem e a cobertura de garantia antes da compra",
    "variants": [
      {
        "color": "Preto",
        "pix": 3349.9,
        "payments": {
          "10": 379.9,
          "12": 324.9,
          "18": 224.9,
          "24": 184.9
        }
      },
      {
        "color": "Prata",
        "pix": 3499.9,
        "payments": {
          "10": 399.9,
          "12": 339.9,
          "18": 234.9,
          "24": 189.9
        }
      },
      {
        "color": "Dourado",
        "pix": 3599.9,
        "payments": {
          "10": 409.9,
          "12": 349.9,
          "18": 244.9,
          "24": 199.9
        }
      }
    ],
    "priceFrom": 3349.9,
    "priceTo": 3599.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 50,
    "category": "iPhone CPO",
    "name": "iPhone 13 256GB",
    "note": "CPO • confira a origem e a cobertura de garantia antes da compra",
    "variants": [
      {
        "color": "Preto",
        "pix": 3399.9,
        "payments": {
          "10": 384.9,
          "12": 329.9,
          "18": 229.9,
          "24": 184.9
        }
      },
      {
        "color": "Branco",
        "pix": 3599.9,
        "payments": {
          "10": 409.9,
          "12": 349.9,
          "18": 244.9,
          "24": 199.9
        }
      }
    ],
    "priceFrom": 3399.9,
    "priceTo": 3599.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 51,
    "category": "iPhone Vitrine",
    "name": "iPhone 15 Pro 128GB",
    "note": "100% de bateria informado • somente aparelho",
    "variants": [
      {
        "color": "Azul",
        "pix": 3399.9,
        "payments": {
          "10": 384.9,
          "12": 329.9,
          "18": 229.9,
          "24": 184.9
        }
      },
      {
        "color": "Branco",
        "pix": 3399.9,
        "payments": {
          "10": 384.9,
          "12": 329.9,
          "18": 229.9,
          "24": 184.9
        }
      },
      {
        "color": "Natural",
        "pix": 3399.9,
        "payments": {
          "10": 384.9,
          "12": 329.9,
          "18": 229.9,
          "24": 184.9
        }
      },
      {
        "color": "Preto",
        "pix": 3399.9,
        "payments": {
          "10": 384.9,
          "12": 329.9,
          "18": 229.9,
          "24": 184.9
        }
      }
    ],
    "priceFrom": 3399.9,
    "priceTo": 3399.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 52,
    "category": "iPhone Seminovo",
    "name": "iPhone 14 Pro Max 128GB",
    "note": "Seminovo • condição, saúde da bateria e disponibilidade sujeitas à confirmação",
    "variants": [
      {
        "color": "Branco",
        "pix": 3449.9,
        "payments": {
          "10": 389.9,
          "12": 334.9,
          "18": 234.9,
          "24": 189.9
        }
      },
      {
        "color": "Dourado",
        "pix": 3449.9,
        "payments": {
          "10": 389.9,
          "12": 334.9,
          "18": 234.9,
          "24": 189.9
        }
      },
      {
        "color": "Preto",
        "pix": 3449.9,
        "payments": {
          "10": 389.9,
          "12": 334.9,
          "18": 234.9,
          "24": 189.9
        }
      },
      {
        "color": "Roxo",
        "pix": 3449.9,
        "payments": {
          "10": 389.9,
          "12": 334.9,
          "18": 234.9,
          "24": 189.9
        }
      }
    ],
    "priceFrom": 3449.9,
    "priceTo": 3449.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 53,
    "category": "iPhone CPO",
    "name": "iPhone 13 Pro 256GB",
    "note": "CPO • confira a origem e a cobertura de garantia antes da compra",
    "variants": [
      {
        "color": "Preto",
        "pix": 3499.9,
        "payments": {
          "10": 399.9,
          "12": 339.9,
          "18": 234.9,
          "24": 189.9
        }
      },
      {
        "color": "Dourado",
        "pix": 3799.9,
        "payments": {
          "10": 429.9,
          "12": 364.9,
          "18": 254.9,
          "24": 209.9
        }
      }
    ],
    "priceFrom": 3499.9,
    "priceTo": 3799.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 54,
    "category": "iPhone CPO",
    "name": "iPhone 16e 128GB",
    "note": "CPO • confira a origem e a cobertura de garantia antes da compra",
    "variants": [
      {
        "color": "Branco",
        "pix": 3499.9,
        "payments": {
          "10": 399.9,
          "12": 339.9,
          "18": 234.9,
          "24": 189.9
        }
      },
      {
        "color": "Preto",
        "pix": 3499.9,
        "payments": {
          "10": 399.9,
          "12": 339.9,
          "18": 234.9,
          "24": 189.9
        }
      }
    ],
    "priceFrom": 3499.9,
    "priceTo": 3499.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 55,
    "category": "iPhone Lacrado",
    "name": "iPhone 16e 128GB",
    "note": "",
    "variants": [
      {
        "color": "Branco",
        "pix": 3599.9,
        "payments": {
          "10": 409.9,
          "12": 349.9,
          "18": 244.9,
          "24": 199.9
        }
      },
      {
        "color": "Preto",
        "pix": 3849.9,
        "payments": {
          "10": 439.9,
          "12": 369.9,
          "18": 259.9,
          "24": 209.9
        }
      }
    ],
    "priceFrom": 3599.9,
    "priceTo": 3849.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 56,
    "category": "iPhone Lacrado",
    "name": "iPhone 16e 256GB",
    "note": "",
    "variants": [
      {
        "color": "Branco",
        "pix": 3599.9,
        "payments": {
          "10": 409.9,
          "12": 349.9,
          "18": 244.9,
          "24": 199.9
        }
      },
      {
        "color": "Preto",
        "pix": 3849.9,
        "payments": {
          "10": 439.9,
          "12": 369.9,
          "18": 259.9,
          "24": 209.9
        }
      }
    ],
    "priceFrom": 3599.9,
    "priceTo": 3849.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 57,
    "category": "iPhone Vitrine",
    "name": "iPhone 14 Pro Max 256GB",
    "note": "100% de bateria informado • somente aparelho",
    "variants": [
      {
        "color": "Branco",
        "pix": 3649.9,
        "payments": {
          "10": 414.9,
          "12": 349.9,
          "18": 244.9,
          "24": 199.9
        }
      },
      {
        "color": "Dourado",
        "pix": 3649.9,
        "payments": {
          "10": 414.9,
          "12": 349.9,
          "18": 244.9,
          "24": 199.9
        }
      },
      {
        "color": "Roxo",
        "pix": 3649.9,
        "payments": {
          "10": 414.9,
          "12": 349.9,
          "18": 244.9,
          "24": 199.9
        }
      }
    ],
    "priceFrom": 3649.9,
    "priceTo": 3649.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 58,
    "category": "iPhone Vitrine",
    "name": "iPhone 15 Pro 256GB",
    "note": "100% de bateria informado • somente aparelho",
    "variants": [
      {
        "color": "Branco",
        "pix": 3649.9,
        "payments": {
          "10": 414.9,
          "12": 349.9,
          "18": 244.9,
          "24": 199.9
        }
      }
    ],
    "priceFrom": 3649.9,
    "priceTo": 3649.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 59,
    "category": "iPhone Vitrine",
    "name": "iPhone 16 128GB",
    "note": "100% de bateria informado • somente aparelho",
    "variants": [
      {
        "color": "Branco",
        "pix": 3649.9,
        "payments": {
          "10": 414.9,
          "12": 349.9,
          "18": 244.9,
          "24": 199.9
        }
      },
      {
        "color": "Preto",
        "pix": 3649.9,
        "payments": {
          "10": 414.9,
          "12": 349.9,
          "18": 244.9,
          "24": 199.9
        }
      }
    ],
    "priceFrom": 3649.9,
    "priceTo": 3649.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 60,
    "category": "iPhone CPO",
    "name": "iPhone 13 512GB",
    "note": "CPO • confira a origem e a cobertura de garantia antes da compra",
    "variants": [
      {
        "color": "Branco",
        "pix": 3699.9,
        "payments": {
          "10": 419.9,
          "12": 354.9,
          "18": 249.9,
          "24": 204.9
        }
      },
      {
        "color": "Preto",
        "pix": 3699.9,
        "payments": {
          "10": 419.9,
          "12": 354.9,
          "18": 249.9,
          "24": 204.9
        }
      }
    ],
    "priceFrom": 3699.9,
    "priceTo": 3699.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 61,
    "category": "iPhone Seminovo",
    "name": "iPhone 15 Pro 128GB",
    "note": "Seminovo • condição, saúde da bateria e disponibilidade sujeitas à confirmação",
    "variants": [
      {
        "color": "Azul",
        "pix": 3699.9,
        "payments": {
          "10": 419.9,
          "12": 354.9,
          "18": 249.9,
          "24": 204.9
        }
      },
      {
        "color": "Preto",
        "pix": 3699.9,
        "payments": {
          "10": 419.9,
          "12": 354.9,
          "18": 249.9,
          "24": 204.9
        }
      },
      {
        "color": "Branco",
        "pix": 3749.9,
        "payments": {
          "10": 424.9,
          "12": 359.9,
          "18": 254.9,
          "24": 204.9
        }
      },
      {
        "color": "Natural",
        "pix": 3749.9,
        "payments": {
          "10": 424.9,
          "12": 359.9,
          "18": 254.9,
          "24": 204.9
        }
      }
    ],
    "priceFrom": 3699.9,
    "priceTo": 3749.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 62,
    "category": "iPhone CPO",
    "name": "iPhone 14 Plus 128GB",
    "note": "CPO • confira a origem e a cobertura de garantia antes da compra",
    "variants": [
      {
        "color": "Preto",
        "pix": 3749.9,
        "payments": {
          "10": 424.9,
          "12": 359.9,
          "18": 254.9,
          "24": 204.9
        }
      }
    ],
    "priceFrom": 3749.9,
    "priceTo": 3749.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 63,
    "category": "iPhone Seminovo",
    "name": "iPhone 14 Pro Max 256GB",
    "note": "Seminovo • condição, saúde da bateria e disponibilidade sujeitas à confirmação",
    "variants": [
      {
        "color": "Roxo",
        "pix": 3749.9,
        "payments": {
          "10": 424.9,
          "12": 359.9,
          "18": 254.9,
          "24": 204.9
        }
      },
      {
        "color": "Branco",
        "pix": 3799.9,
        "payments": {
          "10": 429.9,
          "12": 364.9,
          "18": 254.9,
          "24": 209.9
        }
      },
      {
        "color": "Dourado",
        "pix": 3799.9,
        "payments": {
          "10": 429.9,
          "12": 364.9,
          "18": 254.9,
          "24": 209.9
        }
      },
      {
        "color": "Preto",
        "pix": 3799.9,
        "payments": {
          "10": 429.9,
          "12": 364.9,
          "18": 254.9,
          "24": 209.9
        }
      }
    ],
    "priceFrom": 3749.9,
    "priceTo": 3799.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 64,
    "category": "iPhone CPO",
    "name": "iPhone 14 256GB",
    "note": "CPO • confira a origem e a cobertura de garantia antes da compra",
    "variants": [
      {
        "color": "Preto",
        "pix": 3849.9,
        "payments": {
          "10": 439.9,
          "12": 369.9,
          "18": 259.9,
          "24": 209.9
        }
      }
    ],
    "priceFrom": 3849.9,
    "priceTo": 3849.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 65,
    "category": "iPhone Seminovo",
    "name": "iPhone 15 Pro 256GB",
    "note": "Seminovo • condição, saúde da bateria e disponibilidade sujeitas à confirmação",
    "variants": [
      {
        "color": "Azul",
        "pix": 3849.9,
        "payments": {
          "10": 439.9,
          "12": 369.9,
          "18": 259.9,
          "24": 209.9
        }
      },
      {
        "color": "Preto",
        "pix": 3849.9,
        "payments": {
          "10": 439.9,
          "12": 369.9,
          "18": 259.9,
          "24": 209.9
        }
      },
      {
        "color": "Branco",
        "pix": 3949.9,
        "payments": {
          "10": 449.9,
          "12": 379.9,
          "18": 264.9,
          "24": 214.9
        }
      },
      {
        "color": "Natural",
        "pix": 3949.9,
        "payments": {
          "10": 449.9,
          "12": 379.9,
          "18": 264.9,
          "24": 214.9
        }
      }
    ],
    "priceFrom": 3849.9,
    "priceTo": 3949.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 66,
    "category": "iPhone Seminovo",
    "name": "iPhone 16 128GB",
    "note": "Seminovo • condição, saúde da bateria e disponibilidade sujeitas à confirmação",
    "variants": [
      {
        "color": "Azul",
        "pix": 3849.9,
        "payments": {
          "10": 439.9,
          "12": 369.9,
          "18": 259.9,
          "24": 209.9
        }
      },
      {
        "color": "Preto",
        "pix": 3849.9,
        "payments": {
          "10": 439.9,
          "12": 369.9,
          "18": 259.9,
          "24": 209.9
        }
      },
      {
        "color": "Rosa",
        "pix": 3849.9,
        "payments": {
          "10": 439.9,
          "12": 369.9,
          "18": 259.9,
          "24": 209.9
        }
      },
      {
        "color": "Verde",
        "pix": 3849.9,
        "payments": {
          "10": 439.9,
          "12": 369.9,
          "18": 259.9,
          "24": 209.9
        }
      },
      {
        "color": "Branco",
        "pix": 3899.9,
        "payments": {
          "10": 444.9,
          "12": 374.9,
          "18": 264.9,
          "24": 214.9
        }
      }
    ],
    "priceFrom": 3849.9,
    "priceTo": 3899.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 67,
    "category": "iPhone Seminovo",
    "name": "iPhone 14 Pro Max 512GB",
    "note": "Seminovo • condição, saúde da bateria e disponibilidade sujeitas à confirmação",
    "variants": [
      {
        "color": "Roxo",
        "pix": 4049.9,
        "payments": {
          "10": 459.9,
          "12": 389.9,
          "18": 274.9,
          "24": 219.9
        }
      },
      {
        "color": "Branco",
        "pix": 4149.9,
        "payments": {
          "10": 469.9,
          "12": 399.9,
          "18": 279.9,
          "24": 224.9
        }
      },
      {
        "color": "Dourado",
        "pix": 4149.9,
        "payments": {
          "10": 469.9,
          "12": 399.9,
          "18": 279.9,
          "24": 224.9
        }
      },
      {
        "color": "Preto",
        "pix": 4149.9,
        "payments": {
          "10": 469.9,
          "12": 399.9,
          "18": 279.9,
          "24": 224.9
        }
      }
    ],
    "priceFrom": 4049.9,
    "priceTo": 4149.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 68,
    "category": "iPhone Vitrine",
    "name": "iPhone 15 Pro Max 256GB",
    "note": "100% de bateria informado • somente aparelho",
    "variants": [
      {
        "color": "Branco",
        "pix": 4049.9,
        "payments": {
          "10": 459.9,
          "12": 389.9,
          "18": 274.9,
          "24": 219.9
        }
      },
      {
        "color": "Natural",
        "pix": 4049.9,
        "payments": {
          "10": 459.9,
          "12": 389.9,
          "18": 274.9,
          "24": 219.9
        }
      }
    ],
    "priceFrom": 4049.9,
    "priceTo": 4049.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 69,
    "category": "iPhone Seminovo",
    "name": "iPhone 16 Plus 128GB",
    "note": "Seminovo • condição, saúde da bateria e disponibilidade sujeitas à confirmação",
    "variants": [
      {
        "color": "Preto",
        "pix": 4049.9,
        "payments": {
          "10": 459.9,
          "12": 389.9,
          "18": 274.9,
          "24": 219.9
        }
      }
    ],
    "priceFrom": 4049.9,
    "priceTo": 4049.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 70,
    "category": "iPhone Lacrado",
    "name": "iPhone 15 128GB",
    "note": "",
    "variants": [
      {
        "color": "Azul",
        "pix": 4099.9,
        "payments": {
          "10": 464.9,
          "12": 394.9,
          "18": 274.9,
          "24": 224.9
        }
      },
      {
        "color": "Preto",
        "pix": 4099.9,
        "payments": {
          "10": 464.9,
          "12": 394.9,
          "18": 274.9,
          "24": 224.9
        }
      },
      {
        "color": "Rosa",
        "pix": 4649.9,
        "payments": {
          "10": 529.9,
          "12": 449.9,
          "18": 314.9,
          "24": 254.9
        }
      }
    ],
    "priceFrom": 4099.9,
    "priceTo": 4649.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 71,
    "category": "iPhone Vitrine",
    "name": "iPhone 16 Pro 128GB",
    "note": "100% de bateria informado • somente aparelho",
    "variants": [
      {
        "color": "Branco",
        "pix": 4149.9,
        "payments": {
          "10": 469.9,
          "12": 399.9,
          "18": 279.9,
          "24": 224.9
        }
      },
      {
        "color": "Natural",
        "pix": 4149.9,
        "payments": {
          "10": 469.9,
          "12": 399.9,
          "18": 279.9,
          "24": 224.9
        }
      }
    ],
    "priceFrom": 4149.9,
    "priceTo": 4149.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 72,
    "category": "iPhone CPO",
    "name": "iPhone 13 Pro Max 128GB",
    "note": "CPO • confira a origem e a cobertura de garantia antes da compra",
    "variants": [
      {
        "color": "Prata",
        "pix": 4199.9,
        "payments": {
          "10": 474.9,
          "12": 404.9,
          "18": 284.9,
          "24": 229.9
        }
      }
    ],
    "priceFrom": 4199.9,
    "priceTo": 4199.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 73,
    "category": "iPhone CPO",
    "name": "iPhone 14 512GB",
    "note": "CPO • confira a origem e a cobertura de garantia antes da compra",
    "variants": [
      {
        "color": "Branco",
        "pix": 4249.9,
        "payments": {
          "10": 484.9,
          "12": 409.9,
          "18": 284.9,
          "24": 234.9
        }
      }
    ],
    "priceFrom": 4249.9,
    "priceTo": 4249.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 74,
    "category": "iPhone CPO",
    "name": "iPhone 15 256GB",
    "note": "CPO • confira a origem e a cobertura de garantia antes da compra",
    "variants": [
      {
        "color": "Verde",
        "pix": 4249.9,
        "payments": {
          "10": 484.9,
          "12": 409.9,
          "18": 284.9,
          "24": 234.9
        }
      },
      {
        "color": "Preto",
        "pix": 4299.9,
        "payments": {
          "10": 489.9,
          "12": 414.9,
          "18": 289.9,
          "24": 234.9
        }
      },
      {
        "color": "Azul",
        "pix": 4399.9,
        "payments": {
          "10": 499.9,
          "12": 424.9,
          "18": 294.9,
          "24": 239.9
        }
      }
    ],
    "priceFrom": 4249.9,
    "priceTo": 4399.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 75,
    "category": "iPhone Seminovo",
    "name": "iPhone 15 Pro Max 256GB",
    "note": "Seminovo • condição, saúde da bateria e disponibilidade sujeitas à confirmação",
    "variants": [
      {
        "color": "Azul",
        "pix": 4249.9,
        "payments": {
          "10": 484.9,
          "12": 409.9,
          "18": 284.9,
          "24": 234.9
        }
      },
      {
        "color": "Prata",
        "pix": 4249.9,
        "payments": {
          "10": 484.9,
          "12": 409.9,
          "18": 284.9,
          "24": 234.9
        }
      },
      {
        "color": "Preto",
        "pix": 4249.9,
        "payments": {
          "10": 484.9,
          "12": 409.9,
          "18": 284.9,
          "24": 234.9
        }
      },
      {
        "color": "Branco",
        "pix": 4299.9,
        "payments": {
          "10": 489.9,
          "12": 414.9,
          "18": 289.9,
          "24": 234.9
        }
      },
      {
        "color": "Natural",
        "pix": 4349.9,
        "payments": {
          "10": 494.9,
          "12": 419.9,
          "18": 294.9,
          "24": 239.9
        }
      }
    ],
    "priceFrom": 4249.9,
    "priceTo": 4349.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 76,
    "category": "iPhone Seminovo",
    "name": "iPhone 16 Pro 128GB",
    "note": "Seminovo • condição, saúde da bateria e disponibilidade sujeitas à confirmação",
    "variants": [
      {
        "color": "Preto",
        "pix": 4299.9,
        "payments": {
          "10": 489.9,
          "12": 414.9,
          "18": 289.9,
          "24": 234.9
        }
      },
      {
        "color": "Branco",
        "pix": 4349.9,
        "payments": {
          "10": 494.9,
          "12": 419.9,
          "18": 294.9,
          "24": 239.9
        }
      },
      {
        "color": "Desert",
        "pix": 4349.9,
        "payments": {
          "10": 494.9,
          "12": 419.9,
          "18": 294.9,
          "24": 239.9
        }
      },
      {
        "color": "Dourado",
        "pix": 4349.9,
        "payments": {
          "10": 494.9,
          "12": 419.9,
          "18": 294.9,
          "24": 239.9
        }
      },
      {
        "color": "Natural",
        "pix": 4349.9,
        "payments": {
          "10": 494.9,
          "12": 419.9,
          "18": 294.9,
          "24": 239.9
        }
      }
    ],
    "priceFrom": 4299.9,
    "priceTo": 4349.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 77,
    "category": "iPhone CPO",
    "name": "iPhone 14 Pro Max 128GB",
    "note": "CPO • confira a origem e a cobertura de garantia antes da compra",
    "variants": [
      {
        "color": "Preto",
        "pix": 4399.9,
        "payments": {
          "10": 499.9,
          "12": 424.9,
          "18": 294.9,
          "24": 239.9
        }
      },
      {
        "color": "Prata",
        "pix": 4549.9,
        "payments": {
          "10": 514.9,
          "12": 439.9,
          "18": 304.9,
          "24": 249.9
        }
      },
      {
        "color": "Roxo",
        "pix": 4549.9,
        "payments": {
          "10": 514.9,
          "12": 439.9,
          "18": 304.9,
          "24": 249.9
        }
      }
    ],
    "priceFrom": 4399.9,
    "priceTo": 4549.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 78,
    "category": "iPhone Lacrado",
    "name": "iPhone 16 128GB",
    "note": "",
    "variants": [
      {
        "color": "Verde Água",
        "pix": 4449.9,
        "payments": {
          "10": 504.9,
          "12": 429.9,
          "18": 299.9,
          "24": 244.9
        }
      },
      {
        "color": "Ultramarino",
        "pix": 4549.9,
        "payments": {
          "10": 514.9,
          "12": 439.9,
          "18": 304.9,
          "24": 249.9
        }
      },
      {
        "color": "Verde",
        "pix": 4599.9,
        "payments": {
          "10": 519.9,
          "12": 444.9,
          "18": 309.9,
          "24": 249.9
        }
      },
      {
        "color": "Pink",
        "pix": 4699.9,
        "payments": {
          "10": 534.9,
          "12": 454.9,
          "18": 314.9,
          "24": 254.9
        }
      },
      {
        "color": "Preto",
        "pix": 4699.9,
        "payments": {
          "10": 534.9,
          "12": 454.9,
          "18": 314.9,
          "24": 254.9
        }
      },
      {
        "color": "Branco",
        "pix": 4749.9,
        "payments": {
          "10": 539.9,
          "12": 459.9,
          "18": 319.9,
          "24": 259.9
        }
      }
    ],
    "priceFrom": 4449.9,
    "priceTo": 4749.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 79,
    "category": "iPhone CPO",
    "name": "iPhone 14 Pro 128GB",
    "note": "CPO • confira a origem e a cobertura de garantia antes da compra",
    "variants": [
      {
        "color": "Preto",
        "pix": 4549.9,
        "payments": {
          "10": 514.9,
          "12": 439.9,
          "18": 304.9,
          "24": 249.9
        }
      }
    ],
    "priceFrom": 4549.9,
    "priceTo": 4549.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 80,
    "category": "iPhone CPO",
    "name": "iPhone 16 128GB",
    "note": "CPO • confira a origem e a cobertura de garantia antes da compra",
    "variants": [
      {
        "color": "Preto",
        "pix": 4549.9,
        "payments": {
          "10": 514.9,
          "12": 439.9,
          "18": 304.9,
          "24": 249.9
        }
      },
      {
        "color": "Rosa",
        "pix": 4549.9,
        "payments": {
          "10": 514.9,
          "12": 439.9,
          "18": 304.9,
          "24": 249.9
        }
      },
      {
        "color": "Ultramarino",
        "pix": 4549.9,
        "payments": {
          "10": 514.9,
          "12": 439.9,
          "18": 304.9,
          "24": 249.9
        }
      },
      {
        "color": "Verde Água",
        "pix": 4549.9,
        "payments": {
          "10": 514.9,
          "12": 439.9,
          "18": 304.9,
          "24": 249.9
        }
      },
      {
        "color": "Branco",
        "pix": 4649.9,
        "payments": {
          "10": 529.9,
          "12": 449.9,
          "18": 314.9,
          "24": 254.9
        }
      }
    ],
    "priceFrom": 4549.9,
    "priceTo": 4649.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 81,
    "category": "iPhone CPO",
    "name": "iPhone 14 Pro Max 256GB",
    "note": "CPO • confira a origem e a cobertura de garantia antes da compra",
    "variants": [
      {
        "color": "Prata",
        "pix": 4649.9,
        "payments": {
          "10": 529.9,
          "12": 449.9,
          "18": 314.9,
          "24": 254.9
        }
      },
      {
        "color": "Preto",
        "pix": 4649.9,
        "payments": {
          "10": 529.9,
          "12": 449.9,
          "18": 314.9,
          "24": 254.9
        }
      },
      {
        "color": "Roxo",
        "pix": 4649.9,
        "payments": {
          "10": 529.9,
          "12": 449.9,
          "18": 314.9,
          "24": 254.9
        }
      }
    ],
    "priceFrom": 4649.9,
    "priceTo": 4649.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 82,
    "category": "iPhone Lacrado",
    "name": "iPhone 15 Plus 256GB",
    "note": "",
    "variants": [
      {
        "color": "Rosa",
        "pix": 4649.9,
        "payments": {
          "10": 529.9,
          "12": 449.9,
          "18": 314.9,
          "24": 254.9
        }
      }
    ],
    "priceFrom": 4649.9,
    "priceTo": 4649.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 83,
    "category": "iPhone Lacrado",
    "name": "iPhone 15 256GB",
    "note": "",
    "variants": [
      {
        "color": "Rosa",
        "pix": 4699.9,
        "payments": {
          "10": 534.9,
          "12": 454.9,
          "18": 314.9,
          "24": 254.9
        }
      },
      {
        "color": "Preto",
        "pix": 4849.9,
        "payments": {
          "10": 549.9,
          "12": 464.9,
          "18": 324.9,
          "24": 264.9
        }
      }
    ],
    "priceFrom": 4699.9,
    "priceTo": 4849.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 84,
    "category": "iPhone Seminovo",
    "name": "iPhone 15 Pro Max 1TB",
    "note": "Seminovo • condição, saúde da bateria e disponibilidade sujeitas à confirmação",
    "variants": [
      {
        "color": "Azul",
        "pix": 4699.9,
        "payments": {
          "10": 534.9,
          "12": 454.9,
          "18": 314.9,
          "24": 254.9
        }
      },
      {
        "color": "Preto",
        "pix": 4699.9,
        "payments": {
          "10": 534.9,
          "12": 454.9,
          "18": 314.9,
          "24": 254.9
        }
      }
    ],
    "priceFrom": 4699.9,
    "priceTo": 4699.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 85,
    "category": "iPhone CPO",
    "name": "iPhone 16 256GB",
    "note": "CPO • confira a origem e a cobertura de garantia antes da compra",
    "variants": [
      {
        "color": "Preto",
        "pix": 4749.9,
        "payments": {
          "10": 539.9,
          "12": 459.9,
          "18": 319.9,
          "24": 259.9
        }
      },
      {
        "color": "Branco",
        "pix": 4899.9,
        "payments": {
          "10": 554.9,
          "12": 469.9,
          "18": 329.9,
          "24": 269.9
        }
      }
    ],
    "priceFrom": 4749.9,
    "priceTo": 4899.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 86,
    "category": "iPhone Seminovo",
    "name": "iPhone 16 Pro 256GB",
    "note": "Seminovo • condição, saúde da bateria e disponibilidade sujeitas à confirmação",
    "variants": [
      {
        "color": "Branco",
        "pix": 4749.9,
        "payments": {
          "10": 539.9,
          "12": 459.9,
          "18": 319.9,
          "24": 259.9
        }
      },
      {
        "color": "Desert",
        "pix": 4749.9,
        "payments": {
          "10": 539.9,
          "12": 459.9,
          "18": 319.9,
          "24": 259.9
        }
      },
      {
        "color": "Preto",
        "pix": 4749.9,
        "payments": {
          "10": 539.9,
          "12": 459.9,
          "18": 319.9,
          "24": 259.9
        }
      },
      {
        "color": "Natural",
        "pix": 4799.9,
        "payments": {
          "10": 544.9,
          "12": 464.9,
          "18": 324.9,
          "24": 264.9
        }
      },
      {
        "color": "Prata",
        "pix": 4799.9,
        "payments": {
          "10": 544.9,
          "12": 464.9,
          "18": 324.9,
          "24": 264.9
        }
      }
    ],
    "priceFrom": 4749.9,
    "priceTo": 4799.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 87,
    "category": "iPhone Lacrado",
    "name": "iPhone 15 512GB",
    "note": "",
    "variants": [
      {
        "color": "Amarelo",
        "pix": 4799.9,
        "payments": {
          "10": 544.9,
          "12": 464.9,
          "18": 324.9,
          "24": 264.9
        }
      },
      {
        "color": "Verde",
        "pix": 4849.9,
        "payments": {
          "10": 549.9,
          "12": 464.9,
          "18": 324.9,
          "24": 264.9
        }
      },
      {
        "color": "Rosa",
        "pix": 4949.9,
        "payments": {
          "10": 559.9,
          "12": 474.9,
          "18": 334.9,
          "24": 269.9
        }
      }
    ],
    "priceFrom": 4799.9,
    "priceTo": 4949.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 88,
    "category": "iPhone Vitrine",
    "name": "iPhone 16 Pro 256GB",
    "note": "100% de bateria informado • somente aparelho",
    "variants": [
      {
        "color": "Desert",
        "pix": 4799.9,
        "payments": {
          "10": 544.9,
          "12": 464.9,
          "18": 324.9,
          "24": 264.9
        }
      },
      {
        "color": "Natural",
        "pix": 4799.9,
        "payments": {
          "10": 544.9,
          "12": 464.9,
          "18": 324.9,
          "24": 264.9
        }
      }
    ],
    "priceFrom": 4799.9,
    "priceTo": 4799.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 89,
    "category": "iPhone CPO",
    "name": "iPhone 14 Pro 256GB",
    "note": "CPO • confira a origem e a cobertura de garantia antes da compra",
    "variants": [
      {
        "color": "Prata",
        "pix": 4899.9,
        "payments": {
          "10": 554.9,
          "12": 469.9,
          "18": 329.9,
          "24": 269.9
        }
      },
      {
        "color": "Preto",
        "pix": 4949.9,
        "payments": {
          "10": 559.9,
          "12": 474.9,
          "18": 334.9,
          "24": 269.9
        }
      }
    ],
    "priceFrom": 4899.9,
    "priceTo": 4949.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 90,
    "category": "iPhone CPO",
    "name": "iPhone 14 Pro 512GB",
    "note": "CPO • confira a origem e a cobertura de garantia antes da compra",
    "variants": [
      {
        "color": "Prata",
        "pix": 5049.9,
        "payments": {
          "10": 574.9,
          "12": 484.9,
          "18": 339.9,
          "24": 274.9
        }
      },
      {
        "color": "Preto",
        "pix": 5049.9,
        "payments": {
          "10": 574.9,
          "12": 484.9,
          "18": 339.9,
          "24": 274.9
        }
      },
      {
        "color": "Roxo",
        "pix": 5049.9,
        "payments": {
          "10": 574.9,
          "12": 484.9,
          "18": 339.9,
          "24": 274.9
        }
      }
    ],
    "priceFrom": 5049.9,
    "priceTo": 5049.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 91,
    "category": "iPhone Vitrine",
    "name": "iPhone 16 Pro Max 256GB",
    "note": "100% de bateria informado • somente aparelho",
    "variants": [
      {
        "color": "Desert",
        "pix": 5099.9,
        "payments": {
          "10": 579.9,
          "12": 489.9,
          "18": 344.9,
          "24": 279.9
        }
      },
      {
        "color": "Natural",
        "pix": 5099.9,
        "payments": {
          "10": 579.9,
          "12": 489.9,
          "18": 344.9,
          "24": 279.9
        }
      }
    ],
    "priceFrom": 5099.9,
    "priceTo": 5099.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 92,
    "category": "iPhone CPO",
    "name": "iPhone 15 Pro 256GB",
    "note": "CPO • confira a origem e a cobertura de garantia antes da compra",
    "variants": [
      {
        "color": "Azul",
        "pix": 5149.9,
        "payments": {
          "10": 584.9,
          "12": 494.9,
          "18": 344.9,
          "24": 279.9
        }
      },
      {
        "color": "Preto",
        "pix": 5149.9,
        "payments": {
          "10": 584.9,
          "12": 494.9,
          "18": 344.9,
          "24": 279.9
        }
      }
    ],
    "priceFrom": 5149.9,
    "priceTo": 5149.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 93,
    "category": "iPhone Seminovo",
    "name": "iPhone 15 Pro Max 512GB",
    "note": "Seminovo • condição, saúde da bateria e disponibilidade sujeitas à confirmação",
    "variants": [
      {
        "color": "Branco",
        "pix": 5199.9,
        "payments": {
          "10": 589.9,
          "12": 499.9,
          "18": 349.9,
          "24": 284.9
        }
      },
      {
        "color": "Natural",
        "pix": 5199.9,
        "payments": {
          "10": 589.9,
          "12": 499.9,
          "18": 349.9,
          "24": 284.9
        }
      }
    ],
    "priceFrom": 5199.9,
    "priceTo": 5199.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 94,
    "category": "iPhone Lacrado",
    "name": "iPhone 16 Plus 128GB",
    "note": "",
    "variants": [
      {
        "color": "Ultramarino",
        "pix": 5299.9,
        "payments": {
          "10": 599.9,
          "12": 509.9,
          "18": 354.9,
          "24": 289.9
        }
      },
      {
        "color": "Preto",
        "pix": 5349.9,
        "payments": {
          "10": 604.9,
          "12": 514.9,
          "18": 359.9,
          "24": 289.9
        }
      },
      {
        "color": "Branco",
        "pix": 5449.9,
        "payments": {
          "10": 619.9,
          "12": 524.9,
          "18": 364.9,
          "24": 299.9
        }
      }
    ],
    "priceFrom": 5299.9,
    "priceTo": 5449.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 95,
    "category": "iPhone CPO",
    "name": "iPhone 16 Pro 128GB",
    "note": "CPO • confira a origem e a cobertura de garantia antes da compra",
    "variants": [
      {
        "color": "Natural",
        "pix": 5299.9,
        "payments": {
          "10": 599.9,
          "12": 509.9,
          "18": 354.9,
          "24": 289.9
        }
      },
      {
        "color": "Preto",
        "pix": 5299.9,
        "payments": {
          "10": 599.9,
          "12": 509.9,
          "18": 354.9,
          "24": 289.9
        }
      },
      {
        "color": "Desert",
        "pix": 5349.9,
        "payments": {
          "10": 604.9,
          "12": 514.9,
          "18": 359.9,
          "24": 289.9
        }
      },
      {
        "color": "Branco",
        "pix": 5449.9,
        "payments": {
          "10": 619.9,
          "12": 524.9,
          "18": 364.9,
          "24": 299.9
        }
      }
    ],
    "priceFrom": 5299.9,
    "priceTo": 5449.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 96,
    "category": "iPhone Seminovo",
    "name": "iPhone 16 Pro Max 256GB",
    "note": "Seminovo • condição, saúde da bateria e disponibilidade sujeitas à confirmação",
    "variants": [
      {
        "color": "Desert",
        "pix": 5299.9,
        "payments": {
          "10": 599.9,
          "12": 509.9,
          "18": 354.9,
          "24": 289.9
        }
      },
      {
        "color": "Branco",
        "pix": 5399.9,
        "payments": {
          "10": 614.9,
          "12": 519.9,
          "18": 364.9,
          "24": 294.9
        }
      },
      {
        "color": "Dourado",
        "pix": 5399.9,
        "payments": {
          "10": 614.9,
          "12": 519.9,
          "18": 364.9,
          "24": 294.9
        }
      },
      {
        "color": "Natural",
        "pix": 5399.9,
        "payments": {
          "10": 614.9,
          "12": 519.9,
          "18": 364.9,
          "24": 294.9
        }
      },
      {
        "color": "Prata",
        "pix": 5399.9,
        "payments": {
          "10": 614.9,
          "12": 519.9,
          "18": 364.9,
          "24": 294.9
        }
      },
      {
        "color": "Preto",
        "pix": 5399.9,
        "payments": {
          "10": 614.9,
          "12": 519.9,
          "18": 364.9,
          "24": 294.9
        }
      }
    ],
    "priceFrom": 5299.9,
    "priceTo": 5399.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 97,
    "category": "iPhone Seminovo",
    "name": "iPhone 16 Pro Max 512GB",
    "note": "Seminovo • condição, saúde da bateria e disponibilidade sujeitas à confirmação",
    "variants": [
      {
        "color": "Branco",
        "pix": 5749.9,
        "payments": {
          "10": 649.9,
          "12": 554.9,
          "18": 384.9,
          "24": 314.9
        }
      },
      {
        "color": "Desert",
        "pix": 5749.9,
        "payments": {
          "10": 649.9,
          "12": 554.9,
          "18": 384.9,
          "24": 314.9
        }
      },
      {
        "color": "Natural",
        "pix": 5749.9,
        "payments": {
          "10": 649.9,
          "12": 554.9,
          "18": 384.9,
          "24": 314.9
        }
      },
      {
        "color": "Preto",
        "pix": 5749.9,
        "payments": {
          "10": 649.9,
          "12": 554.9,
          "18": 384.9,
          "24": 314.9
        }
      }
    ],
    "priceFrom": 5749.9,
    "priceTo": 5749.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 98,
    "category": "iPhone CPO",
    "name": "iPhone 15 Pro Max 256GB",
    "note": "CPO • confira a origem e a cobertura de garantia antes da compra",
    "variants": [
      {
        "color": "Branco",
        "pix": 5799.9,
        "payments": {
          "10": 659.9,
          "12": 559.9,
          "18": 389.9,
          "24": 314.9
        }
      },
      {
        "color": "Preto",
        "pix": 5799.9,
        "payments": {
          "10": 659.9,
          "12": 559.9,
          "18": 389.9,
          "24": 314.9
        }
      },
      {
        "color": "Natural",
        "pix": 5849.9,
        "payments": {
          "10": 664.9,
          "12": 564.9,
          "18": 394.9,
          "24": 319.9
        }
      },
      {
        "color": "Azul",
        "pix": 5999.9,
        "payments": {
          "10": 679.9,
          "12": 579.9,
          "18": 404.9,
          "24": 329.9
        }
      }
    ],
    "priceFrom": 5799.9,
    "priceTo": 5999.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 99,
    "category": "iPhone Seminovo",
    "name": "iPhone 16 Pro Max 1TB",
    "note": "Seminovo • condição, saúde da bateria e disponibilidade sujeitas à confirmação",
    "variants": [
      {
        "color": "Branco",
        "pix": 5899.9,
        "payments": {
          "10": 669.9,
          "12": 569.9,
          "18": 394.9,
          "24": 319.9
        }
      },
      {
        "color": "Desert",
        "pix": 5899.9,
        "payments": {
          "10": 669.9,
          "12": 569.9,
          "18": 394.9,
          "24": 319.9
        }
      },
      {
        "color": "Natural",
        "pix": 5899.9,
        "payments": {
          "10": 669.9,
          "12": 569.9,
          "18": 394.9,
          "24": 319.9
        }
      },
      {
        "color": "Preto",
        "pix": 5899.9,
        "payments": {
          "10": 669.9,
          "12": 569.9,
          "18": 394.9,
          "24": 319.9
        }
      }
    ],
    "priceFrom": 5899.9,
    "priceTo": 5899.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 100,
    "category": "iPhone CPO",
    "name": "iPhone 15 Pro Max 512GB",
    "note": "CPO • confira a origem e a cobertura de garantia antes da compra",
    "variants": [
      {
        "color": "Azul",
        "pix": 6399.9,
        "payments": {
          "10": 724.9,
          "12": 614.9,
          "18": 429.9,
          "24": 349.9
        }
      },
      {
        "color": "Branco",
        "pix": 6399.9,
        "payments": {
          "10": 724.9,
          "12": 614.9,
          "18": 429.9,
          "24": 349.9
        }
      },
      {
        "color": "Natural",
        "pix": 6399.9,
        "payments": {
          "10": 724.9,
          "12": 614.9,
          "18": 429.9,
          "24": 349.9
        }
      },
      {
        "color": "Preto",
        "pix": 6399.9,
        "payments": {
          "10": 724.9,
          "12": 614.9,
          "18": 429.9,
          "24": 349.9
        }
      }
    ],
    "priceFrom": 6399.9,
    "priceTo": 6399.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 101,
    "category": "iPhone CPO",
    "name": "iPhone 16 Pro 256GB",
    "note": "CPO • confira a origem e a cobertura de garantia antes da compra",
    "variants": [
      {
        "color": "Desert",
        "pix": 6499.9,
        "payments": {
          "10": 734.9,
          "12": 624.9,
          "18": 434.9,
          "24": 354.9
        }
      },
      {
        "color": "Preto",
        "pix": 6499.9,
        "payments": {
          "10": 734.9,
          "12": 624.9,
          "18": 434.9,
          "24": 354.9
        }
      }
    ],
    "priceFrom": 6499.9,
    "priceTo": 6499.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 102,
    "category": "iPhone Lacrado",
    "name": "iPhone 16 Pro Max 256GB",
    "note": "",
    "variants": [
      {
        "color": "Desert",
        "pix": 7149.9,
        "payments": {
          "10": 809.9,
          "12": 689.9,
          "18": 479.9,
          "24": 389.9
        }
      }
    ],
    "priceFrom": 7149.9,
    "priceTo": 7149.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 103,
    "category": "iPhone CPO",
    "name": "iPhone 16 Pro Max 512GB",
    "note": "CPO • confira a origem e a cobertura de garantia antes da compra",
    "variants": [
      {
        "color": "Branco",
        "pix": 7199.9,
        "payments": {
          "10": 814.9,
          "12": 694.9,
          "18": 484.9,
          "24": 394.9
        }
      },
      {
        "color": "Desert",
        "pix": 7199.9,
        "payments": {
          "10": 814.9,
          "12": 694.9,
          "18": 484.9,
          "24": 394.9
        }
      },
      {
        "color": "Natural",
        "pix": 7199.9,
        "payments": {
          "10": 814.9,
          "12": 694.9,
          "18": 484.9,
          "24": 394.9
        }
      },
      {
        "color": "Preto",
        "pix": 7199.9,
        "payments": {
          "10": 814.9,
          "12": 694.9,
          "18": 484.9,
          "24": 394.9
        }
      }
    ],
    "priceFrom": 7199.9,
    "priceTo": 7199.9,
    "featured": 60,
    "updated": "08/10/2026"
  },
  {
    "id": 104,
    "category": "iPhone Lacrado",
    "name": "iPhone 16 Pro Max 512GB",
    "note": "",
    "variants": [
      {
        "color": "Natural",
        "pix": 7449.9,
        "payments": {
          "10": 844.9,
          "12": 714.9,
          "18": 499.9,
          "24": 404.9
        }
      },
      {
        "color": "Preto",
        "pix": 7449.9,
        "payments": {
          "10": 844.9,
          "12": 714.9,
          "18": 499.9,
          "24": 404.9
        }
      },
      {
        "color": "Desert",
        "pix": 7499.9,
        "payments": {
          "10": 849.9,
          "12": 719.9,
          "18": 504.9,
          "24": 409.9
        }
      }
    ],
    "priceFrom": 7449.9,
    "priceTo": 7499.9,
    "featured": 60,
    "updated": "08/10/2026"
  }
];
