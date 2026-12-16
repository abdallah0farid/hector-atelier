// HECTOR ATELIER — catalogue source of truth.
// Every product here is sample inventory for the demo store. Prices are editable
// sample EGP prices; stock is sample stock, not live warehouse data.

import { priceFor as samplePrice } from './pricing.mjs';
import { EXPANSION, CORRECTIONS } from './expansion.mjs';

export const COLORS = {
  black:     { en: 'Black',     ar: 'أسود',        hex: '#111111' },
  charcoal:  { en: 'Charcoal',  ar: 'فحمي',        hex: '#2B2B2B' },
  grey:      { en: 'Grey',      ar: 'رمادي',       hex: '#8C8C8C' },
  ivory:     { en: 'Ivory',     ar: 'عاجي',        hex: '#F4F0E8' },
  cream:     { en: 'Cream',     ar: 'كريمي',       hex: '#E8DFCB' },
  beige:     { en: 'Beige',     ar: 'بيج',         hex: '#C8BBA8' },
  taupe:     { en: 'Taupe',     ar: 'بني فاتح',    hex: '#A69A89' },
  brown:     { en: 'Brown',     ar: 'بني',         hex: '#5B4636' },
  chocolate: { en: 'Chocolate', ar: 'شوكولاتة',    hex: '#3E2A20' },
  navy:      { en: 'Navy',      ar: 'كحلي',        hex: '#1B2437' },
  blue:      { en: 'Blue',      ar: 'أزرق',        hex: '#2C4A6B' },
  olive:     { en: 'Olive',     ar: 'زيتي',        hex: '#5A5A3C' },
  forest:    { en: 'Forest',    ar: 'أخضر غامق',   hex: '#2F4232' },
  burgundy:  { en: 'Burgundy',  ar: 'نبيتي',       hex: '#5A1E28' },
  red:       { en: 'Red',       ar: 'أحمر',        hex: '#8E2B2B' },
  white:     { en: 'Off White', ar: 'أوف وايت',    hex: '#FAFAF7' },
  silver:    { en: 'Silver',    ar: 'فضي',         hex: '#BFC0C0' },
  stone:     { en: 'Stone',     ar: 'حجري',        hex: '#D6CDBE' },
};

export const CATEGORIES = [
  { key: 'hoodies',     en: 'Hoodies',      ar: 'هوديز',        tagline: { en: 'Weight, drape, silence.', ar: 'ثقل، انسدال، هدوء.' } },
  { key: 'sweatshirts', en: 'Sweatshirts',  ar: 'سويت شيرت',    tagline: { en: 'Soft structure for every day.', ar: 'بنية ناعمة لكل يوم.' } },
  { key: 'jackets',     en: 'Jackets',      ar: 'جاكيتات',      tagline: { en: 'Outerwear with intent.', ar: 'طبقة خارجية بقصد.' } },
  { key: 'tshirts',     en: 'T-Shirts',     ar: 'تي شيرت',      hidden: true, tagline: { en: 'The foundation of the wardrobe.', ar: 'أساس الخزانة.' } },
  { key: 'shirts',      en: 'Shirts',       ar: 'قمصان',        tagline: { en: 'Collar, cuff, calm.', ar: 'ياقة، كم، هدوء.' } },
  { key: 'pants',       en: 'Pants',        ar: 'بناطيل',       tagline: { en: 'Line and length.', ar: 'خط وطول.' } },
  { key: 'sneakers',    en: 'Sneakers',     ar: 'أحذية',        tagline: { en: 'Footwear, finished properly.', ar: 'حذاء، بتفاصيل مكتملة.' } },
  { key: 'accessories', en: 'Accessories',  ar: 'إكسسوارات',    tagline: { en: 'The last detail.', ar: 'التفصيل الأخير.' } },
];

// Ordered from specific to broad. A listing has one showroom section.
const SUBCATEGORIES = {
  hoodies: [
    ['zip', 'Zip hoodies', 'بسوستة', /zip/i],
    ['relaxed', 'Oversized & boxy', 'أوفرسايز وبوكسي', /oversized|boxy|streetwear/i],
    ['fleece', 'Heavyweight & fleece', 'ثقيلة وفليس', /heavy|fleece/i],
    ['detailed', 'Washed & embroidered', 'مغسولة ومطرزة', /vintage|embroidered|graphic/i],
    ['everyday', 'Everyday hoodies', 'يومية'],
  ],
  sweatshirts: [
    ['zip', 'Zip sweatshirts', 'بسوستة', /zip/i],
    ['boxy', 'Boxy & oversized', 'أوفرسايز وبوكسي', /boxy|oversized/i],
    ['detailed', 'Washed & embroidered', 'مغسولة ومطرزة', /vintage|embroidered|graphic/i],
    ['crewneck', 'Crewneck', 'رقبة دائرية'],
  ],
  jackets: [
    ['insulated', 'Puffers & quilted', 'بافر ومبطنة', /puffer|quilted|parka/i],
    ['tailoring', 'Coats & blazers', 'معاطف وبليزر', /coat|blazer/i],
    ['denim', 'Denim jackets', 'جينز', /denim/i],
    ['leather', 'Leather & suede', 'جلد وشامواه', /leather|suede/i],
    ['light', 'Light jackets', 'خفيفة'],
  ],
  shirts: [
    ['tees', 'T-shirts', 'تي شيرت', /t-shirt/i],
    ['polos', 'Polos', 'بولو', /polo/i],
    ['linen', 'Linen', 'كتان', /linen/i],
    ['cotton', 'Oxford & poplin', 'أوكسفورد وبوبلين', /oxford|poplin/i],
    ['overshirts', 'Overshirts', 'أوفر شيرت', /overshirt|flannel|denim/i],
    ['casual', 'Casual shirts', 'كاجوال'],
  ],
  pants: [
    ['shorts', 'Shorts', 'شورتات', /shorts/i],
    ['jeans', 'Jeans', 'جينز', /jeans/i],
    ['casual', 'Cargo & casual', 'كارجو وكاجوال', /cargo|parachute|jogger|sweatpants|casual/i],
    ['trousers', 'Trousers', 'قماش'],
  ],
  sneakers: [
    ['boots', 'Boots', 'بوتات', /boot/i],
    ['loafers', 'Loafers & slip-ons', 'لوفر وسليب أون', /loafer|slip-on|moccasin|derby|brogue/i],
    ['slides', 'Slides & clogs', 'سلايدز وكلوج', /slide|clog/i],
    ['runners', 'Runners', 'رانر', /runner|running|chunky/i],
    ['sneakers', 'Court & classic sneakers', 'سنيكرز كورت وكلاسيك'],
  ],
  accessories: [
    ['bags', 'Bags', 'شنط', /bag|briefcase|satchel|backpack/i],
    ['leather-goods', 'Wallets & belts', 'محافظ وأحزمة', /wallet|card holder|belt/i],
    ['headwear', 'Caps & beanies', 'كابات وآيس كاب', /cap|beanie/i],
    ['objects', 'Small accessories', 'قطع صغيرة'],
  ],
};

