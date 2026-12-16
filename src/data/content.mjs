// HECTOR ATELIER — site copy, policies, collections, Egypt delivery data.
// Everything here is editable sample content. Business policies marked
// "sample" are placeholders until the store owner supplies real ones.

import { FREE_SHIP_AT,GIFT_VALUES,FIRST_ORDER_MIN,BUDGET,number } from './pricing.mjs';
export { GIFT_VALUES };

export const BRAND = {
  name: 'HECTOR ATELIER',
  slogan: { en: 'BEYOND THE ORDINARY.', ar: 'أبعد من المألوف.' },
  owner: 'Abdallah Farid',
  whatsapp: '201029693315',
  whatsappDisplay: '01029693315',
  email: 'hello@hectoratelier.example',
  city: { en: 'Port Said, Egypt', ar: 'بورسعيد، مصر' },
  socials: { instagram: '', facebook: '', tiktok: '' },
  currency: 'EGP',
};

export const SHIPPING = {
  freeOver: FREE_SHIP_AT,
  codFee: 0,
  zones: {
    portsaid: { fee: 45, days: '1' },
    canal: { fee: 60, days: '1–2' },
    delta: { fee: 70, days: '2–3' },
    cairo: { fee: 75, days: '2–3' },
    upper: { fee: 85, days: '3–5' },
    remote: { fee: 115, days: '4–6' },
  },
};

// 27 governorates with zone, delivery window and the main cities/areas used in checkout.
export const GOVERNORATES = [
  { key: 'cairo', en: 'Cairo', ar: 'القاهرة', zone: 'cairo', cities: [['Nasr City', 'مدينة نصر'], ['Heliopolis', 'مصر الجديدة'], ['Zamalek', 'الزمالك'], ['Maadi', 'المعادي'], ['New Cairo', 'القاهرة الجديدة'], ['Sheikh Zayed', 'الشيخ زايد'], ['Downtown', 'وسط البلد'], ['Mohandessin', 'المهندسين']] },
  { key: 'giza', en: 'Giza', ar: 'الجيزة', zone: 'giza', cities: [['Dokki', 'الدقي'], ['Haram', 'الهرم'], ['Faisal', 'فيصل'], ['6th of October', '6 أكتوبر'], ['Sheikh Zayed', 'الشيخ زايد'], ['Imbaba', 'إمبابة']] },
  { key: 'alexandria', en: 'Alexandria', ar: 'الإسكندرية', zone: 'delta', cities: [['Sidi Gaber', 'سيدي جابر'], ['Smouha', 'سموحة'], ['Miami', 'ميامي'], ['Agami', 'العجمي'], ['Borg El Arab', 'برج العرب']] },
  { key: 'qalyubia', en: 'Qalyubia', ar: 'القليوبية', zone: 'delta', cities: [['Banha', 'بنها'], ['Shubra El Kheima', 'شبرا الخيمة'], ['Qalyub', 'قليوب']] },
  { key: 'sharqia', en: 'Sharqia', ar: 'الشرقية', zone: 'delta', cities: [['Zagazig', 'الزقازيق'], ['10th of Ramadan', 'العاشر من رمضان'], ['Bilbeis', 'بلبيس']] },
  { key: 'dakahlia', en: 'Dakahlia', ar: 'الدقهلية', zone: 'delta', cities: [['Mansoura', 'المنصورة'], ['Mit Ghamr', 'ميت غمر'], ['Talkha', 'طلخا']] },
  { key: 'gharbia', en: 'Gharbia', ar: 'الغربية', zone: 'delta', cities: [['Tanta', 'طنطا'], ['El Mahalla El Kubra', 'المحلة الكبرى'], ['Kafr El Zayat', 'كفر الزيات']] },
  { key: 'monufia', en: 'Monufia', ar: 'المنوفية', zone: 'delta', cities: [['Shibin El Kom', 'شبين الكوم'], ['Menouf', 'منوف'], ['Ashmoun', 'أشمون']] },
  { key: 'beheira', en: 'Beheira', ar: 'البحيرة', zone: 'delta', cities: [['Damanhour', 'دمنهور'], ['Kafr El Dawwar', 'كفر الدوار'], ['Rashid', 'رشيد']] },
  { key: 'kafrelsheikh', en: 'Kafr El Sheikh', ar: 'كفر الشيخ', zone: 'delta', cities: [['Kafr El Sheikh', 'كفر الشيخ'], ['Desouk', 'دسوق'], ['Fuwwah', 'فوة']] },
  { key: 'damietta', en: 'Damietta', ar: 'دمياط', zone: 'canal', cities: [['Damietta', 'دمياط'], ['New Damietta', 'دمياط الجديدة'], ['Ras El Bar', 'رأس البر']] },
  { key: 'portsaid', en: 'Port Said', ar: 'بورسعيد', zone: 'portsaid', cities: [['Port Said', 'بورسعيد'], ['Port Fouad', 'بورفؤاد']] },
  { key: 'ismailia', en: 'Ismailia', ar: 'الإسماعيلية', zone: 'canal', cities: [['Ismailia', 'الإسماعيلية'], ['Fayed', 'فايد']] },
  { key: 'suez', en: 'Suez', ar: 'السويس', zone: 'canal', cities: [['Suez', 'السويس'], ['Ain Sokhna', 'العين السخنة']] },
  { key: 'fayoum', en: 'Fayoum', ar: 'الفيوم', zone: 'upper', cities: [['Fayoum', 'الفيوم'], ['Senoures', 'سنورس']] },
  { key: 'benisuef', en: 'Beni Suef', ar: 'بني سويف', zone: 'upper', cities: [['Beni Suef', 'بني سويف'], ['Nasser', 'ناصر']] },
  { key: 'minya', en: 'Minya', ar: 'المنيا', zone: 'upper', cities: [['Minya', 'المنيا'], ['Mallawi', 'ملوي']] },
  { key: 'asyut', en: 'Asyut', ar: 'أسيوط', zone: 'upper', cities: [['Asyut', 'أسيوط'], ['Abnoub', 'أبنوب']] },
  { key: 'sohag', en: 'Sohag', ar: 'سوهاج', zone: 'upper', cities: [['Sohag', 'سوهاج'], ['Girga', 'جرجا']] },
  { key: 'qena', en: 'Qena', ar: 'قنا', zone: 'upper', cities: [['Qena', 'قنا'], ['Luxor', 'الأقصر'], ['Nag Hammadi', 'نجع حمادي']] },
  { key: 'luxor', en: 'Luxor', ar: 'الأقصر', zone: 'upper', cities: [['Luxor City', 'مدينة الأقصر'], ['Esna', 'إسنا']] },
  { key: 'aswan', en: 'Aswan', ar: 'أسوان', zone: 'remote', cities: [['Aswan', 'أسوان'], ['Kom Ombo', 'كوم أمبو']] },
  { key: 'redsea', en: 'Red Sea', ar: 'البحر الأحمر', zone: 'remote', cities: [['Hurghada', 'الغردقة'], ['El Gouna', 'الجونة'], ['Marsa Alam', 'مرسى علم']] },
  { key: 'newsvalley', en: 'New Valley', ar: 'الوادي الجديد', zone: 'remote', cities: [['Kharga', 'الخارجة'], ['Dakhla', 'الداخلة']] },
  { key: 'matrouh', en: 'Matrouh', ar: 'مطروح', zone: 'remote', cities: [['Marsa Matrouh', 'مرسى مطروح'], ['El Alamein', 'العلمين'], ['Siwa', 'سيوة']] },
  { key: 'northsinai', en: 'North Sinai', ar: 'شمال سيناء', zone: 'remote', cities: [['Arish', 'العريش'], ['Bir El Abd', 'بئر العبد']] },
  { key: 'southsinai', en: 'South Sinai', ar: 'جنوب سيناء', zone: 'remote', cities: [['Sharm El Sheikh', 'شرم الشيخ'], ['Dahab', 'دهب'], ['Nuweiba', 'نويبع']] },
];

