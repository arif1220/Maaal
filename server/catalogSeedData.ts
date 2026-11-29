export interface CatalogSeedProduct {
  sku: string;
  articleNumber: string;
  name: string;
  nameUr: string;
  category: string;
  subcategory: string;
  brand: string;
  storeType: 'fashion' | 'prime_mart';
  purchasePrice: number;
  sellingPrice: number;
  discountPrice: number | null;
  sizes: string[];
  colors: string[];
  stockQty: number;
  lowStockThreshold: number;
  isFeatured: boolean;
  isBestseller: boolean;
  isNewArrival: boolean;
  isAvailable: boolean;
  images: string[];
  description: string;
  descriptionUr: string;
}

export const OLD_FASHION_SKUS = [
  'MQ-MN-101',
  'MQ-MN-102',
  'MQ-WM-201',
  'MQ-WM-202',
  'MQ-KD-301',
  'MQ-KD-302',
  'MQ-AC-401',
  'MQ-AC-402',
];

export const CATALOG_V2_PRODUCTS: CatalogSeedProduct[] = [
  {
    sku: '003DDY25V8-21',
    articleNumber: '003DDY25V8-21',
    name: 'Sapphire Day To Day – Cream & Teal Floral 3 Piece Khaddar Suit',
    nameUr: 'سیفائر ڈے ٹو ڈے – 3 پیس پرنٹڈ پریمیم کھدر سوٹ (کریم و ٹیل)',
    category: "Women's Wear",
    subcategory: '3 Piece Unstitched',
    brand: 'Sapphire Day To Day',
    storeType: 'fashion',
    purchasePrice: 2100,
    sellingPrice: 2850,
    discountPrice: null,
    sizes: ['Unstitched 3-Pc'],
    colors: ['Cream', 'Teal', 'Green'],
    stockQty: 24,
    lowStockThreshold: 5,
    isFeatured: true,
    isBestseller: true,
    isNewArrival: true,
    isAvailable: true,
    images: ['/assets/aistudio/A_0bca34d9.png'],
    description: `Sapphire Day To Day – 3 Piece Printed Premium Khaddar Suit

Add elegance and sophistication to your everyday wardrobe with the Sapphire Day To Day 3 Piece Printed Premium Khaddar Suit. Featuring beautiful floral prints in refreshing shades of teal and green on a soft cream base, this outfit offers a perfect blend of traditional charm and modern style.

Crafted from premium khaddar fabric, this stylish ensemble is ideal for everyday wear and casual gatherings. The beautifully printed shirt and dupatta are paired with a dyed khaddar trouser to create a graceful and coordinated look.

Product Details:
- Brand: Sapphire – Day To Day
- Collection: 3 Piece Printed Premium Khaddar Suit
- Shirt: Printed Premium Khaddar
- Dupatta: Printed Premium Khaddar
- Trouser: Dyed Premium Khaddar
- Design: Elegant Floral & Traditional Print
- SKU: 003DDY25V8-21

Care Instructions:
- Home laundering recommended.
- Iron at moderate temperature.
- Do not expose damp fabric to strong sunlight.
- Do not use bleach or stain-removing chemicals.

Style: Elegant, comfortable and perfect for everyday wear.`,
    descriptionUr: `Sapphire Day To Day – 3 پیس پرنٹڈ پریمیم کھدر سوٹ

اپنے روزمرہ کے لباس میں خوبصورتی اور نفاست شامل کریں Sapphire Day To Day کے اس دلکش 3 پیس پرنٹڈ پریمیم کھدر سوٹ کے ساتھ۔ کریم رنگ کے خوبصورت بیس پر نیلے اور سبز رنگ کے دلکش پھولدار پرنٹس اس لباس کو ایک منفرد اور خوبصورت انداز دیتے ہیں۔

اعلیٰ معیار کے پریمیم کھدر فیبرک سے تیار کردہ یہ سوٹ آرام اور اسٹائل کا بہترین امتزاج ہے۔ اس کا خوبصورت پرنٹڈ شرٹ اور دوپٹہ، ڈائیڈ کھدر ٹراؤزر کے ساتھ مل کر ایک نفیس اور دلکش لک فراہم کرتا ہے۔

پروڈکٹ کی تفصیلات:
- برانڈ: Sapphire – Day To Day
- کلیکشن: 3 پیس پرنٹڈ پریمیم کھدر سوٹ
- شرٹ: پرنٹڈ پریمیم کھدر
- دوپٹہ: پرنٹڈ پریمیم کھدر
- ٹراؤزر: ڈائیڈ پریمیم کھدر
- ڈیزائن: خوبصورت پھولدار اور روایتی پرنٹ
- SKU: 003DDY25V8-21

دیکھ بھال کی ہدایات:
- گھر میں دھلائی کی سفارش کی جاتی ہے۔
- درمیانے درجہ حرارت پر استری کریں۔
- گیلے کپڑے کو تیز دھوپ میں نہ رکھیں۔
- بلیچ یا داغ صاف کرنے والے کیمیکلز استعمال نہ کریں۔

خاص بات: روزمرہ استعمال، آرام دہ پہناوے اور خوبصورت انداز کے لیے ایک بہترین انتخاب۔`,
  },
  {
    sku: 'BBA-V34-RED',
    articleNumber: 'BBA-V34-RED',
    name: 'Breeze By Amal – Vol 34 Red Floral & Geometric 2 Piece Suit',
    nameUr: 'بریزی بائے امل – والیوم 34 سرخ 2 پیس اَن سٹچڈ کھدر سوٹ',
    category: "Women's Wear",
    subcategory: '2 Piece Unstitched',
    brand: 'Breeze By Amal',
    storeType: 'fashion',
    purchasePrice: 1250,
    sellingPrice: 1700,
    discountPrice: null,
    sizes: ['Unstitched 2-Pc'],
    colors: ['Red'],
    stockQty: 26,
    lowStockThreshold: 5,
    isFeatured: true,
    isBestseller: false,
    isNewArrival: true,
    isAvailable: true,
    images: ['/assets/aistudio/B_80760d58.png'],
    description: `Breeze By Amal – Volume 34 | Premium Khaddar 2 Piece Unstitched Suit

Refresh your wardrobe with the stylish and elegant Breeze By Amal Volume 34 Premium Khaddar Collection. Featuring a beautiful vibrant red base with eye-catching floral prints and modern geometric patterns, this outfit offers a perfect combination of traditional charm and contemporary fashion.

Made from premium khaddar fabric, this 2-piece unstitched suit is designed to provide a stylish and comfortable look for everyday wear and casual occasions.

Product Details:
- Brand: Breeze By Amal
- Collection: Volume 34
- Fabric: Premium Khaddar
- Type: 2 Piece Unstitched Suit
- Design: Floral & Geometric Printed
- Color: Red
- Price on Original Label: Rs. 1,700

Why You'll Love It:
- Premium quality khaddar fabric
- Beautiful and trendy printed design
- Elegant and vibrant color combination
- Comfortable for everyday wear
- Perfect for casual styling

Style: Stay fashionable and comfortable with Breeze By Amal's beautiful Khaddar Collection.`,
    descriptionUr: `بریزی بائے امل – والیوم 34 | پریمیم کھدر 2 پیس اَن سٹچڈ سوٹ

اپنے لباس میں خوبصورتی اور جدید انداز شامل کریں بریزی بائے امل کے والیوم 34 پریمیم کھدر کلیکشن کے ساتھ۔ خوبصورت شوخ سرخ رنگ کے ساتھ دلکش پھولدار پرنٹس اور جدید جیومیٹرک ڈیزائن اس سوٹ کو ایک منفرد اور اسٹائلش لک دیتے ہیں۔

اعلیٰ معیار کے پریمیم کھدر فیبرک سے تیار کردہ یہ 2 پیس اَن سٹچڈ سوٹ روزمرہ استعمال اور عام تقریبات کے لیے ایک بہترین انتخاب ہے۔ اس کا خوبصورت ڈیزائن آپ کے انداز کو مزید دلکش بناتا ہے۔

پروڈکٹ کی تفصیلات:
- برانڈ: بریزی بائے امل
- کلیکشن: والیوم 34
- فیبرک: پریمیم کھدر
- قسم: 2 پیس اَن سٹچڈ سوٹ
- ڈیزائن: پھولدار اور جیومیٹرک پرنٹ
- رنگ: سرخ
- اصل لیبل پر قیمت: 1,700 روپے

اس سوٹ کی خاص خوبیاں:
- اعلیٰ معیار کا پریمیم کھدر کپڑا
- خوبصورت اور جدید پرنٹ
- دلکش اور شوخ رنگ
- روزمرہ استعمال کے لیے آرام دہ
- جدید اور نفیس انداز

خاص بات: بریزی بائے امل کے خوبصورت کھدر کلیکشن کے ساتھ آرام اور فیشن کا بہترین امتزاج۔`,
  },
  {
    sku: '003PEDY25V8-9',
    articleNumber: '003PEDY25V8-9',
    name: 'Sapphire Day To Day – Lime Green 3 Piece Printed Khaddar Suit',
    nameUr: 'سیفائر ڈے ٹو ڈے – لائم گرین 3 پیس پرنٹڈ پریمیم کھدر سوٹ',
    category: "Women's Wear",
    subcategory: '3 Piece Unstitched',
    brand: 'Sapphire Day To Day',
    storeType: 'fashion',
    purchasePrice: 2100,
    sellingPrice: 2850,
    discountPrice: null,
    sizes: ['Unstitched 3-Pc'],
    colors: ['Lime Green', 'White'],
    stockQty: 22,
    lowStockThreshold: 5,
    isFeatured: true,
    isBestseller: false,
    isNewArrival: true,
    isAvailable: true,
    images: ['/assets/aistudio/C_a84082d7.png'],
    description: `Sapphire Day To Day – 3 Piece Printed Premium Khaddar Suit

Add a refreshing touch of elegance to your wardrobe with the Sapphire Day To Day 3 Piece Printed Premium Khaddar Suit. Featuring a beautiful lime-green shade with delicate white floral prints and intricate traditional patterns, this outfit offers a perfect blend of elegance and everyday style.

Crafted from premium khaddar fabric, this beautiful ensemble includes a printed shirt and dupatta paired with a dyed khaddar trouser. Its vibrant color and graceful design make it a lovely choice for casual wear and everyday occasions.

Product Details:
- Brand: Sapphire Day To Day
- Collection: 3 Piece Printed Premium Khaddar Suit
- Shirt: Printed Premium Khaddar
- Dupatta: Printed Premium Khaddar
- Trouser: Dyed Premium Khaddar
- Color: Lime Green
- Design: Floral & Traditional Printed Pattern
- SKU: 003PEDY25V8-9

Care Instructions:
- Home laundering recommended.
- Iron at moderate temperature.
- Do not expose damp fabric to strong sunlight.
- Do not use bleach or stain-removing chemicals.

Style: A beautiful combination of comfort, elegance and traditional charm for your everyday wardrobe.`,
    descriptionUr: `Sapphire Day To Day – 3 پیس پرنٹڈ پریمیم کھدر سوٹ

اپنے روزمرہ کے لباس میں خوبصورتی اور دلکشی شامل کریں Sapphire Day To Day کے اس خوبصورت 3 پیس پرنٹڈ پریمیم کھدر سوٹ کے ساتھ۔ دلکش لائم گرین رنگ کے ساتھ سفید پھولدار پرنٹس اور خوبصورت روایتی ڈیزائن اس لباس کو ایک منفرد اور نفیس انداز دیتے ہیں۔

اعلیٰ معیار کے پریمیم کھدر فیبرک سے تیار کردہ اس خوبصورت سوٹ میں پرنٹڈ شرٹ اور دوپٹہ شامل ہیں، جبکہ ڈائیڈ کھدر ٹراؤزر اس کے انداز کو مزید مکمل بناتا ہے۔ اس کا خوبصورت رنگ اور دلکش ڈیزائن روزمرہ استعمال اور عام تقریبات کے لیے بہترین انتخاب ہے۔

پروڈکٹ کی تفصیلات:
- برانڈ: Sapphire Day To Day
- کلیکشن: 3 پیس پرنٹڈ پریمیم کھدر سوٹ
- شرٹ: پرنٹڈ پریمیم کھدر
- دوپٹہ: پرنٹڈ پریمیم کھدر
- ٹراؤزر: ڈائیڈ پریمیم کھدر
- رنگ: لائم گرین
- ڈیزائن: خوبصورت پھولدار اور روایتی پرنٹ
- SKU: 003PEDY25V8-9

دیکھ بھال کی ہدایات:
- گھر میں دھلائی کی سفارش کی جاتی ہے۔
- درمیانے درجہ حرارت پر استری کریں۔
- گیلے کپڑے کو تیز دھوپ میں نہ رکھیں۔
- بلیچ یا داغ صاف کرنے والے کیمیکلز استعمال نہ کریں۔

خاص بات: آرام، خوبصورتی اور روایتی انداز کا بہترین امتزاج، جو آپ کے روزمرہ لباس کو مزید دلکش بنائے۔`,
  },
  {
    sku: 'BBA-V27-PTW',
    articleNumber: 'BBA-V27-PTW',
    name: 'Bareezé By Amal – Vol 27 Patchwork Khaddar 2 Piece Suit',
    nameUr: 'بریزی بائے امل – والیوم 27 پیچ ورک 2 پیس اَن سٹچڈ کھدر سوٹ',
    category: "Women's Wear",
    subcategory: '2 Piece Unstitched',
    brand: 'Bareezé By Amal',
    storeType: 'fashion',
    purchasePrice: 1250,
    sellingPrice: 1700,
    discountPrice: null,
    sizes: ['Unstitched 2-Pc'],
    colors: ['Maroon', 'Black', 'Beige', 'Cream'],
    stockQty: 20,
    lowStockThreshold: 5,
    isFeatured: false,
    isBestseller: false,
    isNewArrival: false,
    isAvailable: true,
    images: ['/assets/aistudio/D_0ec5653d.png'],
    description: `Bareezé By Amal – Volume 27 | Premium Khaddar 2 Piece Unstitched Suit

Upgrade your winter wardrobe with the elegant Bareezé By Amal Volume 27 Premium Khaddar Collection. Featuring a stunning combination of maroon, black, beige and cream shades, this outfit showcases beautiful patchwork-inspired prints with floral and traditional patterns.

Made from premium khaddar fabric, this 2-piece unstitched suit offers a perfect blend of comfort, elegance and contemporary style. Its unique printed design makes it a beautiful choice for everyday wear and casual occasions.

Product Details:
- Brand: Bareezé By Amal
- Collection: Volume 27
- Fabric: Premium Khaddar
- Type: 2 Piece Unstitched Suit
- Design: Floral, Paisley & Patchwork-Inspired Print
- Colors: Maroon, Black, Beige & Cream
- Price on Original Label: Rs. 1,700

Why You'll Love It:
- Premium quality khaddar fabric
- Unique and eye-catching printed design
- Beautiful traditional color combination
- Comfortable for everyday wear
- Perfect for stylish winter outfits

Care Instructions:
- Home laundering recommended.
- Iron at moderate temperature.
- Do not expose damp fabric to strong sunlight.
- Avoid bleach and stain-removing chemicals.

Bring timeless elegance to your wardrobe with Bareezé By Amal!`,
    descriptionUr: `بریزی بائے امل – والیوم 27 | پریمیم کھدر 2 پیس اَن سٹچڈ سوٹ

اپنے ونٹر کلیکشن کو مزید خوبصورت بنائیں بریزی بائے امل کے والیوم 27 پریمیم کھدر کلیکشن کے ساتھ۔ اس سوٹ میں میرون، کالے، بیج اور کریم رنگوں کا خوبصورت امتزاج پیش کیا گیا ہے، جس پر دلکش پھولدار، روایتی اور پیچ ورک اسٹائل کے پرنٹس موجود ہیں۔

اعلیٰ معیار کے پریمیم کھدر فیبرک سے تیار کردہ یہ 2 پیس اَن سٹچڈ سوٹ آرام، خوبصورتی اور جدید فیشن کا بہترین امتزاج ہے۔ اس کا منفرد ڈیزائن روزمرہ استعمال اور عام تقریبات کے لیے ایک بہترین انتخاب ہے۔

پروڈکٹ کی تفصیلات:
- برانڈ: Bareezé By Amal
- کلیکشن: والیوم 27
- فیبرک: پریمیم کھدر
- قسم: 2 پیس اَن سٹچڈ سوٹ
- ڈیزائن: پھولدار، پیسلے اور پیچ ورک اسٹائل پرنٹ
- رنگ: میرون، کالا، بیج اور کریم
- اصل لیبل پر قیمت: 1,700 روپے

اس سوٹ کی خاص خوبیاں:
- اعلیٰ معیار کا پریمیم کھدر کپڑا
- منفرد اور دلکش پرنٹ
- خوبصورت روایتی رنگوں کا امتزاج
- روزمرہ استعمال کے لیے آرام دہ
- سردیوں کے لیے خوبصورت اور اسٹائلش انتخاب

دیکھ بھال کی ہدایات:
- گھر میں دھلائی کی سفارش کی جاتی ہے۔
- درمیانے درجہ حرارت پر استری کریں۔
- گیلے کپڑے کو تیز دھوپ میں نہ رکھیں۔
- بلیچ یا داغ صاف کرنے والے کیمیکلز سے پرہیز کریں۔

بریزی بائے امل کے ساتھ اپنے انداز میں خوبصورتی اور نفاست شامل کریں!`,
  },
  {
    sku: 'BBA-V33-BLF',
    articleNumber: 'BBA-V33-BLF',
    name: 'Bareezé By Amal – Vol 33 Blue & White Floral 2 Piece Suit',
    nameUr: 'بریزی بائے امل – والیوم 33 نیلا و سفید فلورل 2 پیس کھدر سوٹ',
    category: "Women's Wear",
    subcategory: '2 Piece Unstitched',
    brand: 'Bareezé By Amal',
    storeType: 'fashion',
    purchasePrice: 1250,
    sellingPrice: 1700,
    discountPrice: null,
    sizes: ['Unstitched 2-Pc'],
    colors: ['Blue', 'White'],
    stockQty: 25,
    lowStockThreshold: 5,
    isFeatured: false,
    isBestseller: false,
    isNewArrival: true,
    isAvailable: true,
    images: ['/assets/aistudio/E_8abbc20a.png'],
    description: `Bareezé By Amal – Volume 33 | Premium Khaddar 2 Piece Unstitched Suit

Refresh your wardrobe with the elegant Bareezé By Amal Volume 33 Premium Khaddar Collection. Featuring a beautiful white base with stunning blue floral prints, this outfit offers a perfect blend of sophistication, elegance and modern style.

Made from premium khaddar fabric, this 2-piece unstitched suit includes a beautifully printed shirt and matching trousers. Its fresh blue and white color combination creates a graceful look, making it an excellent choice for everyday wear and casual occasions.

Product Details:
- Brand: Bareezé By Amal
- Collection: Volume 33
- Fabric: Premium Khaddar
- Type: 2 Piece Unstitched Suit
- Shirt: Printed Premium Khaddar
- Trouser: Matching Printed Khaddar
- Color: Blue & White
- Design: Elegant Floral Print
- Price on Original Label: Rs. 1,700

Why You'll Love It:
- Premium quality khaddar fabric
- Beautiful blue floral pattern
- Elegant and refreshing color combination
- Stylish and comfortable design
- Perfect for everyday and casual wear

Care Instructions:
- Home laundering recommended.
- Iron at moderate temperature.
- Do not expose damp fabric to strong sunlight.
- Avoid using bleach or harsh stain-removing chemicals.

Add timeless elegance to your wardrobe with Bareezé By Amal!`,
    descriptionUr: `بریزی بائے امل – والیوم 33 | پریمیم کھدر 2 پیس اَن سٹچڈ سوٹ

اپنے لباس میں خوبصورتی اور نفاست شامل کریں بریزی بائے امل کے والیوم 33 پریمیم کھدر کلیکشن کے ساتھ۔ سفید رنگ کے خوبصورت بیس پر نیلے رنگ کے دلکش پھولدار پرنٹس اس سوٹ کو ایک منفرد، نفیس اور جدید انداز دیتے ہیں۔

اعلیٰ معیار کے پریمیم کھدر فیبرک سے تیار کردہ اس 2 پیس اَن سٹچڈ سوٹ میں خوبصورت پرنٹڈ شرٹ اور میچنگ ٹراؤزر شامل ہیں۔ نیلے اور سفید رنگوں کا حسین امتزاج اسے روزمرہ استعمال اور عام تقریبات کے لیے ایک بہترین انتخاب بناتا ہے۔

پروڈکٹ کی تفصیلات:
- برانڈ: Bareezé By Amal
- کلیکشن: والیوم 33
- فیبرک: پریمیم کھدر
- قسم: 2 پیس اَن سٹچڈ سوٹ
- شرٹ: پرنٹڈ پریمیم کھدر
- ٹراؤزر: میچنگ پرنٹڈ کھدر
- رنگ: نیلا اور سفید
- ڈیزائن: خوبصورت پھولدار پرنٹ
- اصل لیبل پر قیمت: 1,700 روپے

اس سوٹ کی خاص خوبیاں:
- اعلیٰ معیار کا پریمیم کھدر کپڑا
- خوبصورت نیلے پھولدار پرنٹس
- دلکش نیلے اور سفید رنگوں کا امتزاج
- جدید اور نفیس ڈیزائن
- روزمرہ استعمال کے لیے بہترین انتخاب

دیکھ بھال کی ہدایات:
- گھر میں دھلائی کی سفارش کی جاتی ہے۔
- درمیانے درجہ حرارت پر استری کریں۔
- گیلے کپڑے کو تیز دھوپ میں نہ رکھیں۔
- بلیچ یا سخت داغ صاف کرنے والے کیمیکلز استعمال نہ کریں۔

بریزی بائے امل کے ساتھ اپنے انداز کو مزید خوبصورت اور دلکش بنائیں!`,
  },
  {
    sku: '003PEDY25V8-8',
    articleNumber: '003PEDY25V8-8',
    name: 'Bareezé By Amal – Vol 28 Beige & Black Floral 2 Piece Suit',
    nameUr: 'بریزی بائے امل – والیوم 28 بیج و بلیک فلورل 2 پیس کھدر سوٹ',
    category: "Women's Wear",
    subcategory: '2 Piece Unstitched',
    brand: 'Bareezé By Amal',
    storeType: 'fashion',
    purchasePrice: 1250,
    sellingPrice: 1700,
    discountPrice: null,
    sizes: ['Unstitched 2-Pc'],
    colors: ['Beige', 'Black'],
    stockQty: 21,
    lowStockThreshold: 5,
    isFeatured: false,
    isBestseller: true,
    isNewArrival: false,
    isAvailable: true,
    images: ['/assets/aistudio/F_7987cb9e.png'],
    description: `Bareezé By Amal – Volume 28 | Premium Khaddar 2 Piece Unstitched Suit

Give your wardrobe a touch of timeless elegance with the Bareezé By Amal Volume 28 Premium Khaddar Collection. Featuring a beautiful beige base with bold black floral prints, this outfit offers a perfect combination of classic charm and modern style.

Crafted from premium khaddar fabric, this 2-piece unstitched suit includes a beautifully printed shirt and matching trousers. The striking black floral patterns create an elegant and sophisticated look, making it a wonderful choice for everyday wear and casual occasions.

Product Details:
- Brand: Bareezé By Amal
- Collection: Volume 28
- Fabric: Premium Khaddar
- Type: 2 Piece Unstitched Suit
- Shirt: Printed Premium Khaddar
- Trouser: Matching Printed Khaddar
- Color: Beige & Black
- Design: Bold Floral Print
- SKU: 003PEDY25V8-8

Why You'll Love It:
- Premium quality khaddar fabric
- Beautiful black floral patterns
- Elegant and timeless color combination
- Comfortable and stylish design
- Perfect for everyday and casual wear

Care Instructions:
- Home laundering recommended.
- Iron at moderate temperature.
- Do not expose damp fabric to strong sunlight.
- Avoid bleach and harsh stain-removing chemicals.

Enjoy effortless elegance and comfort with Bareezé By Amal!`,
    descriptionUr: `بریزی بائے امل – والیوم 28 | پریمیم کھدر 2 پیس اَن سٹچڈ سوٹ

اپنے لباس میں خوبصورتی اور نفاست کا اضافہ کریں بریزی بائے امل کے والیوم 28 پریمیم کھدر کلیکشن کے ساتھ۔ خوبصورت بیج رنگ کے بیس پر سیاہ رنگ کے دلکش پھولدار پرنٹس اس سوٹ کو ایک منفرد، کلاسک اور جدید انداز دیتے ہیں۔

اعلیٰ معیار کے پریمیم کھدر فیبرک سے تیار کردہ اس 2 پیس اَن سٹچڈ سوٹ میں خوبصورت پرنٹڈ شرٹ اور میچنگ ٹراؤزر شامل ہیں۔ اس کا دلکش بلیک فلورل ڈیزائن آپ کی شخصیت کو مزید نفیس اور خوبصورت بناتا ہے۔ یہ سوٹ روزمرہ استعمال اور عام تقریبات کے لیے بہترین انتخاب ہے۔

پروڈکٹ کی تفصیلات:
- برانڈ: Bareezé By Amal
- کلیکشن: والیوم 28
- فیبرک: پریمیم کھدر
- قسم: 2 پیس اَن سٹچڈ سوٹ
- شرٹ: پرنٹڈ پریمیم کھدر
- ٹراؤزر: میچنگ پرنٹڈ کھدر
- رنگ: بیج اور کالا
- ڈیزائن: خوبصورت سیاہ پھولدار پرنٹ
- SKU: 003PEDY25V8-8

اس سوٹ کی خاص خوبیاں:
- اعلیٰ معیار کا پریمیم کھدر کپڑا
- خوبصورت سیاہ پھولدار پرنٹس
- بیج اور کالے رنگ کا دلکش امتزاج
- نفیس اور جدید ڈیزائن
- روزمرہ استعمال کے لیے آرام دہ

دیکھ بھال کی ہدایات:
- گھر میں دھلائی کی سفارش کی جاتی ہے۔
- درمیانے درجہ حرارت پر استری کریں۔
- گیلے کپڑے کو تیز دھوپ میں نہ رکھیں۔
- بلیچ یا سخت داغ صاف کرنے والے کیمیکلز استعمال نہ کریں۔

بریزی بائے امل کے ساتھ اپنے انداز کو خوبصورت اور پُرکشش بنائیں!`,
  },
  {
    sku: '003PEDY25V8-4',
    articleNumber: '003PEDY25V8-4',
    name: 'Bareezé By Amal – Vol 34 Deep Plum & White Abstract 2 Piece Suit',
    nameUr: 'بریزی بائے امل – والیوم 34 گہرا میرون و سفید پرنٹ 2 پیس کھدر سوٹ',
    category: "Women's Wear",
    subcategory: '2 Piece Unstitched',
    brand: 'Bareezé By Amal',
    storeType: 'fashion',
    purchasePrice: 1250,
    sellingPrice: 1700,
    discountPrice: null,
    sizes: ['Unstitched 2-Pc'],
    colors: ['Deep Plum', 'Maroon', 'White'],
    stockQty: 22,
    lowStockThreshold: 5,
    isFeatured: true,
    isBestseller: false,
    isNewArrival: true,
    isAvailable: true,
    images: ['/assets/aistudio/G_8a2dd4af.png'],
    description: `Bareezé By Amal – Volume 34 | Premium Khaddar 2 Piece Unstitched Suit

Add a touch of elegance and sophistication to your wardrobe with the Bareezé By Amal Volume 34 Premium Khaddar Collection. Featuring a beautiful deep plum/maroon base with eye-catching white abstract prints, this outfit offers a perfect blend of traditional charm and modern fashion.

Crafted from premium khaddar fabric, this 2-piece unstitched suit includes a stylish printed shirt and matching trousers. The unique geometric-inspired pattern and delicate detailing on the sleeves and shirt hem create a graceful and fashionable look.

Product Details:
- Brand: Bareezé By Amal
- Collection: Volume 34
- Fabric: Premium Khaddar
- Type: 2 Piece Unstitched Suit
- Shirt: Printed Premium Khaddar
- Trouser: Matching Premium Khaddar
- Color: Deep Plum / Maroon with White Print
- Design: Abstract & Geometric Print
- Price on Original Label: Rs. 1,700
- SKU: 003PEDY25V8-4

Why You'll Love It:
- Premium quality khaddar fabric
- Beautiful and unique printed design
- Elegant deep plum color combination
- Stylish detailing on sleeves and shirt hem
- Comfortable for everyday and casual wear

Care Instructions:
- Home laundering recommended.
- Iron at moderate temperature.
- Do not expose damp fabric to strong sunlight.
- Avoid bleach and stain-removing chemicals.

Refresh your wardrobe with the timeless style of Bareezé By Amal!`,
    descriptionUr: `بریزی بائے امل – والیوم 34 | پریمیم کھدر 2 پیس اَن سٹچڈ سوٹ

اپنے لباس میں خوبصورتی اور نفاست شامل کریں بریزی بائے امل کے والیوم 34 پریمیم کھدر کلیکشن کے ساتھ۔ گہرے میرون رنگ کے خوبصورت بیس پر سفید رنگ کے دلکش اور منفرد پرنٹس اس سوٹ کو ایک جدید اور نفیس انداز دیتے ہیں۔

اعلیٰ معیار کے پریمیم کھدر فیبرک سے تیار کردہ اس 2 پیس اَن سٹچڈ سوٹ میں خوبصورت پرنٹڈ شرٹ اور میچنگ ٹراؤزر شامل ہیں۔ اس کا منفرد جیومیٹرک اسٹائل پرنٹ اور آستینوں و شرٹ کے دامن پر خوبصورت باریک تفصیلات اس لباس کی دلکشی میں مزید اضافہ کرتی ہیں۔

پروڈکٹ کی تفصیلات:
- برانڈ: Bareezé By Amal
- کلیکشن: والیوم 34
- فیبرک: پریمیم کھدر
- قسم: 2 پیس اَن سٹچڈ سوٹ
- شرٹ: پرنٹڈ پریمیم کھدر
- ٹراؤزر: میچنگ پریمیم کھدر
- رنگ: گہرا میرون اور سفید پرنٹ
- ڈیزائن: منفرد جیومیٹرک اور ایبسٹریکٹ پرنٹ
- اصل لیبل پر قیمت: 1,700 روپے
- SKU: 003PEDY25V8-4

اس سوٹ کی خاص خوبیاں:
- اعلیٰ معیار کا پریمیم کھدر کپڑا
- خوبصورت اور منفرد پرنٹ
- دلکش گہرے میرون رنگ کا امتزاج
- آستینوں اور دامن پر نفیس تفصیلات
- روزمرہ استعمال کے لیے آرام دہ اور اسٹائلش

دیکھ بھال کی ہدایات:
- گھر میں دھلائی کی سفارش کی جاتی ہے۔
- درمیانے درجہ حرارت پر استری کریں۔
- گیلے کپڑے کو تیز دھوپ میں نہ رکھیں۔
- بلیچ یا داغ صاف کرنے والے کیمیکلز استعمال نہ کریں۔

بریزی بائے امل کے ساتھ اپنے روزمرہ انداز کو مزید خوبصورت اور پُرکشش بنائیں!`,
  },
  {
    sku: '003PEDY25V8-5',
    articleNumber: '003PEDY25V8-5',
    name: 'Bareezé By Amal – Vol 28 Multicolor Geometric Stripes 2 Piece Suit',
    nameUr: 'بریزی بائے امل – والیوم 28 ملٹی کلر جیومیٹرک 2 پیس کھدر سوٹ',
    category: "Women's Wear",
    subcategory: '2 Piece Unstitched',
    brand: 'Bareezé By Amal',
    storeType: 'fashion',
    purchasePrice: 1250,
    sellingPrice: 1700,
    discountPrice: null,
    sizes: ['Unstitched 2-Pc'],
    colors: ['Navy Blue', 'Red', 'Mustard', 'Cream'],
    stockQty: 19,
    lowStockThreshold: 5,
    isFeatured: false,
    isBestseller: false,
    isNewArrival: false,
    isAvailable: true,
    images: ['/assets/aistudio/H_50c47e44.png'],
    description: `Bareezé By Amal – Volume 28 | Premium Khaddar 2 Piece Unstitched Suit

Upgrade your wardrobe with the beautiful Bareezé By Amal Volume 28 Premium Khaddar Collection. Featuring a stunning combination of navy blue, red, mustard and cream geometric prints, this outfit brings together traditional patterns and modern elegance.

Made from premium khaddar fabric, this 2-piece unstitched suit includes a stylish printed shirt and matching trousers. Its eye-catching vertical patterns and vibrant color combination make it a perfect choice for everyday wear and casual occasions.

Product Details:
- Brand: Bareezé By Amal
- Collection: Volume 28
- Fabric: Premium Khaddar
- Type: 2 Piece Unstitched Suit
- Shirt: Printed Khaddar
- Trouser: Matching Printed Khaddar
- Colors: Navy Blue, Red, Mustard & Cream
- Design: Multicolor Geometric Print
- Price on Original Label: Rs. 1,700
- SKU: 003PEDY25V8-5

Why You'll Love It:
- Premium quality khaddar fabric
- Beautiful multicolor geometric patterns
- Stylish and elegant color combination
- Comfortable and fashionable design
- Perfect for daily and casual wear

Care Instructions:
- Home laundering recommended.
- Iron at moderate temperature.
- Do not expose damp fabric to strong sunlight.
- Avoid bleach and harsh stain-removing chemicals.

Bring color, comfort and elegance to your everyday style with Bareezé By Amal!`,
    descriptionUr: `بریزی بائے امل – والیوم 28 | پریمیم کھدر 2 پیس اَن سٹچڈ سوٹ

اپنے روزمرہ لباس کو خوبصورت اور منفرد بنائیں بریزی بائے امل کے والیوم 28 پریمیم کھدر کلیکشن کے ساتھ۔ نیوی بلیو، سرخ، مسٹرڈ اور کریم رنگوں کے دلکش امتزاج پر مشتمل خوبصورت جیومیٹرک پرنٹس اس سوٹ کو ایک جدید اور روایتی انداز دیتے ہیں۔

اعلیٰ معیار کے پریمیم کھدر فیبرک سے تیار کردہ اس 2 پیس اَن سٹچڈ سوٹ میں خوبصورت پرنٹڈ شرٹ اور میچنگ ٹراؤزر شامل ہیں۔ اس کے دلکش عمودی پرنٹس اور خوبصورت رنگوں کا امتزاج آپ کی شخصیت کو مزید پرکشش بناتا ہے۔ یہ سوٹ روزمرہ استعمال اور عام تقریبات کے لیے بہترین انتخاب ہے۔

پروڈکٹ کی تفصیلات:
- برانڈ: Bareezé By Amal
- کلیکشن: والیوم 28
- فیبرک: پریمیم کھدر
- قسم: 2 پیس اَن سٹچڈ سوٹ
- شرٹ: پرنٹڈ کھدر
- ٹراؤزر: میچنگ پرنٹڈ کھدر
- رنگ: نیوی بلیو، سرخ، مسٹرڈ اور کریم
- ڈیزائن: ملٹی کلر جیومیٹرک پرنٹ
- اصل لیبل پر قیمت: 1,700 روپے
- SKU: 003PEDY25V8-5

اس سوٹ کی خاص خوبیاں:
- اعلیٰ معیار کا پریمیم کھدر کپڑا
- خوبصورت ملٹی کلر جیومیٹرک پرنٹس
- دلکش اور منفرد رنگوں کا امتزاج
- جدید اور نفیس ڈیزائن
- روزمرہ استعمال کے لیے آرام دہ

دیکھ بھال کی ہدایات:
- گھر میں دھلائی کی سفارش کی جاتی ہے۔
- درمیانے درجہ حرارت پر استری کریں۔
- گیلے کپڑے کو تیز دھوپ میں نہ رکھیں۔
- بلیچ یا سخت داغ صاف کرنے والے کیمیکلز استعمال نہ کریں۔

بریزی بائے امل کے ساتھ اپنے روزمرہ انداز میں خوبصورتی اور رنگوں کی دلکشی شامل کریں!`,
  },
  {
    sku: '003PEDY25V8-6',
    articleNumber: '003PEDY25V8-6',
    name: 'Bareezé By Amal – Vol 34 Festive Stripes Floral 2 Piece Suit',
    nameUr: 'بریزی بائے امل – والیوم 34 ملٹی کلر اسٹرائپس 2 پیس کھدر سوٹ',
    category: "Women's Wear",
    subcategory: '2 Piece Unstitched',
    brand: 'Bareezé By Amal',
    storeType: 'fashion',
    purchasePrice: 1250,
    sellingPrice: 1700,
    discountPrice: null,
    sizes: ['Unstitched 2-Pc'],
    colors: ['Red', 'Orange', 'Green', 'Black'],
    stockQty: 23,
    lowStockThreshold: 5,
    isFeatured: false,
    isBestseller: false,
    isNewArrival: false,
    isAvailable: true,
    images: ['/assets/aistudio/I_df64b944.png'],
    description: `Bareezé By Amal – Volume 34 | Premium Khaddar 2 Piece Unstitched Suit

Add a vibrant touch of style to your wardrobe with the Bareezé By Amal Volume 34 Premium Khaddar Collection. Featuring a beautiful combination of red, orange, green and black with eye-catching geometric floral patterns, this outfit brings together traditional charm and contemporary fashion.

Made from premium khaddar fabric, this 2-piece unstitched suit includes a stylish printed shirt and matching trousers. Its bold vertical stripes and unique geometric motifs create a graceful and fashionable look, making it a lovely choice for everyday wear and casual occasions.

Product Details:
- Brand: Bareezé By Amal
- Collection: Volume 34
- Fabric: Premium Khaddar
- Type: 2 Piece Unstitched Suit
- Shirt: Printed Khaddar
- Trouser: Matching Printed Khaddar
- Colors: Red, Orange, Green & Black
- Design: Multicolor Stripes with Geometric Floral Print
- Price on Original Label: Rs. 1,700
- SKU: 003PEDY25V8-6

Why You'll Love It:
- Premium quality khaddar fabric
- Vibrant and attractive color combination
- Unique geometric floral patterns
- Stylish shirt and matching trouser
- Comfortable for everyday and casual wear

Care Instructions:
- Home laundering recommended.
- Iron at moderate temperature.
- Do not expose damp fabric to strong sunlight.
- Avoid bleach and harsh stain-removing chemicals.

Make every day stylish and colorful with Bareezé By Amal!`,
    descriptionUr: `بریزی بائے امل – والیوم 34 | پریمیم کھدر 2 پیس اَن سٹچڈ سوٹ

اپنے لباس میں رنگوں کی خوبصورتی اور جدید انداز شامل کریں بریزی بائے امل کے والیوم 34 پریمیم کھدر کلیکشن کے ساتھ۔ سرخ، نارنجی، سبز اور کالے رنگوں کے حسین امتزاج کے ساتھ خوبصورت جیومیٹرک پھولدار پرنٹس اس سوٹ کو ایک منفرد اور دلکش انداز دیتے ہیں۔

اعلیٰ معیار کے پریمیم کھدر فیبرک سے تیار کردہ اس 2 پیس اَن سٹچڈ سوٹ میں خوبصورت پرنٹڈ شرٹ اور میچنگ ٹراؤزر شامل ہیں۔ اس کے خوبصورت عمودی رنگین ڈیزائن اور منفرد جیومیٹرک پرنٹس آپ کی شخصیت کو مزید پرکشش بناتے ہیں۔ یہ سوٹ روزمرہ استعمال اور عام تقریبات کے لیے بہترین انتخاب ہے۔

پروڈکٹ کی تفصیلات:
- برانڈ: Bareezé By Amal
- کلیکشن: والیوم 34
- فیبرک: پریمیم کھدر
- قسم: 2 پیس اَن سٹچڈ سوٹ
- شرٹ: پرنٹڈ کھدر
- ٹراؤزر: میچنگ پرنٹڈ کھدر
- رنگ: سرخ، نارنجی، سبز اور کالا
- ڈیزائن: ملٹی کلر اسٹرائپس اور جیومیٹرک پھولدار پرنٹ
- اصل لیبل پر قیمت: 1,700 روپے
- SKU: 003PEDY25V8-6

اس سوٹ کی خاص خوبیاں:
- اعلیٰ معیار کا پریمیم کھدر کپڑا
- خوبصورت اور دلکش رنگوں کا امتزاج
- منفرد جیومیٹرک پھولدار پرنٹس
- اسٹائلش شرٹ اور میچنگ ٹراؤزر
- روزمرہ استعمال کے لیے آرام دہ اور خوبصورت

دیکھ بھال کی ہدایات:
- گھر میں دھلائی کی سفارش کی جاتی ہے۔
- درمیانے درجہ حرارت پر استری کریں۔
- گیلے کپڑے کو تیز دھوپ میں نہ رکھیں۔
- بلیچ یا سخت داغ صاف کرنے والے کیمیکلز استعمال نہ کریں۔

بریزی بائے امل کے ساتھ اپنے انداز کو مزید خوبصورت اور رنگین بنائیں!`,
  },
  {
    sku: '003PEDY25V8-3',
    articleNumber: '003PEDY25V8-3',
    name: 'Bareezé By Amal – Vol 34 Chevron & Zigzag Khaddar 2 Piece Suit',
    nameUr: 'بریزی بائے امل – والیوم 34 زیگ زیگ و شیورون 2 پیس کھدر سوٹ',
    category: "Women's Wear",
    subcategory: '2 Piece Unstitched',
    brand: 'Bareezé By Amal',
    storeType: 'fashion',
    purchasePrice: 1250,
    sellingPrice: 1700,
    discountPrice: null,
    sizes: ['Unstitched 2-Pc'],
    colors: ['Turquoise', 'Pink', 'Yellow', 'Purple'],
    stockQty: 20,
    lowStockThreshold: 5,
    isFeatured: false,
    isBestseller: false,
    isNewArrival: true,
    isAvailable: true,
    images: ['/assets/aistudio/J_2f95f508.png'],
    description: `Bareezé By Amal – Volume 34 | Premium Khaddar 2 Piece Unstitched Suit

Add a vibrant and stylish touch to your wardrobe with the Bareezé By Amal Volume 34 Premium Khaddar Collection. Featuring a beautiful combination of turquoise, pink, yellow, purple, orange and blue shades, this outfit showcases an eye-catching chevron and zigzag pattern.

Crafted from premium khaddar fabric, this 2-piece unstitched suit includes a beautifully printed shirt and matching trousers. Its colorful geometric design gives a modern yet elegant look, making it a perfect choice for everyday wear and casual gatherings.

Product Details:
- Brand: Bareezé By Amal
- Collection: Volume 34
- Fabric: Premium Khaddar
- Type: 2 Piece Unstitched Suit
- Shirt: Printed Khaddar
- Trouser: Matching Printed Khaddar
- Design: Multicolor Chevron & Zigzag Print
- Price: Rs. 1,700
- SKU: 003PEDY25V8-3

Care Instructions:
- Home laundering recommended.
- Iron at moderate temperature.
- Do not expose damp fabric to strong sunlight.
- Avoid bleach and harsh stain-removing chemicals.

Refresh your wardrobe with this beautiful and colorful Bareezé collection!`,
    descriptionUr: `بریزی بائے امل – والیوم 34 | پریمیم کھدر 2 پیس اَن سٹچڈ سوٹ

اپنے لباس کو خوبصورت اور دلکش رنگوں سے سجائیں بریزی بائے امل کے والیوم 34 پریمیم کھدر کلیکشن کے ساتھ۔

اس خوبصورت سوٹ میں فیروزی، گلابی، پیلا، جامنی، نارنجی اور نیلے رنگوں کا دلکش امتزاج موجود ہے۔ اس کا منفرد زیگ زیگ اور شیورون پرنٹ اسے جدید اور اسٹائلش لک دیتا ہے۔

اعلیٰ معیار کے پریمیم کھدر فیبرک سے تیار کردہ اس 2 پیس اَن سٹچڈ سوٹ میں خوبصورت پرنٹڈ شرٹ اور میچنگ ٹراؤزر شامل ہیں۔ اس کا رنگین اور منفرد ڈیزائن روزمرہ استعمال اور عام تقریبات کے لیے بہترین انتخاب ہے۔

پروڈکٹ کی تفصیلات:
- برانڈ: Bareezé By Amal
- کلیکشن: والیوم 34
- فیبرک: پریمیم کھدر
- قسم: 2 پیس اَن سٹچڈ سوٹ
- شرٹ: پرنٹڈ کھدر
- ٹراؤزر: میچنگ پرنٹڈ کھدر
- ڈیزائن: ملٹی کلر زیگ زیگ اور شیورون پرنٹ
- قیمت: 1,700 روپے
- SKU: 003PEDY25V8-3

دیکھ بھال کی ہدایات:
- گھر میں دھلائی کی سفارش کی جاتی ہے۔
- درمیانے درجہ حرارت پر استری کریں۔
- گیلے کپڑے کو تیز دھوپ میں نہ رکھیں۔
- بلیچ یا سخت کیمیکلز استعمال نہ کریں۔

بریزی بائے امل کے خوبصورت رنگوں کے ساتھ اپنے انداز کو مزید منفرد بنائیں!`,
  },
  {
    sku: '003PEDY25V8-7',
    articleNumber: '003PEDY25V8-7',
    name: 'Bareezé By Amal – Vol 32 Navy Blue & Yellow Leaf 2 Piece Suit',
    nameUr: 'بریزی بائے امل – والیوم 32 نیوی بلیو و پیلا پرنٹ 2 پیس کھدر سوٹ',
    category: "Women's Wear",
    subcategory: '2 Piece Unstitched',
    brand: 'Bareezé By Amal',
    storeType: 'fashion',
    purchasePrice: 1350,
    sellingPrice: 1800,
    discountPrice: null,
    sizes: ['Unstitched 2-Pc'],
    colors: ['Navy Blue', 'Yellow'],
    stockQty: 24,
    lowStockThreshold: 5,
    isFeatured: true,
    isBestseller: true,
    isNewArrival: false,
    isAvailable: true,
    images: ['/assets/aistudio/K_49021114.png'],
    description: `Bareezé By Amal – Volume 32 | Premium Khaddar 2 Piece Unstitched Suit

Upgrade your winter wardrobe with the elegant Bareezé By Amal Volume 32 Premium Khaddar Collection. Featuring a beautiful navy blue base with eye-catching yellow leaf prints and delicate decorative details, this outfit offers a perfect blend of traditional charm and modern style.

Made from premium khaddar fabric, this 2-piece unstitched suit includes a beautifully printed shirt and matching trousers. The stylish leaf patterns, attractive sleeve details, and coordinated trouser design make it a graceful choice for everyday wear and casual gatherings.

Product Details:
- Brand: Bareezé By Amal
- Collection: Volume 32
- Fabric: Premium Khaddar
- Type: 2 Piece Unstitched Suit
- Shirt: Printed Khaddar
- Trouser: Matching Printed Khaddar
- Color: Navy Blue & Yellow
- Design: Elegant Leaf Print
- Price: Rs. 1,800
- SKU: 003PEDY25V8-7

Care Instructions:
- Home laundering recommended.
- Iron at moderate temperature.
- Do not expose damp fabric to strong sunlight.
- Avoid bleach and harsh stain-removing chemicals.

Add timeless elegance and vibrant style to your wardrobe with Bareezé By Amal!`,
    descriptionUr: `بریزی بائے امل – والیوم 32 | پریمیم کھدر 2 پیس اَن سٹچڈ سوٹ

اپنے موسم سرما کے لباس کو خوبصورتی اور نفاست سے سجائیں بریزی بائے امل کے والیوم 32 پریمیم کھدر کلیکشن کے ساتھ۔

اس خوبصورت سوٹ میں گہرے نیوی بلیو رنگ کے ساتھ دلکش پیلے پتوں کا پرنٹ دیا گیا ہے، جو اسے ایک منفرد اور خوبصورت انداز فراہم کرتا ہے۔ اس کی خوبصورت آستینوں کی تفصیلات اور میچنگ ٹراؤزر اس کے مجموعی ڈیزائن کو مزید پرکشش بناتے ہیں۔

اعلیٰ معیار کے پریمیم کھدر فیبرک سے تیار کردہ اس 2 پیس اَن سٹچڈ سوٹ میں پرنٹڈ شرٹ اور میچنگ ٹراؤزر شامل ہیں۔ یہ سوٹ روزمرہ استعمال اور عام تقریبات کے لیے ایک بہترین انتخاب ہے۔

پروڈکٹ کی تفصیلات:
- برانڈ: Bareezé By Amal
- کلیکشن: والیوم 32
- فیبرک: پریمیم کھدر
- قسم: 2 پیس اَن سٹچڈ سوٹ
- شرٹ: پرنٹڈ کھدر
- ٹراؤزر: میچنگ پرنٹڈ کھدر
- رنگ: نیوی بلیو اور پیلا
- ڈیزائن: خوبصورت پتوں کا پرنٹ
- قیمت: 1,800 روپے
- SKU: 003PEDY25V8-7

دیکھ بھال کی ہدایات:
- گھر میں دھلائی کی سفارش کی جاتی ہے۔
- درمیانے درجہ حرارت پر استری کریں۔
- گیلے کپڑے کو تیز دھوپ میں نہ رکھیں۔
- بلیچ یا سخت کیمیکلز استعمال نہ کریں۔

بریزی بائے امل کے ساتھ اپنے انداز کو خوبصورت اور دلکش بنائیں!`,
  },
  {
    sku: '003PEDY25V8-1',
    articleNumber: '003PEDY25V8-1',
    name: 'Bareezé By Amal – Vol 32 Blue Floral & Check Trouser 2 Piece Suit',
    nameUr: 'بریزی بائے امل – والیوم 32 نیلا فلورل و چیک ٹراؤزر 2 پیس کھدر سوٹ',
    category: "Women's Wear",
    subcategory: '2 Piece Unstitched',
    brand: 'Bareezé By Amal',
    storeType: 'fashion',
    purchasePrice: 1350,
    sellingPrice: 1800,
    discountPrice: null,
    sizes: ['Unstitched 2-Pc'],
    colors: ['Blue', 'White'],
    stockQty: 20,
    lowStockThreshold: 5,
    isFeatured: false,
    isBestseller: false,
    isNewArrival: true,
    isAvailable: true,
    images: ['/assets/aistudio/L_2694dfc9.png'],
    description: `Bareezé By Amal – Volume 32 | Premium Khaddar 2 Piece Unstitched Suit

Refresh your winter wardrobe with the graceful Bareezé By Amal Volume 32 Premium Khaddar Collection. Featuring a crisp ivory-white base adorned with vivid royal blue botanical florals and paired with a classic blue checkered khaddar trouser, this ensemble balances heritage elegance with fresh everyday comfort.

Product Details:
- Brand: Bareezé By Amal
- Collection: Volume 32
- Fabric: Premium Khaddar
- Type: 2 Piece Unstitched Suit
- Shirt: Floral Printed Khaddar
- Trouser: Geometric Check Printed Khaddar
- Color: Blue & White
- Price: Rs. 1,800
- SKU: 003PEDY25V8-1

Care Instructions:
- Home laundering recommended.
- Iron at moderate temperature.
- Do not expose damp fabric to strong sunlight.
- Do not use bleach.`,
    descriptionUr: `بریزی بائے امل – والیوم 32 | پریمیم کھدر 2 پیس اَن سٹچڈ سوٹ

سفید بیس پر شوخ نیلے پھولدار پرنٹ اور کلاسک نیلے چیک ٹراؤزر کے ساتھ بریزی بائے امل کا والیوم 32 پریمیم کھدر 2 پیس سوٹ روزمرہ پہناوے اور موسم سرما کے لیے ایک حسین اور آرام دہ انتخاب ہے۔

پروڈکٹ کی تفصیلات:
- برانڈ: Bareezé By Amal
- کلیکشن: والیوم 32
- فیبرک: پریمیم کھدر
- قسم: 2 پیس اَن سٹچڈ سوٹ (شرٹ اور ٹراؤزر)
- رنگ: نیلا اور سفید
- قیمت: 1,800 روپے
- SKU: 003PEDY25V8-1

دیکھ بھال کی ہدایات:
- گھر میں دھلائی کی سفارش کی جاتی ہے۔
- درمیانے درجہ حرارت پر استری کریں۔
- گیلے کپڑے کو تیز دھوپ میں نہ رکھیں اور بلیچ استعمال نہ کریں۔`,
  },
  {
    sku: 'BBA-V28-STR',
    articleNumber: 'BBA-V28-STR',
    name: 'Bareezé By Amal – Vol 28 Red Black & White Stripes 2 Piece Suit',
    nameUr: 'بریزی بائے امل – والیوم 28 سرخ و سیاہ دھاری دار 2 پیس کھدر سوٹ',
    category: "Women's Wear",
    subcategory: '2 Piece Unstitched',
    brand: 'Bareezé By Amal',
    storeType: 'fashion',
    purchasePrice: 1250,
    sellingPrice: 1700,
    discountPrice: null,
    sizes: ['Unstitched 2-Pc'],
    colors: ['Red', 'Black', 'White'],
    stockQty: 18,
    lowStockThreshold: 5,
    isFeatured: false,
    isBestseller: false,
    isNewArrival: false,
    isAvailable: true,
    images: ['/assets/aistudio/M_74406786.png'],
    description: `Bareezé By Amal – Volume 28
Premium Khaddar | 2 Piece Unstitched Collection

Upgrade your everyday wardrobe with Bareezé By Amal Volume-28. Featuring a beautiful combination of red, black, and white vertical stripes, this stylish outfit includes a matching printed shirt and trouser. Crafted in premium khaddar fabric, it offers a perfect blend of comfort, elegance, and modern fashion.

Product Details:
- Brand: Bareezé By Amal
- Volume: 28
- Fabric: Premium Khaddar
- Collection: 2 Piece Unstitched
- Price: Rs. 1,700`,
    descriptionUr: `بریزی بائے امل والیوم 28 کے ساتھ اپنے انداز کو بنائیں مزید دلکش اور خوبصورت۔ سرخ، کالے اور سفید رنگ کی خوبصورت عمودی دھاریوں والی شرٹ اور میچنگ ٹراؤزر پر مشتمل یہ پریمیم کھدر سوٹ آپ کو جدید اور نفیس لک فراہم کرتا ہے۔ آرام دہ کپڑا اور خوبصورت ڈیزائن روزمرہ استعمال کے لیے بہترین انتخاب ہے۔

تفصیلات:
- برانڈ: بریزی بائے امل
- والیوم: 28
- کپڑا: پریمیم کھدر
- کلیکشن: 2 پیس اَن سٹیچڈ
- قیمت: 1,700 روپے`,
  },
  {
    sku: 'BBA-V26-MNT',
    articleNumber: 'BBA-V26-MNT',
    name: 'Bareezé By Amal – Vol 26 Mint Green & Purple Geometric 2 Piece Suit',
    nameUr: 'بریزی بائے امل – والیوم 26 منٹ گرین و پرپل 2 پیس کھدر سوٹ',
    category: "Women's Wear",
    subcategory: '2 Piece Unstitched',
    brand: 'Bareezé By Amal',
    storeType: 'fashion',
    purchasePrice: 1350,
    sellingPrice: 1800,
    discountPrice: null,
    sizes: ['Unstitched 2-Pc'],
    colors: ['Mint Green', 'Purple'],
    stockQty: 21,
    lowStockThreshold: 5,
    isFeatured: false,
    isBestseller: true,
    isNewArrival: false,
    isAvailable: true,
    images: ['/assets/aistudio/N_7b826242.png'],
    description: `Bareezé By Amal – Volume 26

Discover timeless elegance with the beautiful Bareezé By Amal Volume 26 collection. This premium 2-piece unstitched Khaddar suit features a stunning combination of mint green and purple with elegant geometric prints.

Product Details:
- Brand: Bareezé By Amal
- Volume: 26
- Fabric: Premium Khaddar
- Collection: 2-Piece Unstitched
- Includes: Shirt & Trouser
- Price: Rs. 1,800

Perfect for everyday elegance and stylish winter wear.`,
    descriptionUr: `بریزے بائے امل – والیوم 26

اپنے انداز کو دیں خوبصورتی اور نفاست کا نیا رنگ! بریزے بائے امل والیوم 26 میں خوبصورت منٹ گرین اور پرپل رنگوں کا دلکش امتزاج، نفیس جیومیٹرک پرنٹ اور بہترین پریمیم کھدر فیبرک شامل ہے۔

پروڈکٹ کی تفصیلات:
- برانڈ: Bareezé By Amal
- والیوم: 26
- فیبرک: پریمیم کھدر
- کلیکشن: 2 پیس اَن سٹیچڈ
- شامل ہیں: شرٹ اور ٹراؤزر
- قیمت: 1,800 روپے

روزمرہ استعمال اور سردیوں کے خوبصورت اسٹائل کے لیے بہترین انتخاب۔`,
  },
  {
    sku: 'BBA-V26-CRL',
    articleNumber: 'BBA-V26-CRL',
    name: 'Bareezé By Amal – Vol 26 Coral Pink & Black Floral 2 Piece Suit',
    nameUr: 'بریزی بائے امل – والیوم 26 کورل پنک و بلیک 2 پیس کھدر سوٹ',
    category: "Women's Wear",
    subcategory: '2 Piece Unstitched',
    brand: 'Bareezé By Amal',
    storeType: 'fashion',
    purchasePrice: 1350,
    sellingPrice: 1800,
    discountPrice: null,
    sizes: ['Unstitched 2-Pc'],
    colors: ['Coral Pink', 'Black'],
    stockQty: 22,
    lowStockThreshold: 5,
    isFeatured: false,
    isBestseller: false,
    isNewArrival: false,
    isAvailable: true,
    images: ['/assets/aistudio/O_4246cca1.png'],
    description: `Bareezé By Amal – Volume 26

Add elegance to your wardrobe with this beautiful coral-pink and black printed Premium Khaddar collection. Featuring an eye-catching floral pattern with stylish detailing, this 2-piece unstitched suit is perfect for a graceful and fashionable look.

Product Details:
- Brand: Bareezé By Amal
- Volume: 26
- Fabric: Premium Khaddar
- Type: 2-Piece Unstitched
- Includes: Shirt & Trouser
- Price: Rs. 1,800

A perfect combination of comfort, style, and elegance!`,
    descriptionUr: `بریزے بائے امل – والیوم 26

اپنی شخصیت کو دیں خوبصورتی اور دلکشی کا نیا انداز! بریزے بائے امل کا خوبصورت کورل پنک اور بلیک پرنٹڈ پریمیم کھدر سوٹ، دلکش پھولوں کے ڈیزائن اور نفیس پرنٹنگ کے ساتھ آپ کے لباس میں منفرد خوبصورتی پیدا کرتا ہے۔

پروڈکٹ کی تفصیلات:
- برانڈ: Bareezé By Amal
- والیوم: 26
- فیبرک: پریمیم کھدر
- کلیکشن: 2 پیس اَن سٹیچڈ
- شامل ہیں: شرٹ اور ٹراؤزر
- قیمت: 1,800 روپے

آرام، خوبصورتی اور اسٹائل کا بہترین امتزاج!`,
  },
  {
    sku: 'BBA-V26-MLT',
    articleNumber: 'BBA-V26-MLT',
    name: 'Bareezé By Amal – Vol 26 Multicolor Tropical Floral 2 Piece Suit',
    nameUr: 'بریزی بائے امل – والیوم 26 ملٹی کلر فلورل 2 پیس کھدر سوٹ',
    category: "Women's Wear",
    subcategory: '2 Piece Unstitched',
    brand: 'Bareezé By Amal',
    storeType: 'fashion',
    purchasePrice: 1350,
    sellingPrice: 1800,
    discountPrice: null,
    sizes: ['Unstitched 2-Pc'],
    colors: ['Teal', 'Orange', 'Multi'],
    stockQty: 19,
    lowStockThreshold: 5,
    isFeatured: false,
    isBestseller: false,
    isNewArrival: false,
    isAvailable: true,
    images: ['/assets/aistudio/Q_f2d0e588.png'],
    description: `Bareezé by Amal – Volume 26 Premium Khaddar Collection

Discover elegance with our beautiful 2-piece unstitched Khaddar collection. Featuring a stunning multicolor floral print, stylish shirt design, and matching trousers. Perfect for everyday wear and casual gatherings.

Product Details:
- Brand: Bareezé By Amal
- Volume: 26
- Fabric: Premium Khaddar
- Type: 2 Piece Unstitched (Shirt & Trouser)
- Price: Rs. 1,800`,
    descriptionUr: `بریزی بائے امل – والیوم 26 پریمیم کھدر کلیکشن

خوبصورتی اور نفاست کا حسین امتزاج! خوبصورت ملٹی کلر پھولوں کے پرنٹ کے ساتھ 2 پیس اَن سٹچڈ پریمیم کھدر کلیکشن۔ دلکش شرٹ ڈیزائن اور میچنگ ٹراؤزر آپ کے روزمرہ استعمال اور خاص مواقع کے لیے بہترین انتخاب ہیں۔

قیمت: 1,800 روپے`,
  },
  {
    sku: 'BBA-V32-RED',
    articleNumber: 'BBA-V32-RED',
    name: 'Bareezé By Amal – Vol 32 Festive Red Motif 2 Piece Suit',
    nameUr: 'بریزی بائے امل – والیوم 32 سرخ و بلیک بارڈر 2 پیس کھدر سوٹ',
    category: "Women's Wear",
    subcategory: '2 Piece Unstitched',
    brand: 'Bareezé By Amal',
    storeType: 'fashion',
    purchasePrice: 1350,
    sellingPrice: 1800,
    discountPrice: null,
    sizes: ['Unstitched 2-Pc'],
    colors: ['Red', 'Black'],
    stockQty: 21,
    lowStockThreshold: 5,
    isFeatured: false,
    isBestseller: false,
    isNewArrival: false,
    isAvailable: true,
    images: ['/assets/aistudio/R_92a5eedc.png'],
    description: `Bareezé by Amal – Volume 32 Premium Khaddar Collection

Add elegance to your wardrobe with this beautiful red 2-piece unstitched Premium Khaddar suit. Featuring a stylish printed shirt with elegant black detailing and matching printed trousers. A perfect choice for everyday wear and casual occasions.

Product Details:
- Brand: Bareezé By Amal
- Volume: 32
- Fabric: Premium Khaddar
- Type: 2 Piece Unstitched (Shirt & Trouser)
- Price: Rs. 1,800`,
    descriptionUr: `بریزی بائے امل – والیوم 32 پریمیم کھدر کلیکشن

اپنی شخصیت کو دیں خوبصورتی کا نیا انداز! خوبصورت سرخ رنگ کے ساتھ دلکش پرنٹ، نفیس بلیک بارڈر اور میچنگ ٹراؤزر پر مشتمل 2 پیس اَن سٹچڈ پریمیم کھدر کلیکشن۔ روزمرہ استعمال اور خاص مواقع کے لیے بہترین انتخاب۔

قیمت: 1,800 روپے`,
  },
  {
    sku: 'BBA-V26-NVY',
    articleNumber: 'BBA-V26-NVY',
    name: 'Bareezé By Amal – Vol 26 Navy Blue Ikat Floral 2 Piece Suit',
    nameUr: 'بریزی بائے امل – والیوم 26 نیوی بلیو فلورل 2 پیس کھدر سوٹ',
    category: "Women's Wear",
    subcategory: '2 Piece Unstitched',
    brand: 'Bareezé By Amal',
    storeType: 'fashion',
    purchasePrice: 1350,
    sellingPrice: 1800,
    discountPrice: null,
    sizes: ['Unstitched 2-Pc'],
    colors: ['Navy Blue', 'Cream', 'Pink'],
    stockQty: 20,
    lowStockThreshold: 5,
    isFeatured: false,
    isBestseller: false,
    isNewArrival: false,
    isAvailable: true,
    images: ['/assets/aistudio/S_e2fe3db0.png'],
    description: `Bareezé by Amal – Volume 26 Premium Khaddar Collection

Refresh your wardrobe with this beautiful navy blue floral 2-piece unstitched Premium Khaddar suit. Featuring elegant pink and white floral prints with stylish matching trousers. A perfect blend of comfort, beauty, and elegance for everyday wear.

Product Details:
- Brand: Bareezé By Amal
- Volume: 26
- Fabric: Premium Khaddar
- Type: 2 Piece Unstitched (Shirt & Trouser)
- Price: Rs. 1,800`,
    descriptionUr: `بریزی بائے امل – والیوم 26 پریمیم کھدر کلیکشن

اپنی وارڈروب کو دیں خوبصورتی کا نیا انداز! خوبصورت نیوی بلیو رنگ پر دلکش گلابی اور سفید پھولوں کا پرنٹ، نفیس ڈیزائن اور میچنگ ٹراؤزر کے ساتھ 2 پیس اَن سٹچڈ پریمیم کھدر کلیکشن۔ آرام دہ اور خوبصورت لباس کے شوقین افراد کے لیے بہترین انتخاب۔

قیمت: 1,800 روپے`,
  },
  {
    sku: 'SC-SAREE-01',
    articleNumber: 'SC-SAREE-01',
    name: 'Sohpe Collection – Premium Designer & Bridal Sarees',
    nameUr: 'صوفی کلیکشن – پریمیم ڈیزائنر و برائیڈل ساڑھی کلیکشن',
    category: "Women's Wear",
    subcategory: 'Sarees & Bridal',
    brand: 'Sohpe Collection',
    storeType: 'fashion',
    purchasePrice: 3200,
    sellingPrice: 5200,
    discountPrice: 4500,
    sizes: ['Free Size (5.5m + Blouse)'],
    colors: ['Black Gold', 'Rose Pink', 'Olive Green'],
    stockQty: 15,
    lowStockThreshold: 4,
    isFeatured: true,
    isBestseller: true,
    isNewArrival: true,
    isAvailable: true,
    images: ['/assets/aistudio/T_f4a4ec8a.png'],
    description: `Sohpe Collection – Grace in Every Drape | Premium Saree Collection

Traditional, elegant, and timeless designer sarees crafted for weddings, festive evenings, and party wear. Available in a wide palette of rich colors, intricate borders, and luxury fabrics with matching shawls and boutique women's attire.

Highlights:
- Premium Saree Collection (Designer, Party Wear & Bridal)
- Wide variety of shades & embroidered borders
- Shawls and boutique women's dresses
- Comfortable drape with elegant boutique finish`,
    descriptionUr: `صوفی کلیکشن – پریمیم ڈیزائنر و برائیڈل ساڑھی کلیکشن

شادی بیاہ، پارٹی وئیر اور خاص تقریبات کے لیے خوبصورت اور دلکش ڈیزائنر ساڑھیوں کی شاندار کلیکشن:
- پریمیم ساڑھی کلیکشن
- مختلف رنگوں اور ڈیزائنز کی کلیکشن
- شالز (Shawls) اور خواتین کے ملبوسات
- خوبصورت شو روم ڈسپلے اور ایلیگینٹ بوتیک لک`,
  },
];