function subcategoryFor(cat, type) {
  const [key,en,ar] = SUBCATEGORIES[cat].find(([, , , pattern]) => !pattern || pattern.test(type));
  return {key,en,ar};
}

const APPAREL_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];
const SHOE_SIZES = ['39', '40', '41', '42', '43', '44', '45', '46'];
const ONE_SIZE = ['One Size'];

// type, Arabic type, name word, Arabic name word, price, compareAt, material index, colors, tags, collections
const TABLE = {
  hoodies: [
    ['Oversized Hoodie', 'هودي أوفرسايز', 'Nocturne', 'نوكتورن', 1150, 1290, 0, ['black', 'ivory', 'beige', 'olive'], ['new', 'bestseller'], ['new-arrivals', 'essentials', 'winter']],
    ['Heavyweight Hoodie', 'هودي ثقيل', 'Atelier', 'أتولييه', 1250, 0, 1, ['charcoal', 'cream', 'brown'], ['bestseller'], ['best-sellers', 'winter', 'essentials']],
    ['Zip Hoodie', 'هودي بسحاب', 'Meridian', 'ميريديان', 1090, 0, 2, ['black', 'grey', 'navy'], [], ['essentials']],
    ['Half-Zip Hoodie', 'هودي نصف سحاب', 'Halfmoon', 'هافمون', 1050, 0, 2, ['taupe', 'black', 'forest'], ['new'], ['new-arrivals', 'winter']],
    ['Pullover Hoodie', 'هودي بول أوفر', 'Essential', 'إسينشال', 690, 0, 3, ['black', 'white', 'grey', 'navy'], ['bestseller'], ['best-sellers', 'essentials']],
    ['Embroidered Hoodie', 'هودي مطرز', 'Monogram', 'مونوجرام', 980, 0, 1, ['ivory', 'charcoal', 'burgundy'], [], ['essentials']],
    ['Graphic Hoodie', 'هودي مطبوع', 'Ash', 'آش', 950, 0, 0, ['black', 'stone'], [], ['new-arrivals']],
    ['Regular Fit Hoodie', 'هودي ريغولار فيت', 'Sable', 'سيبل', 780, 0, 3, ['brown', 'grey', 'olive'], [], ['essentials']],
    ['Fleece Hoodie', 'هودي فليس', 'Brushed', 'براشد', 820, 0, 4, ['charcoal', 'cream', 'navy'], [], ['winter']],
    ['Boxy Hoodie', 'هودي بوكسي', 'Ivory', 'آيفوري', 890, 0, 1, ['ivory', 'stone', 'black'], ['new'], ['new-arrivals']],
    ['Vintage Wash Hoodie', 'هودي غسيل فينتاج', 'Vintage', 'فينتاج', 940, 1050, 3, ['washedgrey', 'brown', 'black'], [], ['winter']],
    ['Premium Streetwear Hoodie', 'هودي ستريت وير بريميوم', 'Streetline', 'ستريت لاين', 1120, 0, 0, ['black', 'red', 'grey'], [], ['limited']],
    ['Minimal Hoodie', 'هودي مينيمال', 'Cove', 'كوف', 760, 0, 3, ['black', 'white', 'beige'], [], ['essentials']],
    ['Heavy Hoodie', 'هودي هيفي', 'District', 'ديستريكت', 1180, 0, 1, ['charcoal', 'forest', 'taupe'], ['new'], ['new-arrivals', 'winter']],
    ['Zip Hoodie', 'هودي بسحاب', 'Northline', 'نورث لاين', 1090, 0, 2, ['black', 'grey', 'navy'], [], ['essentials']],
    ['Pullover Hoodie', 'هودي بول أوفر', 'Ridge', 'ريدج', 790, 0, 3, ['grey', 'cream', 'black'], [], ['essentials']],
    ['Fleece Hoodie', 'هودي فليس', 'Haven', 'هافن', 820, 0, 4, ['ivory', 'stone', 'grey'], [], ['winter']],
  ],
  sweatshirts: [
    ['Crewneck Sweatshirt', 'سويت شيرت رقبة دائرية', 'Atelier', 'أتولييه', 720, 0, 3, ['black', 'ivory', 'beige'], ['bestseller'], ['best-sellers', 'essentials']],
    ['Half-Zip Sweatshirt', 'سويت شيرت نصف سحاب', 'Halfmoon', 'هافمون', 690, 0, 2, ['grey', 'black', 'navy'], [], ['essentials']],
    ['Graphic Sweatshirt', 'سويت شيرت مطبوع', 'Ash', 'آش', 680, 0, 0, ['black', 'grey'], [], ['new-arrivals']],
    ['Embroidered Sweatshirt', 'سويت شيرت مطرز', 'Monogram', 'مونوجرام', 760, 0, 1, ['cream', 'charcoal', 'burgundy'], [], ['essentials']],
    ['Vintage Sweatshirt', 'سويت شيرت فينتاج', 'Vintage', 'فينتاج', 660, 0, 3, ['washedgrey', 'olive'], [], ['winter']],
    ['Boxy Sweatshirt', 'سويت شيرت بوكسي', 'Ivory', 'آيفوري', 700, 0, 1, ['stone', 'ivory'], ['new'], ['new-arrivals']],
    ['Heritage Sweatshirt', 'سويت شيرت هيريتاج', 'Heritage', 'هيريتاج', 590, 0, 4, ['black', 'grey', 'cream'], [], ['essentials']],
    ['Crewneck Sweatshirt', 'سويت شيرت رقبة دائرية', 'Kestrel', 'كيستريل', 720, 0, 3, ['beige', 'cream', 'brown'], [], ['essentials']],
    ['Boxy Sweatshirt', 'سويت شيرت بوكسي', 'Marlow', 'مارلو', 700, 0, 1, ['ivory', 'white', 'stone'], ['new'], ['new-arrivals']],
    ['Vintage Sweatshirt', 'سويت شيرت فينتاج', 'Orchard', 'أورتشارد', 660, 0, 3, ['burgundy', 'olive'], [], ['winter']],
  ],
  jackets: [
    ['Bomber Jacket', 'جاكيت بومبر', 'Onyx', 'أونيكس', 1650, 0, 5, ['black', 'olive'], ['bestseller'], ['best-sellers', 'winter']],
    ['Leather Jacket', 'جاكيت جلد', 'Noir', 'نوار', 2450, 0, 6, ['black', 'brown'], [], ['limited']],
    ['Denim Jacket', 'جاكيت جينز', 'Indigo', 'إنديجو', 1150, 0, 7, ['blue', 'black'], [], ['essentials']],
    ['Puffer Jacket', 'جاكيت بافر', 'Alpine', 'ألباين', 1980, 0, 8, ['black', 'charcoal'], [], ['winter']],
    ['Varsity Jacket', 'جاكيت فارسيتي', 'Varsity', 'فارسيتي', 1750, 0, 5, ['navy', 'cream'], ['new'], ['new-arrivals', 'limited']],
    ['Windbreaker', 'ويندبريكر', 'Sprint', 'سبرينت', 980, 0, 8, ['black', 'beige'], [], ['summer']],
    ['Coach Jacket', 'جاكيت كوتش', 'Heritage', 'هيريتاج', 1080, 0, 5, ['black', 'stone'], [], ['essentials']],
    ['Harrington Jacket', 'جاكيت هارينجتون', 'Harrington', 'هارينجتون', 1290, 0, 5, ['olive', 'charcoal'], [], ['essentials']],
    ['Trench Coat', 'ترنش كوت', 'Longline', 'لونج لاين', 2350, 0, 9, ['beige', 'black'], [], ['limited', 'winter']],
    ['Lightweight Jacket', 'جاكيت خفيف', 'Featherweight', 'فيثرويت', 890, 0, 8, ['navy', 'black'], [], ['summer']],
    ['Winter Parka', 'باركا شتوي', 'Winter', 'وينتر', 2200, 0, 8, ['charcoal', 'forest'], [], ['winter']],
    ['Quilted Jacket', 'جاكيت مبطن', 'Quilted', 'كويلتد', 1450, 0, 9, ['brown', 'black'], [], ['winter']],
    ['Suede Jacket', 'جاكيت شامواه', 'Sable', 'سيبل', 2150, 0, 6, ['taupe', 'chocolate'], [], ['limited']],
    ['Utility Jacket', 'جاكيت يوتيليتي', 'Utility', 'يوتيليتي', 1590, 0, 7, ['olive', 'stone'], [], ['essentials']],
    ['Overshirt Jacket', 'أوفرشيرت', 'Ivory', 'آيفوري', 1050, 0, 7, ['cream', 'charcoal'], ['new'], ['new-arrivals']],
    ['Casual Blazer', 'بليزر كاجوال', 'Tailored', 'تيلورد', 1850, 0, 9, ['charcoal', 'beige'], [], ['essentials']],
    ['Puffer Jacket', 'جاكيت بافر', 'Glacier', 'جلاسيير', 1980, 0, 8, ['blue', 'navy'], [], ['winter']],
    ['Wool Coat', 'معطف صوف', 'Camden', 'كامدن', 2650, 0, 9, ['brown', 'taupe'], [], ['winter']],
    ['Bomber Jacket', 'جاكيت بومبر', 'Sable', 'سيبل', 1650, 0, 5, ['ivory', 'stone'], [], ['essentials']],
    ['Windbreaker', 'جاكيت وندبريكر', 'Vector', 'فيكتور', 1250, 0, 5, ['black', 'charcoal'], [], ['new-arrivals']],
  ],
  tshirts: [
    ['Oversized T-Shirt', 'تي شيرت أوفرسايز', 'Atelier', 'أتولييه', 450, 0, 10, ['black', 'ivory', 'beige'], ['bestseller'], ['best-sellers', 'essentials']],
    ['Basic T-Shirt', 'تي شيرت بيسك', 'Essential', 'إسينشال', 290, 0, 11, ['white', 'black', 'grey'], ['bestseller'], ['best-sellers', 'essentials']],
    ['Premium Cotton T-Shirt', 'تي شيرت قطن بريميوم', 'Meridian', 'ميريديان', 390, 0, 10, ['cream', 'black', 'olive'], [], ['essentials']],
    ['Heavyweight T-Shirt', 'تي شيرت ثقيل', 'Heavy', 'هيفي', 480, 0, 12, ['charcoal', 'stone'], ['new'], ['new-arrivals']],
    ['Regular Fit T-Shirt', 'تي شيرت ريغولار', 'Sable', 'سيبل', 320, 0, 11, ['navy', 'grey', 'brown'], [], ['essentials']],
    ['Boxy T-Shirt', 'تي شيرت بوكسي', 'Ivory', 'آيفوري', 420, 0, 10, ['ivory', 'black'], [], ['summer']],
    ['Graphic T-Shirt', 'تي شيرت مطبوع', 'Ash', 'آش', 460, 0, 10, ['black', 'white'], ['new'], ['new-arrivals']],
    ['Minimal T-Shirt', 'تي شيرت مينيمال', 'Cove', 'كوف', 380, 0, 11, ['stone', 'black', 'cream'], [], ['essentials']],
    ['Embroidered T-Shirt', 'تي شيرت مطرز', 'Monogram', 'مونوجرام', 490, 0, 10, ['ivory', 'charcoal'], [], ['essentials']],
    ['Long Sleeve T-Shirt', 'تي شيرت كم طويل', 'Longline', 'لونج لاين', 520, 0, 11, ['black', 'grey'], [], ['winter']],
    ['Vintage Wash T-Shirt', 'تي شيرت غسيل فينتاج', 'Vintage', 'فينتاج', 440, 0, 10, ['washedgrey', 'olive'], [], ['summer']],
    ['Polo Shirt', 'بولو شيرت', 'Meridian Polo', 'ميريديان بولو', 590, 0, 12, ['navy', 'cream', 'forest'], [], ['essentials']],
    ['Striped T-Shirt', 'تي شيرت مقلّم', 'Stripe', 'سترايب', 470, 0, 11, ['ivory', 'navy'], [], ['summer']],
  ],
  shirts: [
    ['Linen Shirt', 'قميص كتان', 'Linen Camp', 'لينين كامب', 690, 0, 13, ['beige', 'white', 'olive'], ['bestseller'], ['best-sellers', 'summer']],
    ['Oxford Shirt', 'قميص أوكسفورد', 'Oxford', 'أوكسفورد', 620, 0, 14, ['white', 'blue', 'black'], [], ['essentials']],
    ['Oversized Shirt', 'قميص أوفرسايز', 'Studio', 'ستوديو', 660, 0, 14, ['ivory', 'charcoal'], ['new'], ['new-arrivals']],
    ['Denim Shirt', 'قميص جينز', 'Indigo', 'إنديجو', 720, 0, 15, ['blue', 'black'], [], ['essentials']],
    ['Flannel Shirt', 'قميص فلانيل', 'Flannel', 'فلانيل', 780, 0, 15, ['red', 'olive'], [], ['winter']],
    ['Short Sleeve Shirt', 'قميص كم قصير', 'Resort', 'ريزورت', 560, 0, 13, ['cream', 'navy'], [], ['summer']],
    ['Long Sleeve Shirt', 'قميص كم طويل', 'Cotton', 'كوتون', 640, 0, 14, ['white', 'stone'], [], ['essentials']],
    ['Striped Shirt', 'قميص مقلّم', 'Stripe', 'سترايب', 600, 0, 14, ['blue', 'white'], [], ['summer']],
    ['Printed Shirt', 'قميص مطبوع', 'Printed', 'بريتيد', 810, 0, 16, ['beige', 'charcoal'], [], ['limited']],
    ['Textured Shirt', 'قميص ملمس', 'Gauze', 'جوز', 590, 0, 16, ['stone', 'olive'], [], ['summer']],
    ['Casual Shirt', 'قميص كاجوال', 'Meridian', 'ميريديان', 580, 0, 14, ['black', 'cream'], [], ['essentials']],
    ['Poplin Shirt', 'قميص بوبلين', 'Harrow', 'هارو', 890, 0, 13, ['white', 'ivory'], [], ['essentials']],
    ['Linen Shirt', 'قميص كتان', 'Coast', 'كوست', 850, 0, 13, ['ivory', 'stone'], ['new'], ['new-arrivals']],
    ['Oxford Shirt', 'قميص أوكسفورد', 'Bramley', 'براملي', 780, 0, 14, ['white', 'blue'], [], ['essentials']],
    ['Overshirt', 'أوفر شيرت', 'Sage', 'سيج', 950, 0, 15, ['olive', 'forest'], [], ['new-arrivals']],
  ],
  pants: [
    ['Baggy Jeans', 'جينز باجي', 'Baggy', 'باجي', 890, 0, 17, ['blue', 'black'], ['bestseller'], ['best-sellers', 'essentials']],
    ['Straight Jeans', 'جينز سترايت', 'Straight', 'سترايت', 850, 0, 17, ['blue', 'washedgrey'], [], ['essentials']],
    ['Slim Jeans', 'جينز سليم', 'Slim', 'سليم', 820, 0, 17, ['black', 'blue'], [], ['essentials']],
    ['Wide Leg Jeans', 'جينز وايد ليج', 'Wide', 'وايد', 920, 0, 17, ['blue', 'stone'], ['new'], ['new-arrivals']],
    ['Cargo Pants', 'كارجو بانتص', 'Utility Cargo', 'يوتيليتي كارجو', 780, 0, 18, ['olive', 'black', 'beige'], ['bestseller'], ['best-sellers']],
    ['Parachute Pants', 'بانت باراشوت', 'Parachute', 'باراشوت', 750, 0, 18, ['charcoal', 'beige'], ['new'], ['new-arrivals']],
    ['Joggers', 'جوجرز', 'Atelier Jogger', 'أتولييه جوجر', 620, 0, 19, ['black', 'grey', 'navy'], [], ['essentials']],
    ['Sweatpants', 'سويت بانت', 'Essential', 'إسينشال', 550, 0, 19, ['charcoal', 'cream'], [], ['essentials']],
    ['Chino Pants', 'شينو', 'Tailored Chino', 'تيلورد شينو', 690, 0, 20, ['beige', 'navy', 'olive'], [], ['essentials']],
    ['Tailored Trousers', 'بنطلون تيلورد', 'Pleated', 'بليتد', 820, 0, 20, ['charcoal', 'black'], [], ['essentials']],
    ['Casual Pants', 'بنطلون كاجوال', 'Twill', 'تويل', 640, 0, 20, ['stone', 'brown'], [], ['essentials']],
    ['Linen Pants', 'بنطلون كتان', 'Linen Drawstring', 'لينين دراوسترينج', 610, 0, 13, ['beige', 'white'], [], ['summer']],
    ['Shorts', 'شورت', 'Twill Short', 'تويل شورت', 450, 0, 20, ['beige', 'black'], [], ['summer']],
    ['Denim Shorts', 'شورت جينز', 'Denim Short', 'دينم شورت', 480, 0, 17, ['blue', 'black'], [], ['summer']],
    ['Cargo Shorts', 'شورت كارجو', 'Cargo Short', 'كارجو شورت', 460, 0, 18, ['olive', 'stone'], [], ['summer']],
    ['Wide Trousers', 'بنطلون واسع', 'Lumen', 'لومن', 1090, 0, 20, ['white', 'stone'], [], ['essentials']],
    ['Tailored Trousers', 'بنطلون تايلورد', 'Knight', 'نايت', 1250, 0, 20, ['black', 'charcoal'], [], ['essentials']],
    ['Drawstring Shorts', 'شورت دراوسترينغ', 'Harbor', 'هاربر', 620, 0, 19, ['black', 'navy'], [], ['summer']],
  ],
  sneakers: [
    ['Low Sneaker', 'سنيكر لو', 'Court', 'كورت', 1450, 0, 21, ['white', 'black'], ['bestseller'], ['best-sellers', 'essentials']],
    ['Retro Runner', 'ريترو رانر', 'Retro', 'ريترو', 1650, 0, 21, ['cream', 'grey'], ['new'], ['new-arrivals']],
    ['Chunky Sneaker', 'سنيكر شانكي', 'Cloud', 'كلاود', 1850, 0, 22, ['white', 'beige'], [], ['new-arrivals']],
    ['Low-Top Sneaker', 'سنيكر لو توب', 'Atlas', 'أطلس', 1350, 0, 21, ['black', 'white'], [], ['essentials']],
    ['High-Top Sneaker', 'سنيكر هاي توب', 'Meridian', 'ميريديان', 1750, 0, 22, ['black', 'cream'], [], ['limited']],
    ['Running Sneaker', 'سنيكر رانينج', 'Velocity', 'فيلوسيتي', 1950, 0, 22, ['grey', 'navy'], [], ['new-arrivals']],
    ['Casual Sneaker', 'سنيكر كاجوال', 'Everyday Canvas', 'إفريداي كانفس', 990, 0, 23, ['white', 'black'], [], ['essentials']],
    ['Leather Sneaker', 'سنيكر جلد', 'Sable Leather', 'سيبل ليذر', 2100, 0, 21, ['white', 'brown'], ['bestseller'], ['best-sellers']],
    ['Suede Sneaker', 'سنيكر شامواه', 'Suede Court', 'سويد كورت', 1900, 0, 23, ['taupe', 'navy'], [], ['essentials']],
    ['Slip-On Shoes', 'سليب أون', 'Slip-On Canvas', 'سليب أون كانفس', 890, 0, 23, ['black', 'cream'], [], ['summer']],
    ['Loafers', 'لوفر', 'Penny Loafer', 'بيني لوفر', 2350, 0, 24, ['brown', 'black'], [], ['limited']],
    ['Casual Boots', 'بوت كاجوال', 'Trail Boot', 'تريل بوت', 2150, 0, 24, ['brown', 'black'], [], ['winter']],
    ['Chelsea Boots', 'شيلسي بوت', 'Chelsea', 'شيلسي', 2450, 0, 24, ['black', 'chocolate'], [], ['winter']],
    ['Slides', 'سلايدز', 'Studio Slide', 'ستوديو سلايد', 690, 0, 23, ['black', 'stone'], [], ['summer']],
    ['Runner Sneaker', 'سنيكرز رانر', 'Pace', 'بيس', 1450, 0, 22, ['cream', 'stone'], [], ['essentials']],
    ['Court Sneaker', 'سنيكرز كورت', 'Bleu', 'بلو', 1290, 0, 22, ['blue', 'navy'], ['new'], ['new-arrivals']],
    ['Low-Top Sneaker', 'سنيكرز لو توب', 'Mono', 'مونو', 1190, 0, 23, ['white', 'grey'], [], ['essentials']],
  ],
  accessories: [
    ['Card Holder', 'حافظة كروت', 'Slim', 'سليم', 590, 0, 26, ['brown', 'black'], [], ['essentials']],
    ['Messenger Bag', 'شنطة ماسنجر', 'Ranger', 'رانجر', 1450, 0, 27, ['black', 'charcoal'], [], ['essentials']],
    ['Leather Satchel', 'حقيبة ساتشل جلد', 'Halden', 'هالدن', 1850, 0, 26, ['brown', 'beige'], [], ['essentials']],
    ['Briefcase', 'حقيبة مستندات', 'Ashby', 'آشبي', 2150, 0, 26, ['brown', 'chocolate'], [], ['essentials']],
  ],
};