export const COLLECTIONS = [
  { key: 'new-arrivals', en: 'New Arrivals', ar: 'وصل حديثًا', line: { en: 'The latest HECTOR ATELIER releases.', ar: 'أحدث إصدارات هيكتور أتيليه.' }, rule: (p) => p.collections.includes('new-arrivals') },
  { key: 'best-sellers', en: 'Best Sellers', ar: 'الأكثر مبيعًا', line: { en: 'Our most requested pieces.', ar: 'القطع الأكثر طلبًا.' }, rule: (p) => p.collections.includes('best-sellers') },
  { key: 'essentials', en: 'The Essentials', ar: 'الأساسيات', line: { en: 'Timeless pieces for everyday wear.', ar: 'قطع خالدة لكل يوم.' }, rule: (p) => p.collections.includes('essentials') },
  { key: 'winter', en: 'Winter Collection', ar: 'مجموعة الشتاء', line: { en: 'Weight, warmth, and a clean line.', ar: 'ثقل ودفء وخط نظيف.' }, rule: (p) => p.collections.includes('winter') },
  { key: 'summer', en: 'Summer Collection', ar: 'مجموعة الصيف', line: { en: 'Lightweight pieces for the heat.', ar: 'قطع خفيفة للحرارة.' }, rule: (p) => p.collections.includes('summer') },
  { key: 'limited', en: 'Limited Edition', ar: 'إصدار محدود', line: { en: 'Small runs, kept small on purpose.', ar: 'كميات صغيرة، صغيرة عن قصد.' }, rule: (p) => p.collections.includes('limited') },
  { key: 'hector-edit', en: 'The Hector Edit', ar: 'اختيارات هيكتور', line: { en: 'Styled looks, shoppable piece by piece.', ar: 'إطلالات منسقة، تُشترى قطعة بقطعة.' }, rule: () => true },
];

export const LOOKS = [
  {
    "key": "premium-black",
    "en": "Premium Black",
    "ar": "الأسود الفاخر",
    "tag": {
      "en": "Monochrome",
      "ar": "لون واحد"
    },
    "note": {
      "en": "Let the fit do the work: a clean tee, straight jeans and low-profile shoes.",
      "ar": "تي شيرت بقصة بسيطة مع جينز مستقيم وحذاء منخفض. اختلاف الملمس يكفي."
    },
    "items": [
      "form-black-t-shirt",
      "ink-straight-jeans",
      "court-low-sneaker"
    ],
    "photo": "/assets/img/looks/look-1.webp"
  },
  {
    "key": "beige-minimal",
    "en": "Beige Minimal",
    "ar": "البيج المينيمال",
    "tag": {
      "en": "Tonal dressing",
      "ar": "درجات هادية"
    },
    "note": {
      "en": "Keep sand and off-white together. Use the darker leather as a small accent.",
      "ar": "نسّق الرملي مع الأوف وايت، وسيب الجلد الأغمق كتفصيلة بسيطة."
    },
    "items": [
      "coast-linen-shirt",
      "dune-tapered-pants",
      "daybreak-moulded-clogs",
      "slim-card-holder"
    ],
    "photo": "/assets/img/looks/look-2.webp"
  },
  {
    "key": "everyday-casual",
    "en": "Everyday Casual",
    "ar": "الكاجوال اليومي",
    "tag": {
      "en": "Everyday",
      "ar": "لكل يوم"
    },
    "note": {
      "en": "Grey and dark denim give you room to change the shoes without changing the look.",
      "ar": "الرمادي مع الجينز الغامق قاعدة سهلة. غيّر الحذاء من غير ما تغيّر الإطلالة."
    },
    "items": [
      "atelier-crewneck-sweatshirt",
      "ink-straight-jeans",
      "mono-low-top-sneaker"
    ],
    "photo": "/assets/img/looks/look-3.webp"
  },
  {
    "key": "modern-streetwear",
    "en": "Modern Streetwear",
    "ar": "ستريت وير",
    "tag": {
      "en": "Streetwear",
      "ar": "ستريت وير"
    },
    "note": {
      "en": "Balance an oversized hoodie with relaxed cargo jeans and a compact crossbody.",
      "ar": "وازن الهودي الواسع بجينز كارغو مريح وشنطة كروس صغيرة."
    },
    "items": [
      "nocturne-oversized-hoodie",
      "slate-cargo-jeans",
      "retro-retro-runner",
      "folio-textured-crossbody"
    ],
    "photo": null
  },
  {
    "key": "winter-essentials",
    "en": "Winter Layers",
    "ar": "طبقات الشتاء",
    "tag": {
      "en": "Winter",
      "ar": "الشتاء"
    },
    "note": {
      "en": "Start with fleece. Keep the coat roomy enough to sit neatly over it.",
      "ar": "ابدأ بطبقة فليس، واختار مقاس المعطف بحيث يقعد براحة فوقها."
    },
    "items": [
      "camden-wool-coat",
      "haven-fleece-hoodie",
      "graphite-straight-trousers",
      "croft-lace-up-brogues"
    ],
    "photo": null
  },
  {
    "key": "smart-casual",
    "en": "Smart Casual",
    "ar": "سمارت كاجوال",
    "tag": {
      "en": "Smart casual",
      "ar": "سمارت كاجوال"
    },
    "note": {
      "en": "A light Oxford and straight trousers give the dark coach jacket a sharper line. Finish with lace-up brogues.",
      "ar": "أوكسفورد فاتح وبنطلون مستقيم مع جاكيت غامق، وحذاء كلاسيكي برباط."
    },
    "items": [
      "heritage-coach-jacket",
      "bramley-oxford-shirt",
      "knight-tailored-trousers",
      "croft-lace-up-brogues"
    ],
    "photo": null
  },
  {
    "key": "weekend-outfit",
    "en": "The Weekend",
    "ar": "إطلالة الويك إند",
    "tag": {
      "en": "Weekend",
      "ar": "الويك إند"
    },
    "note": {
      "en": "Keep the shorts and shoes understated and give the camp collar room.",
      "ar": "قميص بياقة مفتوحة وشورت هادي للمشاوير الخفيفة."
    },
    "items": [
      "linen-camp-linen-shirt",
      "harvest-casual-shorts",
      "studio-slide-slides"
    ],
    "photo": null
  },
  {
    "key": "evening-layer",
    "en": "Evening Layer",
    "ar": "طبقة المساء",
    "tag": {
      "en": "After dark",
      "ar": "بالليل"
    },
    "note": {
      "en": "A denim jacket over a plain black tee takes you into the evening.",
      "ar": "جاكيت جينز فوق تي شيرت أسود سادة لإطلالة بالليل."
    },
    "items": [
      "indigo-denim-jacket",
      "form-black-t-shirt",
      "graphite-straight-trousers",
      "court-low-sneaker"
    ],
    "photo": null
  },
  {
    "key": "resort-neutral",
    "en": "Light Summer",
    "ar": "صيف خفيف",
    "tag": {
      "en": "Summer",
      "ar": "الصيف"
    },
    "note": {
      "en": "An open linen collar and easy shorts work without another layer.",
      "ar": "قميص كتان مفتوح عند الرقبة وشورت مريح، من غير طبقة زيادة."
    },
    "items": [
      "coast-linen-shirt",
      "harbor-drawstring-shorts",
      "daybreak-moulded-clogs"
    ],
    "photo": null
  }
];

