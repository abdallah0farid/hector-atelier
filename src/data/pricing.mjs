// Sample EGP pricing. One catalogue price feeds every storefront surface.
const SCALE = { hoodies:.66, sweatshirts:.68, jackets:.56, shirts:.65, pants:.70, sneakers:.65, accessories:.63 };
const OVERRIDES = { 'form-black-t-shirt':449, 'tempo-grey-t-shirt':399, 'cotton-long-sleeve-shirt':649, 'studio-slide-slides':749, 'harbor-drawstring-shorts':899, 'trail-boot-casual-boots':1899 };
export const priceFor = (p) => OVERRIDES[p.slug] ?? (Math.round((p.price * (SCALE[p.cat] || .67) + 1) / 50) * 50 - 1);
export const FREE_SHIP_AT = 2400;
export const GIFT_VALUES = [300,600,1200,2500];
export const FIRST_ORDER_MIN = 1400;
export const BUDGET = {a:550,b:1000,c:1650,d:99999};
export const number = (n) => Number(n).toLocaleString('en-US');
