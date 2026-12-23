/**
 * The treatments most dental clinics start with (ADR-023), so nobody types 40
 * names. Every price is ₹0 on purpose: we don't know a clinic's prices and a
 * made-up one would end up on a bill. The owner fills them in.
 *
 * UNVERIFIED until a CA confirms. Which items are goods or cosmetic follows
 * CATEGORY_DEFAULTS in tax.ts. The rates for goods do not: those defaults still
 * say 12% and 18%, but the 12% slab ended on 22 Sep 2025 (56th GST Council) and
 * dental prosthetics and toothbrushes are listed at 5%. Changing the defaults is
 * KS's and the CA's call; a new list shouldn't start wrong.
 */
import { CATEGORY_DEFAULTS, type TaxCategory } from './tax';

export interface StarterItem {
  code: string;
  name: string;
  category: string;
  taxCategory: TaxCategory;
  minutes: number | null;
  hsn?: string;
  gstRateBp?: number;
}
const t = (code: string, name: string, category: string, minutes: number | null, taxCategory: TaxCategory = 'exempt_healthcare', tax: { hsn?: string; gstRateBp?: number } = taxCategory === 'goods_prosthetic' ? { gstRateBp: 500 } : {}): StarterItem => ({ code, name, category, taxCategory, minutes, ...tax });

export const STARTER_TREATMENTS: readonly StarterItem[] = [
  t('CONS', 'Consultation', 'Diagnostics', 15),
  t('FUP', 'Follow-up visit', 'Diagnostics', 10),
  t('IOPA', 'X-ray, single tooth (IOPA)', 'Diagnostics', 10),
  t('OPG', 'X-ray, full mouth (OPG)', 'Diagnostics', 15),
  t('SCAL', 'Scaling and polishing', 'Gums and cleaning', 30),
  t('DEEP', 'Deep cleaning, per quadrant', 'Gums and cleaning', 45),
  t('GING', 'Gum surgery, per quadrant', 'Gums and cleaning', 60),
  t('FLUO', 'Fluoride application', 'Children', 15),
  t('SEAL', 'Pit and fissure sealant', 'Children', 20),
  t('PULP', 'Pulpectomy, milk tooth', 'Children', 45),
  t('SSC', 'Stainless steel crown, milk tooth', 'Children', 30),
  t('SPAC', 'Space maintainer', 'Children', 30),
  t('GIC', 'Filling, glass ionomer', 'Fillings', 30),
  t('COMP', 'Filling, tooth-coloured', 'Fillings', 45),
  t('TEMP', 'Temporary filling', 'Fillings', 15),
  t('RCTF', 'Root canal, front tooth', 'Root canal', 60),
  t('RCTM', 'Root canal, molar', 'Root canal', 60),
  t('RERC', 'Repeat root canal', 'Root canal', 75),
  t('POST', 'Post and core', 'Root canal', 45),
  t('EXTS', 'Extraction, simple', 'Extractions', 30),
  t('EXTD', 'Extraction, difficult', 'Extractions', 45),
  t('WISD', 'Wisdom tooth removal, surgical', 'Extractions', 60),
  t('CMET', 'Crown, metal', 'Crowns and bridges', 45, 'goods_prosthetic'),
  t('CPFM', 'Crown, ceramic on metal', 'Crowns and bridges', 45, 'goods_prosthetic'),
  t('CZIR', 'Crown, zirconia', 'Crowns and bridges', 45, 'goods_prosthetic'),
  t('VENR', 'Veneer', 'Crowns and bridges', 45, 'cosmetic_service'),
  t('RECE', 'Crown re-cementing', 'Crowns and bridges', 20),
  t('RPD', 'Partial denture, removable', 'Dentures', 45, 'goods_prosthetic'),
  t('CD', 'Complete denture, upper and lower', 'Dentures', 60, 'goods_prosthetic'),
  t('DREP', 'Denture repair', 'Dentures', 20, 'goods_prosthetic'),
  t('IMPL', 'Implant placement', 'Implants', 60),
  t('IMPF', 'Implant fixture', 'Implants', null, 'goods_prosthetic'),
  t('IMPC', 'Crown on implant', 'Implants', 45, 'goods_prosthetic'),
  t('BONE', 'Bone graft', 'Implants', 60),
  t('BRAM', 'Braces, metal', 'Braces', 60),
  t('BRAC', 'Braces, ceramic', 'Braces', 60),
  t('BRAJ', 'Braces, monthly visit', 'Braces', 20),
  t('RETN', 'Retainer', 'Braces', 30, 'goods_prosthetic'),
  t('WHIT', 'Teeth whitening', 'Cosmetic', 60, 'cosmetic_service'),
  t('NGRD', 'Night guard', 'Other', 30, 'goods_prosthetic'),
  t('TBRU', 'Toothbrush', 'Sold at reception', null, 'goods_retail', { hsn: '9603', gstRateBp: 500 }),
  t('MWSH', 'Mouthwash', 'Sold at reception', null, 'goods_retail'),
];