export const DROPS = [
  {
    key: 'atelier-noir',
    en: 'ATELIER NOIR', ar: 'أتولييه نوار',
    date: '2027-01-15T19:00:00+02:00',
    note: { en: 'A study in black: six pieces, one tone.', ar: 'دراسة في الأسود: ست قطع، لون واحد.' },
    items: ['quilted-quilted-jacket', 'nocturne-oversized-hoodie', 'pleated-trousers', 'chelsea-boots'],
  },
  {
    key: 'desert-line',
    en: 'DESERT LINE', ar: 'خط الصحراء',
    date: '2027-03-05T19:00:00+02:00',
    note: { en: 'Sand tones cut for the heat.', ar: 'درجات رملية مقصوصة للحرارة.' },
    items: ['linen-camp-shirt', 'linen-drawstring-pant', 'suede-court-sneaker'],
  },
];

export const JOURNAL = [
  {
    key: 'how-to-style-oversized-hoodies',
    en: 'How to style an oversized hoodie without losing your shape',
    ar: 'إزاي تنسّق هودي أوفرسايز من غير ما تفقد شكلك',
    date: '2026-11-28',
    read: 4,
    dek: { en: 'Volume is a decision, not an accident. Three rules that keep a big hoodie looking intentional.', ar: 'الحجم قرار، مش صدفة. تلات قواعد تخلي الهودي الواسع يبان مقصود.' },
    body: {
      en: [
        'An oversized hoodie works when one other piece in the outfit is sharp. Keep the bottom half clean: a straight jean or a tailored trouser, hem sitting on the shoe, no stacking.',
        'Watch the shoulder seam. A good oversized fit drops the seam just past the shoulder; much further and the garment starts to wear you instead of the other way round.',
        'Colour does the rest. One tone from shoulder to hem reads as a choice. Two tones need a third to balance them, and that is where most outfits start to look busy.',
      ],
      ar: [
        'الهودي الأوفرسايز ينجح لما تكون قطعة واحدة تانية في اللبس حادة. سيب النص التحتاني نضيف: جينز سترايت أو بنطلون تيلورد، الطول على الحذاء بالظبط من غير تكديس.',
        'بص على خياطة الكتف. القصة الأوفرسايز الكويسة بتنزّل الخياطة بعد الكتف بشوية؛ أكتر من كده والهدوم هي اللي بتلبسك.',
        'اللون بيعمل الباقي. لون واحد من الكتف للقدم يبان اختيار. لونين محتاجين تالت يوازنهم، وهنا أغلب الإطلالات بتبان مزدحمة.',
      ],
    },
  },
  {
    key: 'neutral-colour-combinations',
    en: 'Neutral colour combinations that always work',
    ar: 'تنسيقات الألوان المحايدة اللي بتنجح دايمًا',
    date: '2026-11-14',
    read: 3,
    dek: { en: 'Ivory, taupe, charcoal: a palette that forgives everything except clutter.', ar: 'عاجي، تاوب، فحمي: لوحة بتسامح كل حاجة إلا الزحمة.' },
    body: {
      en: [
        'Start with two neutrals and one texture. Ivory on beige is flat; ivory on beige with a brushed fleece next to a smooth cotton is not.',
        'Charcoal is the safest anchor in a warm palette. It darkens a beige look without turning it cold the way black does.',
        'Keep metals consistent. Silver hardware with silver jewellery, and nothing gold in the same outfit unless it is the only accent.',
      ],
      ar: [
        'ابدأ بلونين محايدين وملمس واحد. العاجي على البيج مسطح؛ لكن عاجي على بيج مع فليس مفروش جانب قطن ناعم مش مسطح.',
        'الفحمي هو أثبت مرساة في لوحة دافئة. بيغمّق إطلالة البيج من غير ما يبرّدها زي الأسود.',
        'خلّي المعادن متسقة. إكسسوارات فضية مع مجوهرات فضية، ومن غير ذهبي في نفس الإطلالة إلا لو هو التاتش الوحيد.',
      ],
    },
  },
  {
    key: 'minimalist-wardrobe',
    en: 'Building a minimalist wardrobe in twelve pieces',
    ar: 'تبني خزانة مينيمال في 12 قطعة',
    date: '2026-10-30',
    read: 5,
    dek: { en: 'Fewer pieces, better ones, chosen so they all speak to each other.', ar: 'قطع أقل، أفضل، مختارة بحيث كلها تتفق مع بعض.' },
    body: {
      en: [
        'Twelve pieces is not a rule, it is a test. If a new item cannot be worn three ways with what you already own, it is a costume, not a wardrobe.',
        'Begin with three tees, two shirts, two knit layers, two trousers, one jacket, one pair of sneakers and one pair of boots. That covers a week without repeating a silhouette.',
        'Replace, do not accumulate. The moment a piece stops being worn, it leaves. A wardrobe that fits in one rail stays visible, and visible clothes get worn.',
      ],
      ar: [
        'الـ12 قطعة مش قانون، دي اختبار. لو القطعة الجديدة مش هتتلبس بتلات طرق مع اللي عندك، دي زيّ تنكري مش خزانة.',
        'ابدأ بتلات تيشيرتات، قميصين، طبقتين تريكو، بنطلونين، جاكيت، سنيكرز، وبوت. ده بيغطي أسبوع من غير تكرار نفس الشكل.',
        'استبدل، متكدّسش. أول ما القطعة تبطّل تتلبس، تخرج. الخزانة اللي بتدخل في رف واحد بتفضل ظاهرة، والهدوم الظاهرة بتتلبس.',
      ],
    },
  },
  {
    key: 'smart-casual-guide',
    en: 'Smart casual, decoded',
    ar: 'السمارت كاجوال ببساطة',
    date: '2026-10-12',
    read: 4,
    dek: { en: 'The hardest dress code, solved by removing one element.', ar: 'أصعب دريس كود، بيتحل بشيل عنصر واحد.' },
    body: {
      en: [
        'Smart casual fails when both halves are formal. A blazer with suit trousers is a suit missing its jacket; a blazer with chinos and a clean sneaker is smart casual.',
        'The shirt is the lever. A crisp oxford tucked in reads formal; the same shirt open over a tee reads relaxed. Same garment, different register.',
        'Shoes decide it. Leather loafers finish the look; a chunky runner pulls it back to the street. Neither is wrong, but pick one on purpose.',
      ],
      ar: [
        'السمارت كاجوال بيفشل لما النصين رسميين. بليزر مع بنطلون بدلة يبقى بدلة ناقصة جاكيت؛ بليزر مع شينو وسنيكر نضيف يبقى سمارت كاجوال.',
        'القميص هو المفتاح. أوكسفورد مكوي ومدخل جوه البنطلون يبان رسمي؛ نفس القميص مفتوح فوق تيشيرت يبان مرتاح. نفس القطعة، مستوى مختلف.',
        'الحذاء بيحسم. لوفر جلد يكمّل الإطلالة؛ سنيكر شانكي يرجّعها للشارع. مفيش غلط، بس اختار عن قصد.',
      ],
    },
  },
  {
    key: 'choosing-the-right-sneaker',
    en: 'Choosing the right sneaker for the outfit',
    ar: 'إزاي تختار السنيكرز المناسب للّبس',
    date: '2026-09-26',
    read: 3,
    dek: { en: 'Low profile for tailoring, volume for denim, nothing in between.', ar: 'لو بروفايل مع الرسمي، فوليوم مع الجينز، ولا حاجة بينهم.' },
    body: {
      en: [
        'A low, leather sneaker is the only sneaker that works with a blazer. Anything with a chunky sole fights the line of a tailored trouser.',
        'Baggy denim wants volume underneath, otherwise the hem swallows the shoe and the whole silhouette collapses.',
        'Keep the colour quiet. White or black will outlast every trend you buy around it.',
      ],
      ar: [
        'السنيكر لو الجلد هو الوحيد اللي بيمشي مع بليزر. أي نعل شانكي بيتخانق مع خط البنطلون التيلورد.',
        'الجينز الباجي محتاج فوليوم تحته، وإلا الطرف بيبلع الحذاء والشكل كله بيقع.',
        'خلّي اللون هادي. الأبيض أو الأسود هيفضلوا بعد كل ترند تشتريه حواليهم.',
      ],
    },
  },
  {
    key: 'understanding-fits',
    en: 'Understanding fits: slim, regular, relaxed, oversized, boxy',
    ar: 'فهم القصات: سليم، ريغولار، ريلاكسد، أوفرسايز، بوكسي',
    date: '2026-09-08',
    read: 4,
    dek: { en: 'Five words that decide whether a garment fits you or not.', ar: 'خمس كلمات بتحدد إذا كانت القطعة على مقاسك ولا لأ.' },
    body: {
      en: [
        'Slim follows the body with a little room. Regular leaves a hand-width at the chest. Relaxed adds room at the shoulder and the waist without dropping the seam.',
        'Oversized is a pattern, not a size: the shoulder seam drops, the body widens, the sleeve stays long enough to stack at the wrist.',
        'Boxy is wide and short. It works best with a high-waisted trouser; with a low rise it reads as a mistake.',
      ],
      ar: [
        'السليم بيمشي على الجسم بمساحة صغيرة. الريغولار بيسيب مساحة كف عند الصدر. الريلاكسد بيزوّد مساحة عند الكتف والوسط من غير ما ينزّل الخياطة.',
        'الأوفرسايز باترون مش مقاس: خياطة الكتف بتنزل، الجسم بيوسع، والكم بيفضل طويل بما يكفي يتكدس عند الرسغ.',
        'البوكسي واسع وقصير. بينجح مع بنطلون عالي الوسط؛ مع وسط منخفض بيبان غلطة.',
      ],
    },
  },
];