const MATERIALS = [
  ['480 GSM brushed-back cotton fleece, garment washed', 'قطن مبطن بالفرشاة 480 جرام، مغسول كقطعة كاملة'],
  ['520 GSM loopback cotton, heavy drape, tonal stitching', 'قطن لوب باك 520 جرام، انسدال ثقيل، خياطة بنفس اللون'],
  ['380 GSM cotton-blend fleece with metal zip', 'قطن مخلوط مبطن 380 جرام بسحاب معدني'],
  ['340 GSM cotton-poly loopback, soft hand-feel', 'قطن بوليستر لوب باك 340 جرام، ملمس ناعم'],
  ['300 GSM brushed fleece, anti-pill finish', 'فليس مغسول بالفرشاة 300 جرام، مقاوم للتكوين الوبر'],
  ['Cotton-nylon shell, ribbed trims, satin lining', 'خارجي قطن نايلون، أطراف مضلعة، بطانة ساتان'],
  ['Lambskin-touch leather alternative with quilted lining', 'جلد بملمس جلد الغنم مع بطانة مبطنة'],
  ['12 oz rigid cotton denim, tonal hardware', 'دنيم قطن ثقيل 12 أونصة، إكسسوارات بنفس اللون'],
  ['Recycled ripstop shell with water-repellent finish', 'ريبستوب معاد التصنيع بطبقة طاردة للماء'],
  ['Wool-blend twill with full lining', 'تويل صوف مخلوط ببطانة كاملة'],
  ['240 GSM combed cotton jersey, pre-shrunk', 'جيرسي قطن ممشط 240 جرام، معالج ضد الانكماش'],
  ['180 GSM combed cotton jersey, ring-spun', 'جيرسي قطن ممشط 180 جرام، مغزول حلقي'],
  ['220 GSM piqué cotton with mother-of-pearl buttons', 'قطن بيكيه 220 جرام بأزرار صدف'],
  ['Washed European linen, 140 GSM', 'كتان أوروبي مغسول 140 جرام'],
  ['Oxford cotton, 150 GSM, button-down collar', 'قطن أوكسفورد 150 جرام، ياقة بأزرار'],
  ['Yarn-dyed cotton twill, brushed finish', 'تويل قطن مصبوغ بالخيط، لمسة مفروشة'],
  ['Cotton-viscose gauze with a soft print', 'شاش قطن فيسكوز بطبعة ناعمة'],
  ['13.5 oz cotton denim, stone washed', 'دنيم قطن 13.5 أونصة، مغسول بالحجر'],
  ['Cotton ripstop cargo with reinforced knees', 'كارجو ريبستوب قطن مع رُكب مدعمة'],
  ['Loopback cotton with elasticated cuffs', 'قطن لوب باك بأطراف مطاطية'],
  ['Cotton-twill chino with a clean waistband', 'شينو تويل قطن بحزام نظيف'],
  ['Full-grain leather upper, rubber cupsole', 'جلد كامل الحبيبات، نعل مطاطي'],
  ['Suede and mesh upper, EVA midsole', 'شامواه وشبك، نعل أوسط إيفا'],
  ['Cotton canvas upper, vulcanised rubber sole', 'كانفس قطن، نعل مطاطي مفلكن'],
  ['Leather upper, leather-lined footbed, stacked heel', 'جلد، بطانة جلدية، كعب مركب'],
  ['Cotton twill and wool blends, hardware in matte silver', 'مخاليط تويل قطن وصوف، إكسسوارات فضية مطفية'],
  ['Vegetable-tanned leather with matte hardware', 'جلد مدبوغ نباتيًا بإكسسوارات مطفية'],
  ['Water-resistant technical nylon with leather trims', 'نايلون تقني مقاوم للماء بلمسات جلدية'],
  ['Acetate, stainless steel, mineral glass', 'أسيتيت، ستانلس ستيل، زجاج معدني'],
];

