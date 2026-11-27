import React from 'react';

export default function DiaBDAgeEvidence({ isBn }) {
  return (
    <aside className="space-y-1 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs sm:text-sm leading-relaxed text-amber-950 shadow-clinical-xs">
      <h2 className="font-extrabold text-amber-900">{isBn ? 'কম বয়সীদের ক্ষেত্রে গবেষণার সীমা' : 'Research finding for younger adults'}</h2>
      <p className="text-amber-950">{isBn
        ? 'একটি আলাদা অফলাইন DiaBD মডেল অভ্যন্তরীণ পরীক্ষায় ৪০ বছর বা কম বয়সী ৫৩টি পজিটিভ রেকর্ডের মাত্র ১৩টি শনাক্ত করেছে। পাঁচটি ভাগেই বেশি বয়সীদের তুলনায় শনাক্তকরণ হার কম ছিল। এখানে চালু মডেলের এই বয়সভিত্তিক হার স্বাধীনভাবে যাচাই করা হয়নি।'
        : 'In internal validation, a separate offline DiaBD model detected only 13 of 53 positive records aged 40 or younger. Detection was lower than in older adults in all five folds. The active model’s performance in this age group still requires independent validation.'}</p>
    </aside>
  );
}