export const FAQ = [
  { q: { en: 'How do I place an order?', ar: 'إزاي أطلب؟' }, a: { en: 'Add pieces to the bag, open the bag, then complete checkout. You fill in your details, review the order, and the site prepares a WhatsApp message with every item, size and colour. You send it to us on WhatsApp and we confirm availability and delivery time with you directly.', ar: 'ضيف القطع للسلة، افتح السلة، وكمّل الطلب. بتكتب بياناتك وتراجع الطلب، والموقع بيجهّز رسالة واتساب فيها كل قطعة والمقاس واللون. تبعتلنا الرسالة على واتساب وإحنا بنأكد التوفر وميعاد التوصيل معاك مباشرة.' } },
  { q: { en: 'Is the order confirmed once I send the WhatsApp message?', ar: 'الطلب بيتأكد بمجرد ما أبعت رسالة الواتساب؟' }, a: { en: 'No. Sending the message puts your order in front of us. It is confirmed only after we reply to you on WhatsApp. You pay when the order arrives.', ar: 'لأ. إرسال الرسالة بيحط طلبك قدامنا. الطلب بيتأكد بعد ما نرد عليك على واتساب. الدفع عند استلام الطلب.' } },
  { q: { en: 'How do I pay?', ar: 'هدفع إزاي؟' }, a: { en: 'Pay the courier in cash when your order arrives. Cash on delivery applies in every governorate.', ar: 'بتدفع للمندوب نقدًا عند استلام الطلب. الدفع عند الاستلام في كل المحافظات.' } },
  { q: { en: 'How much is delivery?', ar: 'التوصيل بكام؟' }, a: { en: `Delivery is calculated by governorate at checkout and shown before you send the order. Orders from ${number(SHIPPING.freeOver)} EGP ship free.`, ar: `التوصيل بيتحسب حسب المحافظة وقت الطلب وبيظهر قبل ما تبعت. الطلبات من ${number(SHIPPING.freeOver)} جنيه شحن مجاني.` } },
  { q: { en: 'How long does delivery take?', ar: 'التوصيل بياخد قد إيه؟' }, a: { en: 'Port Said and Port Fouad: 1 working day. Ismailia, Suez and Damietta: 1–2. Cairo, Giza, the Delta and Alexandria: 2–3. Upper Egypt: 3–5. The Red Sea, Sinai, Matrouh and the New Valley: 4–6. These are estimates, not promises, and we confirm the exact window on WhatsApp.', ar: 'بورسعيد وبورفؤاد: يوم عمل واحد. الإسماعيلية والسويس ودمياط: 1–2. القاهرة والجيزة والدلتا والإسكندرية: 2–3. الصعيد: 3–5. البحر الأحمر وسيناء ومطروح والوادي الجديد: 4–6. دي تقديرات مش وعود، وبنأكد الميعاد بالظبط على واتساب.' } },
  { q: { en: 'Can I exchange a size?', ar: 'أقدر أبدل المقاس؟' }, a: { en: 'Yes, within 14 days of delivery, unworn with tags attached, subject to stock. The return shipping is on the customer unless the piece arrived faulty. Contact us on WhatsApp with your order reference before sending anything back.', ar: 'أيوه، خلال 14 يوم من الاستلام، غير مستخدم وبالتيكيت، حسب التوفر. شحن الإرجاع على العميل إلا لو القطعة وصلت معيبة. كلّمنا على واتساب برقم الطلب قبل ما ترجع أي حاجة.' } },
  { q: { en: 'Are the sizes true to size?', ar: 'المقاسات مضبوطة؟' }, a: { en: 'Each product page lists its fit (regular, relaxed, oversized, boxy). Our size guide has chest, shoulder, length and sleeve measurements for every category. If you are between sizes on an oversized piece, take the smaller one.', ar: 'كل صفحة منتج مكتوب عليها القصة (ريغولار، ريلاكسد، أوفرسايز، بوكسي). دليل المقاسات فيه قياسات الصدر والكتف والطول والكم لكل فئة. لو بين مقاسين في قطعة أوفرسايز، خد الأصغر.' } },
  { q: { en: 'Do you have a physical store?', ar: 'فيه فرع؟' }, a: { en: 'Not yet. The store currently sells online and delivers across Egypt.', ar: 'لسه لأ. المتجر بيبيع أونلاين وبيوصّل لكل محافظات مصر.' } },
  { q: { en: 'How do I know the stock is real?', ar: 'أعرف منين إن المخزون حقيقي؟' }, a: { en: 'This demo store shows sample stock levels. A size marked sold out cannot be added to the bag. Real stock is confirmed by us on WhatsApp before you pay anything.', ar: 'المتجر التجريبي ده بيعرض مخزون تقديري. المقاس اللي مكتوب عليه نافد مش بيتضاف للسلة. المخزون الحقيقي بنأكده على واتساب قبل أي دفع.' } },
];