const CARE = {
  en: 'Machine wash cold with similar colours, inside out. Do not bleach. Iron on reverse at low heat. Dry flat in shade.',
  ar: 'غسيل آلي بماء بارد مع ألوان مشابهة، مقلوبًا. لا تستخدم الكلور. اكوِ من الداخل بحرارة منخفضة. جفف مسطحًا في الظل.',
};
const CARE_SHOES = {
  en: 'Wipe with a soft damp cloth. Use a shoe brush for suede. Air-dry away from direct heat. Do not machine wash.',
  ar: 'امسح بقطعة قماش ناعمة مبللة. استخدم فرشاة للشامواه. جفف في الهواء بعيدًا عن الحرارة المباشرة. لا تغسل في الغسالة.',
};

const FITS = {
  oversized: { en: 'Oversized', ar: 'أوفرسايز' },
  regular:   { en: 'Regular',   ar: 'ريغولار' },
  relaxed:   { en: 'Relaxed',   ar: 'ريلاكسد' },
  boxy:      { en: 'Boxy',      ar: 'بوكسي' },
  slim:      { en: 'Slim',      ar: 'سليم' },
  straight:  { en: 'Straight',  ar: 'سترايت' },
  wide:      { en: 'Wide leg',  ar: 'وايد ليج' },
  tailored:  { en: 'Tailored',  ar: 'تيلورد' },
};

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0);
}

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