/** Rows ready for catalogue_items, without org or price. */
export function starterRow(i: StarterItem) {
  const d = CATEGORY_DEFAULTS[i.taxCategory];
  return { code: i.code, name: i.name, category: i.category, taxCategory: i.taxCategory, hsnSacCode: i.hsn ?? d.hsnSacCode, gstRateBp: i.gstRateBp ?? d.gstRateBp, isGoods: d.isGoods, defaultMinutes: i.minutes };
}

/** First three letters of the city, padded if it is short: "Pune" → PUN. Always a valid branch code. */
export function suggestBranchCode(city: string): string {
  const letters = city.normalize('NFKD').toUpperCase().replace(/[^A-Z]/g, '');
  return (letters + 'XXX').slice(0, 3);
}

/** The state for cities we meet often; anything else is picked by hand. */
export const CITY_STATE: Record<string, string> = {
  pune: 'Maharashtra', mumbai: 'Maharashtra', nagpur: 'Maharashtra', nashik: 'Maharashtra', thane: 'Maharashtra', 'navi mumbai': 'Maharashtra', kolhapur: 'Maharashtra', aurangabad: 'Maharashtra', 'chhatrapati sambhajinagar': 'Maharashtra', solapur: 'Maharashtra',
  kanpur: 'Uttar Pradesh', lucknow: 'Uttar Pradesh', noida: 'Uttar Pradesh', ghaziabad: 'Uttar Pradesh', agra: 'Uttar Pradesh', varanasi: 'Uttar Pradesh', prayagraj: 'Uttar Pradesh', meerut: 'Uttar Pradesh',
  delhi: 'Delhi', 'new delhi': 'Delhi', gurgaon: 'Haryana', gurugram: 'Haryana', faridabad: 'Haryana', panchkula: 'Haryana', chandigarh: 'Chandigarh', mohali: 'Punjab', zirakpur: 'Punjab', ludhiana: 'Punjab', amritsar: 'Punjab', jalandhar: 'Punjab',
  bengaluru: 'Karnataka', bangalore: 'Karnataka', mysuru: 'Karnataka', mangaluru: 'Karnataka', hubballi: 'Karnataka',
  hyderabad: 'Telangana', warangal: 'Telangana', chennai: 'Tamil Nadu', coimbatore: 'Tamil Nadu', madurai: 'Tamil Nadu', salem: 'Tamil Nadu',
  kochi: 'Kerala', thiruvananthapuram: 'Kerala', kozhikode: 'Kerala', visakhapatnam: 'Andhra Pradesh', vijayawada: 'Andhra Pradesh', guntur: 'Andhra Pradesh',
  ahmedabad: 'Gujarat', surat: 'Gujarat', vadodara: 'Gujarat', rajkot: 'Gujarat', jaipur: 'Rajasthan', jodhpur: 'Rajasthan', udaipur: 'Rajasthan', kota: 'Rajasthan',
  kolkata: 'West Bengal', siliguri: 'West Bengal', bhopal: 'Madhya Pradesh', indore: 'Madhya Pradesh', gwalior: 'Madhya Pradesh', jabalpur: 'Madhya Pradesh',
  patna: 'Bihar', ranchi: 'Jharkhand', jamshedpur: 'Jharkhand', bhubaneswar: 'Odisha', cuttack: 'Odisha', raipur: 'Chhattisgarh', guwahati: 'Assam', dehradun: 'Uttarakhand', shimla: 'Himachal Pradesh', panaji: 'Goa', jammu: 'Jammu and Kashmir', srinagar: 'Jammu and Kashmir',
};
export function stateForCity(city: string): string | null {
  return CITY_STATE[city.trim().toLowerCase()] ?? null;
}