export const POLICIES = {
  shipping: {
    en: 'Shipping & Delivery',
    ar: 'الشحن والتوصيل',
    intro: {
      en: 'Sample policy text. The store owner should confirm fees and windows before launch.',
      ar: 'نص سياسة تجريبي. صاحب المتجر لازم يأكد الرسوم والمواعيد قبل الإطلاق.',
    },
    sections: [
      { h: { en: 'Fees by governorate', ar: 'الرسوم حسب المحافظة' }, p: { en: `Port Said and Port Fouad ${SHIPPING.zones.portsaid.fee} EGP, canal cities ${SHIPPING.zones.canal.fee} EGP, Cairo, Giza, the Delta and Alexandria ${SHIPPING.zones.delta.fee}–${SHIPPING.zones.cairo.fee} EGP, Upper Egypt ${SHIPPING.zones.upper.fee} EGP, the Red Sea, Sinai, Matrouh and the New Valley ${SHIPPING.zones.remote.fee} EGP. Free delivery on orders from ${number(SHIPPING.freeOver)} EGP.`, ar: `بورسعيد وبورفؤاد ${SHIPPING.zones.portsaid.fee} جنيه، مدن القناة ${SHIPPING.zones.canal.fee} جنيه، القاهرة والجيزة والدلتا والإسكندرية ${SHIPPING.zones.delta.fee}–${SHIPPING.zones.cairo.fee} جنيه، الصعيد ${SHIPPING.zones.upper.fee} جنيه، البحر الأحمر وسيناء ومطروح والوادي الجديد ${SHIPPING.zones.remote.fee} جنيه. توصيل مجاني للطلبات من ${number(SHIPPING.freeOver)} جنيه.` } },
      { h: { en: 'Delivery windows', ar: 'مواعيد التوصيل' }, p: { en: 'Port Said and Port Fouad 1 working day, canal cities 1–2, Cairo, Giza, the Delta and Alexandria 2–3, Upper Egypt 3–5, remote governorates 4–6. Orders placed after 4 PM are processed the next working day.', ar: 'بورسعيد وبورفؤاد يوم عمل واحد، مدن القناة 1–2، القاهرة والجيزة والدلتا والإسكندرية 2–3، الصعيد 3–5، المحافظات البعيدة 4–6. الطلبات بعد الرابعة عصرًا بتتنفذ يوم العمل التالي.' } },
      { h: { en: 'Cash on delivery', ar: 'الدفع عند الاستلام' }, p: { en: 'Available in every governorate. You pay the courier in cash when the order arrives.', ar: 'متاح في كل المحافظات. بتدفع للمندوب كاش وقت الاستلام.' } },
    ],
  },
  returns: {
    en: 'Returns & Exchanges',
    ar: 'الاستبدال والإرجاع',
    intro: { en: 'Sample policy text, editable by the store owner.', ar: 'نص سياسة تجريبي، قابل للتعديل من صاحب المتجر.' },
    sections: [
      { h: { en: 'Exchange window', ar: 'مدة الاستبدال' }, p: { en: '14 days from delivery for size exchanges, provided the piece is unworn, unwashed and still carries its tags.', ar: '14 يوم من الاستلام لاستبدال المقاس، بشرط إن القطعة مش مستخدمة ولا مغسولة ولسه فيها التيكيت.' } },
      { h: { en: 'Return shipping', ar: 'شحن الإرجاع' }, p: { en: 'Paid by the customer unless the item arrived faulty or the wrong piece was sent.', ar: 'على العميل إلا لو القطعة وصلت معيبة أو اتبعت غلط.' } },
      { h: { en: 'Non-returnable items', ar: 'قطع غير قابلة للإرجاع' }, p: { en: 'Underwear, socks and pierced jewellery cannot be returned for hygiene reasons.', ar: 'الملابس الداخلية والجوارب والمجوهرات المثقوبة مش بترجع لأسباب صحية.' } },
    ],
  },
  privacy: {
    en: 'Privacy Policy',
    ar: 'سياسة الخصوصية',
    intro: { en: 'Sample policy text describing what this site actually stores.', ar: 'نص سياسة تجريبي بيوصف اللي الموقع بيخزنه فعليًا.' },
    sections: [
      { h: { en: 'What this site stores', ar: 'الموقع بيخزن إيه' }, p: { en: 'Your bag, wishlist, recently viewed products and language choice are saved in your own browser storage. Checkout details are used to build the WhatsApp message and are saved on your device as an order record so you can track it.', ar: 'السلة والمفضلة والمنتجات اللي شوفتها واللغة بتتخزن في متصفحك. بيانات الطلب بتستخدم لتكوين رسالة الواتساب وبتتخزن على جهازك كسجل طلب علشان تقدر تتابعه.' } },
      { h: { en: 'What leaves your device', ar: 'إيه اللي بيطلع من جهازك' }, p: { en: 'Only what you choose to send: the WhatsApp order message, and any newsletter or notification signup you submit. Nothing is sold or shared with advertisers.', ar: 'بس اللي انت تختار تبعته: رسالة طلب الواتساب، وأي اشتراك في النشرة أو التنبيهات. مفيش بيع أو مشاركة مع إعلانات.' } },
      { h: { en: 'Your controls', ar: 'تحكمك' }, p: { en: 'You can clear everything this site stores from the footer link "Clear local data", or by clearing your browser storage.', ar: 'تقدر تمسح كل حاجة الموقع بيخزنها من لينك "مسح البيانات المحلية" في الفوتر، أو بمسح تخزين المتصفح.' } },
    ],
  },
  terms: {
    en: 'Terms & Conditions',
    ar: 'الشروط والأحكام',
    intro: { en: 'Sample terms. Have these reviewed before trading.', ar: 'شروط تجريبية. راجعها قبل التشغيل الفعلي.' },
    sections: [
      { h: { en: 'Orders', ar: 'الطلبات' }, p: { en: 'An order is an offer to buy. It becomes binding when we confirm it on WhatsApp. Prices are in Egyptian pounds and include VAT where applicable.', ar: 'الطلب عرض للشراء. بيبقى ملزم لما نأكده على واتساب. الأسعار بالجنيه المصري وشاملة الضريبة حيث تنطبق.' } },
      { h: { en: 'Sample catalogue', ar: 'كتالوج تجريبي' }, p: { en: 'Product names, imagery, prices and stock in this demo store are samples. Confirm the exact item, colour, size and price with us before paying.', ar: 'أسماء المنتجات والصور والأسعار والمخزون في المتجر التجريبي ده نماذج. أكد القطعة واللون والمقاس والسعر معانا قبل الدفع.' } },
      { h: { en: 'Liability', ar: 'المسؤولية' }, p: { en: 'We are responsible for delivering the confirmed order in the confirmed condition. Colour can vary slightly between screens and fabric batches.', ar: 'إحنا مسؤولين عن توصيل الطلب المؤكد في الحالة المؤكدة. اللون ممكن يختلف بسيط بين الشاشات ودفعات القماش.' } },
    ],
  },
};