const colorKey = (c) => (c === 'washedgrey' ? 'grey' : c);

function stockFor(seed, i) {
  const h = hash(seed + ':' + i) % 100;
  if (h < 6) return 0;
  if (h < 18) return 1 + (h % 3);
  return 6 + (h % 18);
}

// Sample EGP prices benchmarked against Egyptian retail in December 2026
// (DeFacto EG hoodies 999-1,299; Colin's jackets 2,199-3,499; Noon jeans ~1,099;
// Adidas Cloudfoam 2,268 after markdown; DeFacto tees 799), positioned above
// mid-market chains and below international luxury.
const PRICING = {
  hoodies:     { base: 1250, step: 45,  add: { heavyweight: 250, premium: 200, fleece: 60 } },
  sweatshirts: { base: 950,  step: 40,  add: { fleece: 50, premium: 90 } },
  jackets:     { base: 2100, step: 150, add: { leather: 1700, suede: 900, puffer: 900, parka: 800, trench: 700, blazer: 600, varsity: 400, quilted: 350 } },
  tshirts:     { base: 450,  step: 28,  add: { heavyweight: 90, premium: 80, embroidered: 60 } },
  shirts:      { base: 850,  step: 55,  add: { printed: 250, linen: 120, flannel: 90 } },
  pants:       { base: 950,  step: 60,  add: { tailored: 200, pleated: 200, wide: 90, baggy: 60 } },
  sneakers:    { base: 1650, step: 110, add: { leather: 600, loafer: 500, boot: 400, chelsea: 550, retro: 300 } },
  accessories: { base: 590,  step: 150, add: { briefcase: 1100, satchel: 900, messenger: 700, 'document folder': 300, 'card holder': 0, backpack: 900, watch: 900, sunglasses: 300, crossbody: 800 } },
};

