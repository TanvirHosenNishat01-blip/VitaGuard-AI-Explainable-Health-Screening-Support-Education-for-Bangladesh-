/**
 * Shared bilingual medical specialty catalog for doctor registration,
 * doctor directory filtering, and patient appointment selection.
 */

export const DOCTOR_SPECIALTIES = [
  {
    value: 'Internal Medicine',
    en: 'Internal Medicine / Medicine',
    bn: 'মেডিসিন (ইন্টারনাল মেডিসিন)',
    keywords: ['medicine', 'internal', 'med'],
  },
  {
    value: 'Cardiology / Cardiovascular',
    en: 'Cardiology / Cardiovascular',
    bn: 'হৃদরোগ বিশেষজ্ঞ (কার্ডিওলজি)',
    keywords: ['cardio', 'heart', 'cardiovascular', 'vascular'],
  },
  {
    value: 'Diabetology & Endocrinology',
    en: 'Diabetology & Endocrinology',
    bn: 'ডায়াবেটিস ও হরমোন (এন্ডোক্রাইনোলজি)',
    keywords: ['diabet', 'endocrin', 'hormone', 'metabolic'],
  },
  {
    value: 'General Physician',
    en: 'General Physician / Family Medicine',
    bn: 'জেনারেল ফিজিশিয়ান / পারিবারিক চিকিৎসা',
    keywords: ['general', 'family', 'gp', 'primary'],
  },
  {
    value: 'Nephrology',
    en: 'Nephrology (Kidney)',
    bn: 'নেফ্রোলজি (কিডনি রোগ)',
    keywords: ['nephro', 'kidney', 'renal'],
  },
  {
    value: 'Neurology',
    en: 'Neurology (Brain & Nerve)',
    bn: 'নিউরোলজি (মস্তিষ্ক ও স্নায়ু)',
    keywords: ['neuro', 'stroke', 'nerve'],
  },
  {
    value: 'Pulmonology',
    en: 'Pulmonology (Chest & Respiratory)',
    bn: 'পালমোনোলজি (বক্ষব্যাধি ও শ্বাসকষ্ট)',
    keywords: ['pulmo', 'chest', 'respiratory', 'asthma'],
  },
  {
    value: 'Gynecology & Obstetrics',
    en: 'Gynecology & Obstetrics',
    bn: 'গাইনি ও প্রসূতিবিদ্যা',
    keywords: ['gyne', 'gynae', 'obstetric', 'obgyn', 'maternal'],
  },
  {
    value: 'Pediatrics',
    en: 'Pediatrics (Child Health)',
    bn: 'শিশু রোগ বিশেষজ্ঞ (পেডিয়াট্রিক্স)',
    keywords: ['pediat', 'paediat', 'child'],
  },
  {
    value: 'Orthopedics',
    en: 'Orthopedics (Bone & Joint)',
    bn: 'অর্থোপেডিক্স (হাড় ও জয়েন্ট)',
    keywords: ['ortho', 'bone', 'joint'],
  },
  {
    value: 'Dermatology',
    en: 'Dermatology (Skin)',
    bn: 'চর্মরোগ বিশেষজ্ঞ (ডার্মাটোলজি)',
    keywords: ['derma', 'skin'],
  },
  {
    value: 'General Surgery',
    en: 'General Surgery',
    bn: 'জেনারেল সার্জারি',
    keywords: ['surg'],
  },
];

export function matchSpecialtyCategory(rawSpecialty) {
  const text = String(rawSpecialty || '').trim().toLowerCase();
  if (!text) return null;
  for (const item of DOCTOR_SPECIALTIES) {
    if (
      item.value.toLowerCase() === text ||
      item.en.toLowerCase() === text ||
      item.keywords.some((kw) => text.includes(kw))
    ) {
      return item;
    }
  }
  return null;
}

export function formatSpecialtyLabel(rawSpecialty, isBn = false) {
  const clean = String(rawSpecialty || '').trim();
  if (!clean) return isBn ? 'বিশেষজ্ঞতা উল্লেখ নেই' : 'Specialty not listed';
  const matched = matchSpecialtyCategory(clean);
  if (matched) return isBn ? matched.bn : matched.en;
  return clean;
}

export function doctorMatchesSpecialtyFilter(docSpecialty, filterValue) {
  if (!filterValue || filterValue === 'ALL') return true;
  const clean = String(docSpecialty || '').trim().toLowerCase();
  if (!clean) return false;
  if (clean === filterValue.toLowerCase()) return true;
  const target = DOCTOR_SPECIALTIES.find((s) => s.value === filterValue);
  if (target) {
    return target.keywords.some((kw) => clean.includes(kw));
  }
  return clean.includes(filterValue.toLowerCase());
}