export const ABOUT = {
  heading: { en: 'MORE THAN JUST CLOTHING.', ar: 'أكتر من مجرد ملابس.' },
  story: {
    en: [
      'HECTOR ATELIER represents a modern approach to men\u2019s fashion, where timeless elegance meets contemporary street culture.',
      'We believe style is not about following every trend. It is about building an identity through confidence, simplicity, and attention to detail.',
      'Every piece is selected to reflect a balance between comfort, quality, and modern design.',
    ],
    ar: [
      'هيكتور أتيليه بيمثّل نظرة حديثة لملابس الرجالة، حيث الأناقة الخالدة تقابل ثقافة الشارع المعاصرة.',
      'إحنا مؤمنين إن الستايل مش اتباع كل ترند. الستايل هو إنك تبني هوية بالثقة والبساطة والاهتمام بالتفاصيل.',
      'كل قطعة مختارة لتعكس توازن بين الراحة والجودة والتصميم الحديث.',
    ],
  },
  philosophy: { en: 'BEYOND THE ORDINARY.', ar: 'أبعد من المألوف.' },
  pillars: [
    { t: { en: 'Selection', ar: 'الاختيار' }, d: { en: 'Few pieces, chosen slowly, kept in rotation for years.', ar: 'قطع قليلة، مختارة بهدوء، بتفضل في الدوران سنين.' } },
    { t: { en: 'Fit', ar: 'القصة' }, d: { en: 'Five fits, documented on every page, so the size is a decision and not a guess.', ar: 'خمس قصات، موثقة في كل صفحة، علشان المقاس يبقى قرار مش تخمين.' } },
    { t: { en: 'Restraint', ar: 'الاعتدال' }, d: { en: 'No loud logos. The monogram is small, tonal, and earned.', ar: 'مفيش لوجوهات صارخة. المونوجرام صغير، بنفس اللون، ومستحق.' } },
  ],
};