function priceFor(cat, typeEn, i) {
  const p = PRICING[cat];
  let v = p.base + i * p.step;
  const t = typeEn.toLowerCase();
  for (const [k, add] of Object.entries(p.add)) if (t.includes(k)) v += add;
  return Math.round(v / 10) * 10;
}

export function buildCatalog() {
  const products = [];
  let n = 0;
  for (const cat of CATEGORIES) {
    const rows = TABLE[cat.key];
    rows.forEach((row, i) => {
      const [typeEn, typeAr, wordEn, wordAr, _listed, _cmp, matIdx, colorKeys, tags, collections] = row;
      const price = priceFor(cat.key, typeEn, i);
      const compareAt = 0; // no pre-configured discounts: a sale badge only appears when the store sets one
      n += 1;
      const id = String(n).padStart(3, '0');
      // A style word that repeats the type word reads as a template slip ("Heavy Heavyweight
      // T-Shirt", "Winter Winter Parka"). Collapse it in both languages.
      const firstWord = (t) => t.split(/\s+/)[0].toLowerCase();
      const repeats = (word, type) => {
        const w = word.toLowerCase(), f = firstWord(type);
        if (!w || !f) return false;
        return f === w || (w.length >= 4 && f.startsWith(w)) || (f.length >= 4 && w.startsWith(f));
      };
      const squash = (str) => {
        const out = [];
        for (const part of str.split(/\s+/)) {
          const prev = out[out.length - 1];
          if (prev && (prev.toLowerCase() === part.toLowerCase() || (part.length >= 4 && prev.toLowerCase().startsWith(part.toLowerCase())))) continue;
          out.push(part);
        }
        return out.join(' ');
      };
      const nameEn = squash(repeats(wordEn, typeEn) ? typeEn : `${wordEn} ${typeEn}`);
      const countIn = (str, w) => (w ? str.split(w).length - 1 : 0);
      let nameAr = squash(typeAr.includes(wordAr) ? typeAr : `${typeAr} ${wordAr}`);
      if (countIn(nameAr, wordAr) > 1) nameAr = typeAr;
      // Slug stays on the raw style + type join so existing links, image assignments
      // and the withdrawn list keep pointing at the same product.
      const slug = slugify(`${wordEn} ${typeEn}`);
      const [matEn, matAr] = MATERIALS[matIdx];
      const isShoe = cat.key === 'sneakers';
      const isAccessory = cat.key === 'accessories';
      const sizeLabels = isShoe ? SHOE_SIZES : isAccessory ? ONE_SIZE : APPAREL_SIZES;
      const fitKey = [[/oversized/i,'oversized'],[/boxy/i,'boxy'],[/baggy|relaxed/i,'relaxed'],[/wide/i,'wide'],[/slim/i,'slim'],[/straight/i,'straight'],[/tailor|pleated|blazer/i,'tailored']].find(([pattern])=>pattern.test(typeEn))?.[1] || 'regular';
      const fit = FITS[fitKey];
      const colors = colorKeys.map((k) => ({ key: colorKey(k), hex: COLORS[colorKey(k)].hex, name: COLORS[colorKey(k)] }));
      const seed = slug;
      const sizes = sizeLabels.map((label, si) => ({ label, stock: stockFor(seed, si) }));
      if (isAccessory) sizes[0].stock = 12 + (hash(seed) % 20);
      const totalStock = sizes.reduce((a, s) => a + s.stock, 0);
      let status = 'in-stock';
      if (tags.includes('limited')) status = totalStock > 0 ? 'in-stock' : 'sold-out';
      if (id === '004' && cat.key === 'jackets') status = 'coming-soon';
      if (totalStock === 0) status = 'sold-out';

      const sizeWord = isShoe ? 'EU sizes 39 to 46' : isAccessory ? 'one size' : 'XS to XXXL';
      const sizeWordAr = isShoe ? 'مقاسات أوروبية من 39 إلى 46' : isAccessory ? 'مقاس واحد' : 'من XS إلى XXXL';

      const publicCat = cat.key === 'tshirts' ? 'shirts' : cat.key;
      products.push({
        id,
        slug,
        art: false,
        sku: `HA-${cat.key.slice(0, 2).toUpperCase()}${id}`,
        cat: publicCat,
        sub: subcategoryFor(publicCat, typeEn),
        type: { en: typeEn, ar: typeAr },
        name: { en: nameEn, ar: nameAr },
        price,
        compareAt: compareAt || 0,
        currency: 'EGP',
        fit,
        material: { en: matEn, ar: matAr },
        care: isShoe ? CARE_SHOES : CARE,
        desc: {
          en: `${nameEn} in ${matEn.toLowerCase()}. Cut ${fit.en.toLowerCase()} through the body. Available in ${sizeWord}.`,
          ar: `${nameAr} من ${matAr}. بقصة ${fit.ar} على الجسم. متوفر بـ${sizeWordAr}.`,
        },
        colors,
        sizes,
        status,
        tags,
        collections,
        gender: 'men',
      });
    });
  }
  return products;
}


// Products whose photography could not be verified were withdrawn rather than shown
// with a wrong image. A short honest catalogue beats a padded one.
export const WITHDRAWN = new Set([
  'orchard-vintage-sweatshirt',
  'linen-drawstring-linen-pants',
  'twill-short-shorts',
  'denim-short-denim-shorts',
  'cargo-short-cargo-shorts',
  'lumen-wide-trousers',
  'meridian-zip-hoodie',
  'atelier-heavyweight-hoodie',
  'acetate-sunglasses',
  'alpine-puffer-jacket',
  'ash-graphic-hoodie',
  'ash-graphic-sweatshirt',
  'ash-graphic-t-shirt',
  'atelier-backpack',
  'atelier-jogger-joggers',
  'atelier-oversized-t-shirt',
  'atlas-low-top-sneaker',
  'baggy-baggy-jeans',
  'brushed-fleece-hoodie',
  'chain-bracelet',
  'chelsea-chelsea-boots',
  'cloud-chunky-sneaker',
  'cove-minimal-t-shirt',
  'district-heavy-hoodie',
  'essential-basic-t-shirt',
  'essential-sweatpants',
  'everyday-canvas-casual-sneaker',
  'featherweight-lightweight-jacket',
  'flannel-flannel-shirt',
  'gauze-textured-shirt',
  'halfmoon-half-zip-hoodie',
  'halfmoon-half-zip-sweatshirt',
  'harrington-harrington-jacket',
  'heavy-heavyweight-t-shirt',
  'heritage-heritage-sweatshirt',
  'indigo-denim-shirt',
  'ivory-boxy-sweatshirt',
  'ivory-boxy-t-shirt',
  'ivory-overshirt-jacket',
  'leather-belt',
  'leather-keychain',
  'longline-long-sleeve-t-shirt',
  'longline-trench-coat',
  'meridian-high-top-sneaker',
  'meridian-polo-polo-shirt',
  'meridian-premium-cotton-t-shirt',
  'minimalist-watch',
  'monogram-baseball-cap',
  'monogram-embroidered-t-shirt',
  'noir-leather-jacket',
  'onyx-bomber-jacket',
  'parachute-parachute-pants',
  'pleated-tailored-trousers',
  'resort-short-sleeve-shirt',
  'ribbed-beanie',
  'ribbed-socks',
  'sable-leather-leather-sneaker',
  'sable-regular-fit-t-shirt',
  'sable-suede-jacket',
  'signet-ring',
  'slim-card-wallet',
  'slim-slim-jeans',
  'slip-on-canvas-slip-on-shoes',
  'sprint-windbreaker',
  'straight-straight-jeans',
  'stripe-striped-shirt',
  'stripe-striped-t-shirt',
  'studio-oversized-shirt',
  'suede-court-suede-sneaker',
  'tailored-chino-chino-pants',
  'twill-casual-pants',
  'utility-cargo-cargo-pants',
  'utility-utility-jacket',
  'varsity-varsity-jacket',
  'velocity-running-sneaker',
  'vintage-vintage-sweatshirt',
  'vintage-vintage-wash-t-shirt',
  'wide-wide-leg-jeans',
  'winter-winter-parka',
  'wool-scarf',
]);