export const SIZE_GUIDE = {
  note: { en: 'All measurements are sample estimates in centimetres until the store supplies real garment measurements.', ar: 'كل القياسات تقديرية بالسنتيمتر لحد ما المتجر يوفر قياسات القطع الحقيقية.' },
  apparel: {
    label: { en: 'Tops (hoodies, sweatshirts, t-shirts, shirts)', ar: 'القطع العلوية (هوديز، سويت شيرت، تي شيرت، قمصان)' },
    cols: [
      { k: 'size', en: 'Size', ar: 'المقاس' },
      { k: 'chest', en: 'Chest (cm)', ar: 'الصدر (سم)' },
      { k: 'shoulder', en: 'Shoulder (cm)', ar: 'الكتف (سم)' },
      { k: 'length', en: 'Body length (cm)', ar: 'طول الجسم (سم)' },
      { k: 'sleeve', en: 'Sleeve (cm)', ar: 'الكم (سم)' },
    ],
    rows: [
      ['XS', 96, 43, 64, 60],
      ['S', 102, 45, 66, 61],
      ['M', 108, 47, 68, 62],
      ['L', 114, 49, 70, 63],
      ['XL', 120, 51, 72, 64],
      ['XXL', 126, 53, 74, 65],
      ['XXXL', 132, 55, 76, 66],
    ],
  },
  bottoms: {
    label: { en: 'Bottoms (jeans, pants, shorts)', ar: 'القطع السفلية (جينز، بناطيل، شورت)' },
    cols: [
      { k: 'size', en: 'Size', ar: 'المقاس' },
      { k: 'waist', en: 'Waist (cm)', ar: 'الوسط (سم)' },
      { k: 'hip', en: 'Hip (cm)', ar: 'الأرداف (سم)' },
      { k: 'inseam', en: 'Inseam (cm)', ar: 'الطول الداخلي (سم)' },
    ],
    rows: [['XS', 74, 92, 76], ['S', 78, 96, 77], ['M', 82, 100, 78], ['L', 86, 104, 79], ['XL', 90, 108, 80], ['XXL', 94, 112, 81], ['XXXL', 98, 116, 82]],
  },
  shoes: {
    label: { en: 'Footwear', ar: 'الأحذية' },
    cols: [
      { k: 'eu', en: 'EU', ar: 'أوروبي' },
      { k: 'uk', en: 'UK', ar: 'بريطاني' },
      { k: 'us', en: 'US', ar: 'أمريكي' },
      { k: 'cm', en: 'Foot length (cm)', ar: 'طول القدم (سم)' },
    ],
    rows: [['39', '5.5', '6.5', 24.5], ['40', '6.5', '7.5', 25], ['41', '7.5', '8.5', 26], ['42', '8', '9', 26.5], ['43', '9', '10', 27.5], ['44', '9.5', '10.5', 28], ['45', '10.5', '11.5', 29], ['46', '11', '12', 29.5]],
  },
  howto: [
    { t: { en: 'Chest', ar: 'الصدر' }, d: { en: 'Measure around the fullest part of the chest, tape level under the arms.', ar: 'قيس حول أوسع جزء من الصدر، الشريط أفقي تحت الإبط.' } },
    { t: { en: 'Shoulder', ar: 'الكتف' }, d: { en: 'From shoulder seam to shoulder seam across the back.', ar: 'من خياطة الكتف لخياطة الكتف عبر الظهر.' } },
    { t: { en: 'Waist', ar: 'الوسط' }, d: { en: 'Around the natural waistline, above the hip bone.', ar: 'حول خط الوسط الطبيعي، فوق عظمة الحوض.' } },
    { t: { en: 'Inseam', ar: 'الطول الداخلي' }, d: { en: 'From the crotch seam to the hem along the inner leg.', ar: 'من خياطة الحجر لطرف البنطلون على طول الساق الداخلي.' } },
  ],
  fits: [
    { k: 'slim', en: 'Slim', ar: 'سليم', d: { en: 'Follows the body with a little room.', ar: 'بيمشي على الجسم بمساحة صغيرة.' } },
    { k: 'regular', en: 'Regular', ar: 'ريغولار', d: { en: 'A hand-width of room at the chest.', ar: 'مساحة كف عند الصدر.' } },
    { k: 'relaxed', en: 'Relaxed', ar: 'ريلاكسد', d: { en: 'More room at shoulder and waist, seam stays on the shoulder.', ar: 'مساحة أكتر عند الكتف والوسط، الخياطة على الكتف.' } },
    { k: 'oversized', en: 'Oversized', ar: 'أوفرسايز', d: { en: 'Dropped shoulder, wider body, longer sleeve.', ar: 'كتف منزّل، جسم أوسع، كم أطول.' } },
    { k: 'boxy', en: 'Boxy', ar: 'بوكسي', d: { en: 'Wide and short through the body.', ar: 'واسع وقصير على الجسم.' } },
  ],
};

export const QUIZ = [
  {
    key: 'style',
    q: { en: 'Which world do you dress from?', ar: 'بتلبس من أنهي عالم؟' },
    options: [
      { k: 'minimal', en: 'Minimal', ar: 'مينيمال', d: { en: 'Clean lines, few colours.', ar: 'خطوط نضيفة، ألوان قليلة.' } },
      { k: 'street', en: 'Streetwear', ar: 'ستريت وير', d: { en: 'Volume, graphics, sneakers.', ar: 'حجم، طبعات، سنيكرز.' } },
      { k: 'smart', en: 'Smart casual', ar: 'سمارت كاجوال', d: { en: 'Tailoring softened.', ar: 'رسمي بشكل مرتاح.' } },
      { k: 'luxe', en: 'Luxury casual', ar: 'كاجوال فاخر', d: { en: 'Quiet, expensive, easy.', ar: 'هادي، غالي، مريح.' } },
    ],
  },
  {
    key: 'fit',
    q: { en: 'How do you like clothes to sit?', ar: 'بتحب الهدوم تبقى إزاي؟' },
    options: [
      { k: 'oversized', en: 'Oversized', ar: 'أوفرسايز' },
      { k: 'relaxed', en: 'Relaxed', ar: 'ريلاكسد' },
      { k: 'regular', en: 'Regular', ar: 'ريغولار' },
      { k: 'boxy', en: 'Boxy', ar: 'بوكسي' },
    ],
  },
  {
    key: 'colour',
    q: { en: 'Your colours, honestly.', ar: 'ألوانك بصراحة.' },
    options: [
      { k: 'black', en: 'Black and charcoal', ar: 'أسود وفحمي' },
      { k: 'neutral', en: 'Ivory and beige', ar: 'عاجي وبيج' },
      { k: 'earth', en: 'Brown and olive', ar: 'بني وزيتي' },
      { k: 'cool', en: 'Navy and grey', ar: 'كحلي ورمادي' },
    ],
  },
  {
    key: 'shopping',
    q: { en: 'What do you actually buy most?', ar: 'بتشتري إيه أكتر؟' },
    options: [
      { k: 'tops', en: 'Hoodies and sweatshirts', ar: 'هوديز وسويت شيرت' },
      { k: 'tees', en: 'T-shirts and shirts', ar: 'تي شيرت وقمصان' },
      { k: 'bottoms', en: 'Pants and jeans', ar: 'بناطيل وجينز' },
      { k: 'shoes', en: 'Sneakers and shoes', ar: 'سنيكرز وأحذية' },
    ],
  },
  {
    key: 'budget',
    q: { en: 'A comfortable total for one piece?', ar: 'سعر مريح للقطعة الواحدة؟' },
    options: [
      { k: 'a', max:BUDGET.a, en: `Up to ${number(BUDGET.a)} EGP`, ar: `لحد ${number(BUDGET.a)} جنيه` },
      { k: 'b', max:BUDGET.b, en: `Up to ${number(BUDGET.b)} EGP`, ar: `لحد ${number(BUDGET.b)} جنيه` },
      { k: 'c', max:BUDGET.c, en: `Up to ${number(BUDGET.c)} EGP`, ar: `لحد ${number(BUDGET.c)} جنيه` },
      { k: 'd', max:BUDGET.d, en: 'No limit', ar: 'مفيش حد' },
    ],
  },
];

export const MEMBERS = {
  tiers: [
    { k: 'member', en: 'HECTOR MEMBER', ar: 'عضو هيكتور', points: 0, perks: { en: '1 point per 100 EGP, early access to drops, birthday offer.', ar: 'نقطة لكل 100 جنيه، وصول مبكر للإصدارات، عرض عيد الميلاد.' } },
    { k: 'premium', en: 'HECTOR PREMIUM', ar: 'هيكتور بريميوم', points: 180, perks: { en: '1.25 points per 100 EGP, free delivery, priority WhatsApp replies.', ar: '1.25 نقطة لكل 100 جنيه، توصيل مجاني، أولوية في الرد على واتساب.' } },
    { k: 'elite', en: 'HECTOR ELITE', ar: 'هيكتور إيليت', points: 450, perks: { en: '1.5 points per 100 EGP, free delivery, first reservation on limited runs.', ar: '1.5 نقطة لكل 100 جنيه، توصيل مجاني، أولوية حجز الإصدارات المحدودة.' } },
  ],
  earnPer100: 1,
  redeemValue: 10,
  note: { en: 'Points are recorded only for orders the store has confirmed. The rate and the value of a point are set in the store console.', ar: 'النقاط بتتسجل بس للطلبات المؤكدة من المتجر. سعر النقطة وقيمتها بيتحددوا من لوحة التحكم.' },
};

export const REFERRAL = {
  name: { en: 'SHARE THE HECTOR EXPERIENCE', ar: 'شارك تجربة هيكتور' },
  rewardPoints: 0,
  friendDiscount: 10,
  rewardNote: { en: 'The friend gets 10% off their first order once the store confirms it. No points are awarded to you for the referral.', ar: 'صاحبك بياخد خصم 10% على أول طلب بعد ما المتجر يأكده. مفيش نقاط بتتضاف لك مقابل الإحالة.' },
  rules: [
    { en: 'The code belongs to you alone, and it counts once per new customer.', ar: 'الكود بيخصك انت لوحدك، وبيتحسب مرة واحدة لكل عميل جديد.' },
    { en: 'Your friend enters it at checkout and the store applies 10% to their first confirmed order.', ar: 'صاحبك بيكتبه وقت الطلب، والمتجر بيطبق عليه خصم 10% على أول طلب مؤكد.' },
    { en: 'Cancelled, returned or duplicate orders do not qualify for the discount.', ar: 'الطلبات الملغية أو المرتجعة أو المكررة مش بتستحق الخصم.' },
    { en: 'The store can refuse a code when the same phone or address refers itself.', ar: 'المتجر ممكن يرفض الكود لو نفس الرقم أو العنوان استخدم لإحالة نفسه.' },
  ],
};

export const COUPONS = [
  { code: 'HECTOR10', type: 'percent', value: 10, min: 0, note: { en: '10% off, demo code', ar: 'خصم 10%، كود تجريبي' } },
  { code: 'FIRST15', type: 'percent', value: 15, min: FIRST_ORDER_MIN, note: { en: `15% off orders from ${number(FIRST_ORDER_MIN)} EGP, demo code`, ar: `خصم 15% للطلبات من ${number(FIRST_ORDER_MIN)} جنيه، كود تجريبي` } },
  { code: 'SHIP0', type: 'shipping', value: 0, min: 0, note: { en: 'Free delivery, demo code', ar: 'توصيل مجاني، كود تجريبي' } },
];