const show = ([en,ar]) => ({en,ar});
const pendingComposition = {en:'Composition not verified for this showroom sample.', ar:'الخامة غير مؤكدة لعينة العرض.'};
const colorSpec = (key) => ({key,hex:COLORS[key].hex,name:COLORS[key]});
const WAISTS = ['28','30','32','34','36','38'];
const stock = (slug,labels) => labels.map((label,i) => ({label,stock: i===0 && labels.length===1 ? 14 : stockFor(slug,i)}));
function fromPhoto(data, prior = {}) {
  const {id=prior.id,slug=prior.slug,cat=prior.cat,type,name,color,description,price=prior.price,fit='regular'} = data;
  const sizes = prior.sizes || stock(slug,cat==='pants'?WAISTS:cat==='sneakers'?SHOE_SIZES:cat==='accessories'?ONE_SIZE:APPAREL_SIZES);
  return {...prior,id,slug,cat,sku:prior.id===id && prior.sku ? prior.sku : `HA-${cat.slice(0,2).toUpperCase()}${id}`,
    sub:subcategoryFor(cat,type[0]),type:show(type),name:show(name),desc:show(description),price,compareAt:0,currency:'EGP',fit:FITS[fit],
    material:pendingComposition,care:{en:'Check the care label before cleaning.',ar:'راجع ملصق العناية قبل التنظيف.'},colors:[colorSpec(color)],sizes,
    status:sizes.some((s)=>s.stock>0)?'in-stock':'sold-out',tags:[],collections:prior.collections||['essentials'],gender:'men'};
}
export const CATALOG = [...buildCatalog().filter((p) => !WITHDRAWN.has(p.slug)).map((p) => CORRECTIONS[p.slug] ? fromPhoto({id:`R${p.id}`,...CORRECTIONS[p.slug]},p) : p), ...EXPANSION.map((p)=>fromPhoto(p))].map(p=>({...p,price:samplePrice(p),compareAt:0}));
