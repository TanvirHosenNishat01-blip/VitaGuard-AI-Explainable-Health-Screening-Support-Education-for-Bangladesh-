// Health device guide for people living with diabetes or heart / blood-pressure conditions.
// Educational content only. Prices are approximate Bangladesh market ranges and change often.
// Every YouTube ID below was checked with YouTube oEmbed (public & embeddable) on 2026-11-25.

export const DEVICE_CATEGORIES = [
  { id: 'all', en: 'All devices', bn: 'সব ডিভাইস' },
  { id: 'diabetes', en: 'Diabetes', bn: 'ডায়াবেটিস' },
  { id: 'heart', en: 'Heart & BP', bn: 'হার্ট ও রক্তচাপ' },
  { id: 'both', en: 'Both / Lifestyle', bn: 'উভয় / জীবনযাপন' },
  { id: 'clinic', en: 'Clinic-based', bn: 'ক্লিনিকভিত্তিক' },
];

export const AVAILABILITY = {
  wide: { en: 'Widely available in Bangladesh', bn: 'বাংলাদেশে সহজলভ্য', tone: 'emerald' },
  cities: { en: 'Mostly in major cities', bn: 'মূলত বড় শহরে পাওয়া যায়', tone: 'amber' },
  limited: { en: 'Limited / imported', bn: 'সীমিত / আমদানিনির্ভর', tone: 'rose' },
};

export const SETTING = {
  home: { en: 'Home use', bn: 'বাড়িতে ব্যবহার' },
  clinic: { en: 'Clinic / lab', bn: 'ক্লিনিক / ল্যাব' },
  guided: { en: 'Home, doctor-guided', bn: 'বাড়িতে, ডাক্তারের পরামর্শে' },
};

export const HEALTH_DEVICES = [
  {
    id: 'glucometer',
    category: 'diabetes',
    setting: 'home',
    costTier: 1,
    availability: 'wide',
    image: 'glucometer',
    extraImages: [],
    name: { en: 'Blood Glucose Meter (Glucometer)', bn: 'ব্লাড গ্লুকোজ মিটার (গ্লুকোমিটার)' },
    tagline: {
      en: 'The most important home tool for diabetes: checks your blood sugar from one drop of blood in seconds.',
      bn: 'ডায়াবেটিসের সবচেয়ে জরুরি হোম ডিভাইস: এক ফোঁটা রক্ত থেকে কয়েক সেকেন্ডে রক্তের সুগার মাপে।',
    },
    whoNeeds: {
      en: 'Everyone with diabetes, especially people on insulin or sulfonylurea tablets, pregnant women with diabetes, and anyone with symptoms of low sugar.',
      bn: 'ডায়াবেটিস আছে এমন সবার, বিশেষ করে যারা ইনসুলিন বা সালফোনাইলইউরিয়া জাতীয় ট্যাবলেট নেন, গর্ভকালীন ডায়াবেটিস আছে এবং যাদের সুগার কমে যাওয়ার লক্ষণ দেখা দেয়।',
    },
    why: [
      { en: 'Shows how food, walking, stress and medicine change your sugar the same day.', bn: 'খাবার, হাঁটা, দুশ্চিন্তা ও ওষুধ আপনার সুগারে কী প্রভাব ফেলছে তা সেদিনই বোঝা যায়।' },
      { en: 'Catches dangerous low sugar (hypoglycaemia) before you faint.', bn: 'অজ্ঞান হওয়ার আগেই বিপজ্জনক সুগার-কমে-যাওয়া (হাইপোগ্লাইসেমিয়া) ধরা পড়ে।' },
      { en: 'A written log helps your doctor adjust treatment safely at the next visit.', bn: 'লিখে রাখা রিডিং দেখে ডাক্তার পরের ভিজিটে নিরাপদে চিকিৎসা ঠিক করতে পারেন।' },
      { en: 'Saves repeated trips and fees for a lab sugar test.', bn: 'বারবার ল্যাবে গিয়ে সুগার টেস্টের খরচ ও সময় বাঁচে।' },
    ],
    howItWorks: {
      en: 'Each test strip carries an enzyme (glucose oxidase or glucose dehydrogenase). When blood touches the strip, glucose reacts with the enzyme and produces a tiny electric current. The meter measures that current — more glucose means a stronger current — and converts it into a number in mmol/L or mg/dL.',
      bn: 'প্রতিটি টেস্ট স্ট্রিপে একটি এনজাইম (গ্লুকোজ অক্সিডেজ বা গ্লুকোজ ডিহাইড্রোজিনেজ) থাকে। রক্ত স্ট্রিপে লাগলে গ্লুকোজ এনজাইমের সাথে বিক্রিয়া করে খুব সামান্য বিদ্যুৎ প্রবাহ তৈরি করে। মিটার সেই প্রবাহ মাপে — গ্লুকোজ বেশি হলে প্রবাহও বেশি — এবং তা mmol/L বা mg/dL সংখ্যায় দেখায়।',
    },
    steps: [
      { en: 'Wash hands with soap and warm water and dry fully (sugar on fingers gives false high readings).', bn: 'সাবান ও কুসুম গরম পানিতে হাত ধুয়ে পুরোপুরি শুকিয়ে নিন (আঙুলে মিষ্টি লেগে থাকলে রিডিং ভুলভাবে বেশি আসে)।' },
      { en: 'Insert a new strip; check the strip code/expiry if your meter needs it.', bn: 'নতুন স্ট্রিপ মিটারে ঢোকান; প্রয়োজনে স্ট্রিপের কোড ও মেয়াদ মিলিয়ে নিন।' },
      { en: 'Prick the side of a fingertip (not the pad) with the lancing device.', bn: 'ল্যান্সিং ডিভাইস দিয়ে আঙুলের ডগার পাশে (মাঝখানে নয়) সুঁই ফোটান।' },
      { en: 'Touch the drop to the strip edge and wait 5 seconds for the result.', bn: 'রক্তের ফোঁটা স্ট্রিপের কিনারায় ছোঁয়ান এবং ৫ সেকেন্ড ফলাফলের জন্য অপেক্ষা করুন।' },
      { en: 'Write the value, date, time and "before/after meal" in a logbook or app.', bn: 'রিডিং, তারিখ, সময় এবং "খাবারের আগে/পরে" লগবুক বা অ্যাপে লিখে রাখুন।' },
    ],
    readings: [
      { label: { en: 'Before meals (common target)', bn: 'খাবারের আগে (সাধারণ লক্ষ্য)' }, value: { en: '4.4 – 7.2 mmol/L (80 – 130 mg/dL)', bn: '৪.৪ – ৭.২ mmol/L (৮০ – ১৩০ mg/dL)' } },
      { label: { en: '1–2 hours after a meal', bn: 'খাবারের ১–২ ঘণ্টা পর' }, value: { en: 'Below 10 mmol/L (180 mg/dL)', bn: '১০ mmol/L (১৮০ mg/dL)-এর নিচে' } },
      { label: { en: 'Low sugar — act now', bn: 'সুগার কম — এখনই ব্যবস্থা নিন' }, value: { en: 'Below 3.9 mmol/L (70 mg/dL)', bn: '৩.৯ mmol/L (৭০ mg/dL)-এর নিচে' } },
    ],
    bangladesh: {
      price: { en: 'Meter ≈ ৳1,000 – 3,500. Strips ≈ ৳15 – 35 each (the real long-term cost).', bn: 'মিটার ≈ ৳১,০০০ – ৩,৫০০। স্ট্রিপ প্রতিটি ≈ ৳১৫ – ৩৫ (দীর্ঘমেয়াদে আসল খরচ এটিই)।' },
      where: { en: 'Registered pharmacies in every district, hospital pharmacies, BADAS/BIRDEM-affiliated diabetes centres and authorised distributors.', bn: 'প্রতিটি জেলার নিবন্ধিত ফার্মেসি, হাসপাতালের ফার্মেসি, BADAS/বারডেম-সংশ্লিষ্ট ডায়াবেটিস সেন্টার ও অনুমোদিত পরিবেশক।' },
      tips: [
        { en: 'Most meters sold in Bangladesh show mmol/L. Use the converter on this page if your report or doctor uses mg/dL.', bn: 'বাংলাদেশে বিক্রি হওয়া বেশিরভাগ মিটার mmol/L-এ দেখায়। রিপোর্ট বা ডাক্তার mg/dL বললে এই পাতার কনভার্টার ব্যবহার করুন।' },
        { en: 'Before buying, confirm that strips for that model are easily available in your town — a cheap meter with rare strips becomes useless.', bn: 'কেনার আগে নিশ্চিত হোন ওই মডেলের স্ট্রিপ আপনার এলাকায় সহজে পাওয়া যায় — সস্তা মিটারের স্ট্রিপ না পেলে মিটারটি অকেজো।' },
        { en: 'Monsoon humidity damages strips: close the vial immediately and store away from the kitchen and bathroom.', bn: 'বর্ষার আর্দ্রতা স্ট্রিপ নষ্ট করে: ব্যবহারের পর সাথে সাথে কৌটা বন্ধ করুন এবং রান্নাঘর ও বাথরুম থেকে দূরে রাখুন।' },
        { en: 'Community clinics and Upazila Health Complex NCD corners can check your sugar if you cannot buy a meter yet.', bn: 'মিটার কেনা সম্ভব না হলে কমিউনিটি ক্লিনিক ও উপজেলা স্বাস্থ্য কমপ্লেক্সের NCD কর্নারে সুগার মাপাতে পারেন।' },
      ],
    },
    mistakes: [
      { en: 'Squeezing the finger hard — tissue fluid dilutes the blood and lowers the reading.', bn: 'আঙুল জোরে চাপ দেওয়া — টিস্যুর তরল মিশে রিডিং কম আসে।' },
      { en: 'Using expired or air-exposed strips.', bn: 'মেয়াদোত্তীর্ণ বা খোলা বাতাসে রাখা স্ট্রিপ ব্যবহার করা।' },
      { en: 'Re-using the same lancet many times — it becomes blunt and painful and raises infection risk.', bn: 'একই ল্যান্সেট বারবার ব্যবহার — ভোঁতা হয়ে ব্যথা বাড়ে ও সংক্রমণের ঝুঁকি তৈরি হয়।' },
    ],
    limits: [
      { en: 'Home meters can differ from a lab by about ±15%. Compare with a lab test once or twice a year.', bn: 'বাসার মিটার ল্যাবের তুলনায় প্রায় ±১৫% কম-বেশি হতে পারে। বছরে ১–২ বার ল্যাব টেস্টের সাথে মিলিয়ে নিন।' },
      { en: 'A single reading does not diagnose diabetes. Diagnosis needs lab fasting glucose, OGTT or HbA1c.', bn: 'একটি রিডিং দিয়ে ডায়াবেটিস নির্ণয় হয় না। নির্ণয়ের জন্য ল্যাবে ফাস্টিং গ্লুকোজ, OGTT বা HbA1c লাগে।' },
    ],
    videos: [
      { id: '4lYM_UNOsZc', lang: 'bn', title: 'গ্লুকোমিটার দিয়ে কিভাবে ডায়াবেটিস মাপবেন? ৫টি ধাপে', channel: 'Nobo Health · Dr. M K Azad' },
      { id: 'fb6IkFKr6xg', lang: 'bn', title: 'Contour Plus গ্লুকোমিটারে রক্তের গ্লুকোজ পরীক্ষা পদ্ধতি', channel: 'Square Pharmaceuticals PLC.' },
      { id: 'rMMpeLLgdgY', lang: 'en', title: 'How to test your blood glucose (sugar) levels', channel: 'Diabetes.co.uk' },
    ],
    related: ['cgm', 'hba1c-analyzer', 'insulin-pen'],
  },
  {
    id: 'cgm',
    category: 'diabetes',
    setting: 'guided',
    costTier: 3,
    availability: 'limited',
    image: 'cgm',
    extraImages: [],
    name: { en: 'Continuous Glucose Monitor (CGM)', bn: 'কন্টিনিউয়াস গ্লুকোজ মনিটর (CGM)' },
    tagline: {
      en: 'A coin-sized sensor on the arm that tracks sugar day and night — no repeated finger pricks.',
      bn: 'বাহুতে লাগানো কয়েনের মতো ছোট সেন্সর, যা দিনরাত সুগার পর্যবেক্ষণ করে — বারবার আঙুলে সুঁই ফোটানোর দরকার নেই।',
    },
    whoNeeds: {
      en: 'People with type 1 diabetes, people on multiple daily insulin injections, those with frequent or unnoticed lows, and children with diabetes.',
      bn: 'টাইপ-১ ডায়াবেটিস রোগী, দিনে একাধিকবার ইনসুলিন নেন এমন ব্যক্তি, যাদের ঘন ঘন বা অজান্তে সুগার কমে যায় এবং ডায়াবেটিস আক্রান্ত শিশু।',
    },
    why: [
      { en: 'Shows the full 24-hour curve, including night-time lows that finger tests miss.', bn: 'রাতে ঘুমের মধ্যে সুগার কমে যাওয়াসহ পুরো ২৪ ঘণ্টার চিত্র দেখায়, যা আঙুলের টেস্টে ধরা পড়ে না।' },
      { en: 'Trend arrows warn whether sugar is rising or falling fast.', bn: 'ট্রেন্ড অ্যারো জানায় সুগার দ্রুত বাড়ছে না কমছে।' },
      { en: '"Time in Range" gives doctors a clearer picture than a few spot readings.', bn: '"টাইম ইন রেঞ্জ" ডাক্তারকে কয়েকটি বিচ্ছিন্ন রিডিংয়ের চেয়ে অনেক পরিষ্কার চিত্র দেয়।' },
    ],
    howItWorks: {
      en: 'An applicator places a hair-thin flexible filament just under the skin. It measures glucose in the fluid between cells (interstitial fluid) every few minutes and sends the data to a phone or reader. Because this fluid lags behind blood, CGM values trail a finger-prick by about 5–15 minutes.',
      bn: 'একটি অ্যাপ্লিকেটর দিয়ে চুলের মতো সরু নমনীয় একটি তন্তু ত্বকের ঠিক নিচে বসানো হয়। এটি কয়েক মিনিট পরপর কোষের মাঝের তরলে (ইন্টারস্টিশিয়াল ফ্লুইড) গ্লুকোজ মেপে ফোন বা রিডারে পাঠায়। এই তরল রক্তের চেয়ে একটু পিছিয়ে থাকে, তাই CGM-এর মান আঙুলের টেস্টের চেয়ে প্রায় ৫–১৫ মিনিট পিছিয়ে থাকে।',
    },
    steps: [
      { en: 'Clean the back of the upper arm with an alcohol swab and let it dry.', bn: 'বাহুর পেছনের অংশ অ্যালকোহল সোয়াব দিয়ে পরিষ্কার করে শুকিয়ে নিন।' },
      { en: 'Press the applicator firmly to insert the sensor (almost painless).', bn: 'অ্যাপ্লিকেটর দৃঢ়ভাবে চেপে সেন্সর বসান (প্রায় ব্যথাহীন)।' },
      { en: 'Start the sensor in the app; wait for the warm-up period.', bn: 'অ্যাপে সেন্সর চালু করুন; ওয়ার্ম-আপ সময় শেষ হওয়া পর্যন্ত অপেক্ষা করুন।' },
      { en: 'Scan or view readings; confirm with a finger-prick if symptoms do not match the number.', bn: 'রিডিং স্ক্যান করুন বা দেখুন; লক্ষণের সাথে সংখ্যা না মিললে আঙুলের টেস্টে নিশ্চিত হোন।' },
      { en: 'Replace the sensor at the end of its life (usually 10–15 days, depending on model).', bn: 'মেয়াদ শেষে সেন্সর বদলান (মডেলভেদে সাধারণত ১০–১৫ দিন)।' },
    ],
    readings: [
      { label: { en: 'Target range', bn: 'লক্ষ্য সীমা' }, value: { en: '3.9 – 10 mmol/L (70 – 180 mg/dL)', bn: '৩.৯ – ১০ mmol/L (৭০ – ১৮০ mg/dL)' } },
      { label: { en: 'Common goal for "Time in Range"', bn: '"টাইম ইন রেঞ্জ"-এর সাধারণ লক্ষ্য' }, value: { en: 'More than 70% of the day', bn: 'দিনের ৭০%-এর বেশি সময়' } },
    ],
    bangladesh: {
      price: { en: 'Sensor ≈ ৳5,500 – 9,000 for 10–15 days (imported; prices vary widely).', bn: 'সেন্সর ১০–১৫ দিনের জন্য ≈ ৳৫,৫০০ – ৯,০০০ (আমদানিকৃত; দাম অনেক ওঠানামা করে)।' },
      where: { en: 'Selected large pharmacies and authorised importers, mainly in Dhaka and Chattogram. Ask your endocrinologist for a reliable source.', bn: 'মূলত ঢাকা ও চট্টগ্রামের নির্বাচিত বড় ফার্মেসি ও অনুমোদিত আমদানিকারক। নির্ভরযোগ্য উৎসের জন্য এন্ডোক্রাইনোলজিস্টকে জিজ্ঞেস করুন।' },
      tips: [
        { en: 'Even one or two sensors a year can reveal hidden night-time lows and guide treatment changes.', bn: 'বছরে মাত্র ১–২টি সেন্সরও রাতের লুকানো হাইপো ধরিয়ে দিয়ে চিকিৎসা পরিবর্তনে সাহায্য করতে পারে।' },
        { en: 'Check that the sensor works with your phone model and region before buying from abroad or online.', bn: 'বিদেশ বা অনলাইন থেকে কেনার আগে আপনার ফোন মডেল ও অঞ্চলে সেন্সরটি কাজ করবে কিনা নিশ্চিত হোন।' },
        { en: 'Heat and sweat can loosen the patch in summer — an over-patch helps keep it in place.', bn: 'গরমে ঘামে প্যাচ আলগা হয়ে যেতে পারে — ওপরে বাড়তি প্যাচ লাগালে ভালো থাকে।' },
      ],
    },
    mistakes: [
      { en: 'Treating a low reading without checking symptoms or a finger-prick when values change very fast.', bn: 'সুগার খুব দ্রুত বদলালে লক্ষণ বা আঙুলের টেস্ট না দেখে শুধু CGM রিডিং দেখে চিকিৎসা করা।' },
      { en: 'Sleeping on the sensor arm — pressure can cause false lows ("compression lows").', bn: 'সেন্সর লাগানো বাহুর ওপর ঘুমানো — চাপের কারণে ভুল কম রিডিং আসতে পারে।' },
    ],
    limits: [
      { en: 'Costly for long-term use in Bangladesh; not essential for most people with type 2 diabetes on tablets.', bn: 'বাংলাদেশে দীর্ঘমেয়াদে ব্যয়বহুল; ট্যাবলেট খাওয়া বেশিরভাগ টাইপ-২ রোগীর জন্য অপরিহার্য নয়।' },
      { en: 'Keep a glucometer as back-up for sensor failure or confirmation.', bn: 'সেন্সর বিকল হলে বা নিশ্চিত হতে ব্যাকআপ হিসেবে গ্লুকোমিটার রাখুন।' },
    ],
    videos: [
      { id: 'TAZfqKmQxw8', lang: 'en', title: 'How Continuous Glucose Monitors work — explained in 3 mins', channel: 'StarFish Medical' },
      { id: 'QZEplSK75zQ', lang: 'en', title: 'How to Apply the FreeStyle Libre 2 Sensor', channel: 'FreeStyle US' },
    ],
    related: ['glucometer', 'insulin-pen', 'smartwatch'],
  },
  {
    id: 'insulin-pen',
    category: 'diabetes',
    setting: 'guided',
    costTier: 2,
    availability: 'wide',
    image: 'insulin-pen',
    extraImages: ['insulin-pen-labeled'],
    name: { en: 'Insulin Pen & Pen Needles', bn: 'ইনসুলিন পেন ও পেন নিডল' },
    tagline: {
      en: 'A pen-shaped injector that makes insulin doses easier, more accurate and less painful than vial and syringe.',
      bn: 'কলমের মতো দেখতে ইনজেক্টর, যা ভায়াল-সিরিঞ্জের চেয়ে ইনসুলিন নেওয়া সহজ, নির্ভুল ও কম ব্যথাদায়ক করে।',
    },
    whoNeeds: {
      en: 'Anyone whose doctor has prescribed insulin — type 1, type 2 needing insulin, and gestational diabetes.',
      bn: 'যাদের ডাক্তার ইনসুলিন দিয়েছেন — টাইপ-১, ইনসুলিন-নির্ভর টাইপ-২ এবং গর্ভকালীন ডায়াবেটিস।',
    },
    why: [
      { en: 'Dial-a-dose window reduces dosing errors, especially for older adults with weak eyesight.', bn: 'ডায়াল করে ডোজ বসানোর ব্যবস্থা ভুল কমায়, বিশেষ করে দুর্বল দৃষ্টির বয়স্কদের জন্য।' },
      { en: 'Very short, thin needles (4–6 mm) make injections almost painless.', bn: 'খুব ছোট ও সরু নিডল (৪–৬ মিমি) ইনজেকশন প্রায় ব্যথাহীন করে।' },
      { en: 'Portable and discreet for work, travel and Ramadan schedules.', bn: 'কর্মস্থল, ভ্রমণ ও রমজানের রুটিনে সহজে বহনযোগ্য ও গোপনীয়।' },
    ],
    howItWorks: {
      en: 'A cartridge of insulin sits inside the pen. Turning the dial sets how many units the plunger will push. When you press the button, the plunger moves forward by exactly that amount and pushes insulin through the fine needle into the fat layer under the skin, from where it is absorbed into the blood.',
      bn: 'পেনের ভেতরে ইনসুলিনের একটি কার্তুজ থাকে। ডায়াল ঘোরালে ঠিক হয় প্লাঞ্জার কত ইউনিট ঠেলবে। বোতাম চাপলে প্লাঞ্জার ঠিক ততটুকু এগিয়ে সরু নিডলের মাধ্যমে ইনসুলিন ত্বকের নিচের চর্বির স্তরে পৌঁছে দেয়, সেখান থেকে তা রক্তে শোষিত হয়।',
    },
    steps: [
      { en: 'Wash hands; check the insulin name, expiry and that it looks as expected (clear or evenly cloudy).', bn: 'হাত ধুয়ে ইনসুলিনের নাম, মেয়াদ ও রং ঠিক আছে কিনা (স্বচ্ছ বা সমানভাবে ঘোলা) দেখে নিন।' },
      { en: 'Gently roll cloudy insulin 10 times between palms; attach a new needle.', bn: 'ঘোলা ইনসুলিন হলে দুই হাতের তালুতে ১০ বার আলতো গড়িয়ে নিন; নতুন নিডল লাগান।' },
      { en: 'Do the safety "air shot" as taught in your pen leaflet until a drop appears.', bn: 'পেনের লিফলেটে দেখানো নিয়মে নিরাপত্তা "এয়ার শট" দিন যতক্ষণ না এক ফোঁটা ইনসুলিন বের হয়।' },
      { en: 'Dial your prescribed dose, inject straight into the belly, thigh or upper arm and hold for 10 seconds.', bn: 'ডাক্তারের দেওয়া ডোজ ডায়াল করুন, পেট, উরু বা বাহুতে সোজা ইনজেক্ট করে ১০ সেকেন্ড ধরে রাখুন।' },
      { en: 'Remove and safely discard the needle; rotate injection sites every time.', bn: 'নিডল খুলে নিরাপদে ফেলুন; প্রতিবার ইনজেকশনের জায়গা পরিবর্তন করুন।' },
    ],
    readings: [],
    bangladesh: {
      price: { en: 'Prefilled pens ≈ ৳600 – 1,500 each; reusable pens are often provided free or low-cost with a company\'s cartridges; pen needles ≈ ৳10 – 25 each.', bn: 'প্রিফিল্ড পেন প্রতিটি ≈ ৳৬০০ – ১,৫০০; কোম্পানির কার্তুজের সাথে রিইউজেবল পেন প্রায়ই বিনামূল্যে বা কম দামে দেওয়া হয়; পেন নিডল প্রতিটি ≈ ৳১০ – ২৫।' },
      where: { en: 'All major pharmacies; both local manufacturers and multinational brands supply insulin and pens in Bangladesh.', bn: 'সব বড় ফার্মেসিতে পাওয়া যায়; দেশীয় ও বহুজাতিক উভয় কোম্পানি বাংলাদেশে ইনসুলিন ও পেন সরবরাহ করে।' },
      tips: [
        { en: 'Pens and cartridges are brand-specific — a cartridge from one company usually does not fit another company\'s pen.', bn: 'পেন ও কার্তুজ ব্র্যান্ড-নির্দিষ্ট — এক কোম্পানির কার্তুজ সাধারণত অন্য কোম্পানির পেনে লাগে না।' },
        { en: 'For Ramadan fasting, plan insulin timing with your doctor before the month starts.', bn: 'রমজানে রোজা রাখতে চাইলে মাস শুরুর আগেই ডাক্তারের সাথে ইনসুলিনের সময় ঠিক করুন।' },
        { en: 'There is no household sharps collection in most areas: put used needles in a hard plastic bottle with a tight cap and hand it to a hospital or clinic waste bin.', bn: 'বেশিরভাগ এলাকায় সুঁই সংগ্রহের ব্যবস্থা নেই: ব্যবহৃত নিডল শক্ত প্লাস্টিকের বোতলে ভরে ঢাকনা আটকে হাসপাতাল বা ক্লিনিকের বর্জ্য বিনে দিন।' },
      ],
    },
    mistakes: [
      { en: 'Injecting into the same spot daily — it causes lumps (lipohypertrophy) and erratic sugar.', bn: 'প্রতিদিন একই জায়গায় ইনজেকশন — চামড়ার নিচে দলা তৈরি হয় এবং সুগার অনিয়মিত হয়।' },
      { en: 'Sharing pens, even with a new needle — this can spread blood-borne infections.', bn: 'নতুন নিডল দিলেও অন্যের সাথে পেন শেয়ার করা — রক্তবাহিত সংক্রমণ ছড়াতে পারে।' },
      { en: 'Leaving the pen in a hot car, rickshaw seat or window sill.', bn: 'গরম গাড়ি, রিকশার সিট বা জানালার পাশে পেন ফেলে রাখা।' },
    ],
    limits: [
      { en: 'This page never suggests insulin doses. Only your doctor sets the type, timing and dose.', bn: 'এই পাতা কখনো ইনসুলিনের ডোজ বলে না। ধরন, সময় ও ডোজ শুধু আপনার ডাক্তার ঠিক করবেন।' },
    ],
    videos: [
      { id: 'GRrS1v8idkI', lang: 'bn', title: 'মাত্র ৫টা ধাপে শিখে নিন ইনসুলিন পেনের ব্যবহার', channel: 'Nobo Health · Dr. M K Azad' },
      { id: 'AlluJMtdsUU', lang: 'bn', title: 'Pen Insulin Injection (Bengali)', channel: 'Tan Tock Seng Hospital' },
      { id: '_fCqEIn7ccA', lang: 'en', title: 'How to Use an Insulin Pen — Patient Education', channel: 'Mayo Clinic' },
    ],
    related: ['insulin-cooler', 'glucometer', 'cgm'],
  },
  {
    id: 'insulin-cooler',
    category: 'diabetes',
    setting: 'home',
    costTier: 1,
    availability: 'cities',
    image: 'insulin-cooler',
    extraImages: [],
    name: { en: 'Insulin Cooling Wallet / Case', bn: 'ইনসুলিন কুলিং ওয়ালেট / কেস' },
    tagline: {
      en: 'Keeps insulin cool during Bangladeshi summers, load-shedding and travel — often without ice or electricity.',
      bn: 'বাংলাদেশের গরম, লোডশেডিং ও ভ্রমণে ইনসুলিন ঠান্ডা রাখে — অনেক সময় বরফ বা বিদ্যুৎ ছাড়াই।',
    },
    whoNeeds: {
      en: 'Everyone using insulin who travels, works outdoors, lacks a reliable fridge, or lives in areas with frequent power cuts.',
      bn: 'ইনসুলিন ব্যবহারকারী যারা ভ্রমণ করেন, বাইরে কাজ করেন, যাদের নির্ভরযোগ্য ফ্রিজ নেই বা ঘন ঘন বিদ্যুৎ যায় এমন এলাকায় থাকেন।',
    },
    why: [
      { en: 'Insulin loses strength when it gets too hot — summer room temperatures in Bangladesh often cross 35 °C.', bn: 'বেশি গরমে ইনসুলিনের কার্যকারিতা কমে যায় — বাংলাদেশে গ্রীষ্মে ঘরের তাপমাত্রা প্রায়ই ৩৫ °সে. ছাড়িয়ে যায়।' },
      { en: 'Spoiled insulin silently causes high sugar even though you injected correctly.', bn: 'নষ্ট ইনসুলিন সঠিকভাবে নেওয়ার পরও নীরবে সুগার বাড়িয়ে দেয়।' },
      { en: 'Protects your insulin during long bus/train journeys, Hajj/Umrah and village visits.', bn: 'দীর্ঘ বাস/ট্রেন যাত্রা, হজ/উমরাহ ও গ্রামের বাড়ি যাওয়ার সময় ইনসুলিন সুরক্ষিত রাখে।' },
    ],
    howItWorks: {
      en: 'Evaporative wallets contain crystals that swell into a gel when soaked in water. As water slowly evaporates from the fabric it draws heat away (like sweat cooling skin), keeping the inside several degrees cooler for up to 1–2 days. Insulated cases with cold packs work like a mini cool-box.',
      bn: 'ইভাপোরেটিভ ওয়ালেটে এমন ক্রিস্টাল থাকে যা পানিতে ভেজালে জেলে পরিণত হয়। কাপড় থেকে পানি ধীরে ধীরে বাষ্প হওয়ার সময় তাপ টেনে নেয় (ঘাম যেভাবে শরীর ঠান্ডা করে), ফলে ভেতরটা ১–২ দিন পর্যন্ত কয়েক ডিগ্রি ঠান্ডা থাকে। কোল্ড প্যাকসহ ইনসুলেটেড কেস ছোট কুল-বক্সের মতো কাজ করে।',
    },
    steps: [
      { en: 'Soak the evaporative wallet in clean water for the time stated on the pack (usually 5–15 minutes).', bn: 'প্যাকেটে লেখা সময় (সাধারণত ৫–১৫ মিনিট) পরিষ্কার পানিতে ইভাপোরেটিভ ওয়ালেট ভিজিয়ে রাখুন।' },
      { en: 'Towel-dry the outside, then place the insulin pen or vial inside.', bn: 'বাইরের অংশ তোয়ালে দিয়ে মুছে ভেতরে ইনসুলিন পেন বা ভায়াল রাখুন।' },
      { en: 'Keep it in an airy place — not inside a sealed plastic bag — so evaporation continues.', bn: 'বাতাস চলাচল করে এমন জায়গায় রাখুন — বন্ধ প্লাস্টিক ব্যাগে নয় — যাতে বাষ্পীভবন চলতে থাকে।' },
      { en: 'Re-soak when the gel shrinks back into crystals.', bn: 'জেল আবার ক্রিস্টালে পরিণত হলে পুনরায় ভিজিয়ে নিন।' },
    ],
    readings: [
      { label: { en: 'Unopened insulin storage', bn: 'না খোলা ইনসুলিন সংরক্ষণ' }, value: { en: 'Fridge 2 – 8 °C, never frozen', bn: 'ফ্রিজে ২ – ৮ °সে., কখনো ফ্রিজারে নয়' } },
      { label: { en: 'Pen in use', bn: 'চলমান পেন' }, value: { en: 'Room temperature as per leaflet (commonly below 25 – 30 °C, for about 4 weeks)', bn: 'লিফলেট অনুযায়ী ঘরের তাপমাত্রায় (সাধারণত ২৫ – ৩০ °সে.-এর নিচে, প্রায় ৪ সপ্তাহ)' } },
    ],
    bangladesh: {
      price: { en: 'Evaporative wallets ≈ ৳800 – 3,000; insulated pouches with gel packs ≈ ৳400 – 1,500.', bn: 'ইভাপোরেটিভ ওয়ালেট ≈ ৳৮০০ – ৩,০০০; জেল প্যাকসহ ইনসুলেটেড পাউচ ≈ ৳৪০০ – ১,৫০০।' },
      where: { en: 'Large pharmacies, diabetes centres and online medical stores; often sold beside insulin pens.', bn: 'বড় ফার্মেসি, ডায়াবেটিস সেন্টার ও অনলাইন মেডিকেল স্টোর; প্রায়ই ইনসুলিন পেনের পাশেই পাওয়া যায়।' },
      tips: [
        { en: 'Low-cost village method: a covered clay pot (matir hari) standing in a tray of water, kept in shade, cools by evaporation — studies in hot countries show it can keep insulin well below room temperature.', bn: 'গ্রামের কম খরচের পদ্ধতি: ঢাকনাসহ মাটির হাঁড়ি পানির ট্রেতে বসিয়ে ছায়ায় রাখলে বাষ্পীভবনে ঠান্ডা থাকে — গরম দেশের গবেষণায় দেখা গেছে এতে ইনসুলিন ঘরের তাপমাত্রার চেয়ে অনেক ঠান্ডা থাকে।' },
        { en: 'During load-shedding, keep the fridge door closed; unopened insulin stays safe for many hours inside.', bn: 'লোডশেডিংয়ের সময় ফ্রিজের দরজা বন্ধ রাখুন; না খোলা ইনসুলিন ভেতরে অনেক ঘণ্টা নিরাপদ থাকে।' },
        { en: 'Never put insulin directly on ice or in the freezer — frozen insulin must be thrown away.', bn: 'ইনসুলিন কখনো সরাসরি বরফে বা ফ্রিজারে রাখবেন না — জমে যাওয়া ইনসুলিন ফেলে দিতে হয়।' },
      ],
    },
    mistakes: [
      { en: 'Keeping the in-use pen in the fridge door and injecting it cold — cold insulin stings more.', bn: 'চলমান পেন ফ্রিজের দরজায় রেখে ঠান্ডা অবস্থায় ইনজেক্ট করা — ঠান্ডা ইনসুলিনে জ্বালা বেশি হয়।' },
      { en: 'Putting insulin in checked-in airline luggage — hold temperatures can freeze it. Carry it in hand luggage.', bn: 'বিমানের চেক-ইন লাগেজে ইনসুলিন রাখা — কার্গোতে জমে যেতে পারে। হাতব্যাগে বহন করুন।' },
    ],
    limits: [
      { en: 'Cooling cases reduce heat damage but cannot repair insulin that has already overheated, frozen, clumped or changed colour.', bn: 'কুলিং কেস গরমের ক্ষতি কমায়, কিন্তু আগেই অতিরিক্ত গরম হওয়া, জমে যাওয়া, দলা পাকানো বা রং বদলানো ইনসুলিন ঠিক করতে পারে না।' },
    ],
    videos: [
      { id: 'xjt19lvEwQY', lang: 'en', title: 'FRIO Insulin Cooling Case Demonstration', channel: 'FRIO Insulin Cooling Case' },
      { id: 'XU9d1SDoMo4', lang: 'en', title: 'Insulin: Storage, Use & Travel Tips during Summer', channel: 'KIMS Arete Hospital' },
    ],
    related: ['insulin-pen', 'glucometer'],
  },
  {
    id: 'foot-monofilament',
    category: 'diabetes',
    setting: 'clinic',
    costTier: 1,
    availability: 'cities',
    image: 'foot-monofilament',
    extraImages: [],
    name: { en: '10-g Monofilament (Diabetic Foot Check)', bn: '১০-গ্রাম মনোফিলামেন্ট (ডায়াবেটিক পায়ের পরীক্ষা)' },
    tagline: {
      en: 'A simple nylon thread that finds nerve damage in the feet early — before a wound or amputation happens.',
      bn: 'একটি সাধারণ নাইলনের সুতা, যা ক্ষত বা অঙ্গহানির আগেই পায়ের স্নায়ুর ক্ষতি শনাক্ত করে।',
    },
    whoNeeds: {
      en: 'Every person with diabetes at least once a year; more often if you have numbness, past ulcers, or poor circulation.',
      bn: 'ডায়াবেটিস আছে এমন প্রত্যেকের বছরে অন্তত একবার; অসাড়ভাব, আগের ক্ষত বা রক্তসঞ্চালন কম থাকলে আরও ঘন ঘন।',
    },
    why: [
      { en: 'High sugar slowly damages foot nerves (neuropathy) so injuries are not felt.', bn: 'উচ্চ সুগার ধীরে ধীরে পায়ের স্নায়ু নষ্ট করে (নিউরোপ্যাথি), ফলে আঘাত টের পাওয়া যায় না।' },
      { en: 'Finding loss of feeling early allows protective footwear and daily foot care.', bn: 'অনুভূতি কমে যাওয়া আগে ধরা পড়লে সুরক্ষিত জুতা ও প্রতিদিন পায়ের যত্ন শুরু করা যায়।' },
      { en: 'Most diabetes-related amputations start with a small, unnoticed foot wound.', bn: 'ডায়াবেটিসজনিত বেশিরভাগ অঙ্গহানি শুরু হয় পায়ের একটি ছোট, অগোচর ক্ষত থেকে।' },
    ],
    howItWorks: {
      en: 'The nylon filament is calibrated to bend when exactly 10 grams of pressure is applied. A health worker touches it to several points on the sole while your eyes are closed. If you cannot feel the touch at some points, you have lost "protective sensation" and your feet are at higher risk of ulcers.',
      bn: 'নাইলন তন্তুটি এমনভাবে তৈরি যে ঠিক ১০ গ্রাম চাপে এটি বেঁকে যায়। আপনার চোখ বন্ধ রেখে স্বাস্থ্যকর্মী পায়ের তলায় কয়েকটি জায়গায় এটি ছোঁয়ান। কোনো জায়গায় স্পর্শ টের না পেলে বুঝতে হবে "সুরক্ষামূলক অনুভূতি" কমে গেছে এবং পায়ে ক্ষতের ঝুঁকি বেশি।',
    },
    steps: [
      { en: 'Show the filament on your hand first so you know what it feels like.', bn: 'প্রথমে হাতে ছুঁইয়ে দেখানো হয় যাতে অনুভূতিটা চিনতে পারেন।' },
      { en: 'With eyes closed, the examiner presses it on test points of each sole until it bends, for about 1–2 seconds.', bn: 'চোখ বন্ধ অবস্থায় পরীক্ষক প্রতিটি পায়ের তলার নির্দিষ্ট জায়গায় ১–২ সেকেন্ড চাপ দেন যতক্ষণ না তন্তুটি বেঁকে যায়।' },
      { en: 'You say "yes" each time you feel it; missed points are recorded.', bn: 'প্রতিবার টের পেলে "হ্যাঁ" বলেন; টের না পাওয়া জায়গাগুলো লিখে রাখা হয়।' },
      { en: 'Avoid calluses and scars, which give false results.', bn: 'কড়া পড়া ও দাগের জায়গায় পরীক্ষা করা হয় না, কারণ এতে ভুল ফল আসে।' },
    ],
    readings: [],
    bangladesh: {
      price: { en: 'Monofilament ≈ ৳150 – 600; the foot check is often free or low-cost at diabetes centres.', bn: 'মনোফিলামেন্ট ≈ ৳১৫০ – ৬০০; ডায়াবেটিস সেন্টারে পায়ের পরীক্ষা প্রায়ই বিনামূল্যে বা কম খরচে করা হয়।' },
      where: { en: 'Diabetic foot-care clinics at BIRDEM and BADAS-affiliated centres, medical college hospitals and some private hospitals.', bn: 'বারডেম ও BADAS-সংশ্লিষ্ট সেন্টারের ডায়াবেটিক ফুট-কেয়ার ক্লিনিক, মেডিকেল কলেজ হাসপাতাল ও কিছু বেসরকারি হাসপাতাল।' },
      tips: [
        { en: 'Walking barefoot at home, in mosques and on hot roads is common — always wear soft, closed footwear if you have diabetes.', bn: 'বাসায়, মসজিদে ও গরম রাস্তায় খালি পায়ে হাঁটা প্রচলিত — ডায়াবেটিস থাকলে সবসময় নরম, ঢাকা জুতা পরুন।' },
        { en: 'Check feet daily with a hand mirror for cuts, blisters, cracks or colour change, especially after wudu.', bn: 'প্রতিদিন হাত-আয়নায় পা দেখুন কাটা, ফোসকা, ফাটা বা রং পরিবর্তন আছে কিনা — বিশেষ করে অজুর পরে।' },
        { en: 'Never use a blade on corns or apply hot oil/hot water bottles to numb feet.', bn: 'কড়া কাটতে কখনো ব্লেড ব্যবহার করবেন না এবং অসাড় পায়ে গরম তেল বা গরম পানির ব্যাগ দেবেন না।' },
      ],
    },
    mistakes: [
      { en: 'Using a filament that has been used thousands of times — it loses calibration.', bn: 'হাজারবার ব্যবহৃত তন্তু ব্যবহার — এর মাপ ঠিক থাকে না।' },
      { en: 'Testing yourself while watching — you may "feel" what you see.', bn: 'নিজে দেখতে দেখতে পরীক্ষা — যা দেখছেন তা "অনুভব" করার ভ্রম হতে পারে।' },
    ],
    limits: [
      { en: 'It checks nerve sensation only; blood flow needs a separate pulse/Doppler check by a clinician.', bn: 'এটি শুধু স্নায়ুর অনুভূতি পরীক্ষা করে; রক্তসঞ্চালনের জন্য চিকিৎসকের আলাদা পালস/ডপলার পরীক্ষা লাগে।' },
    ],
    videos: [
      { id: 'aQHDIkNSyxk', lang: 'en', title: 'Monofilament Assessment of the Foot', channel: 'Geeky Medics' },
      { id: '7aCokO2YkU4', lang: 'en', title: 'Monofilament Test | Diabetic Foot Assessment', channel: 'Dasman Diabetes Institute' },
    ],
    related: ['glucometer', 'hba1c-analyzer'],
  },
  {
    id: 'bp-monitor',
    category: 'heart',
    setting: 'home',
    costTier: 2,
    availability: 'wide',
    image: 'bp-monitor',
    extraImages: [],
    name: { en: 'Digital Blood Pressure Monitor (Upper-arm)', bn: 'ডিজিটাল ব্লাড প্রেশার মনিটর (বাহুতে লাগানো)' },
    tagline: {
      en: 'One-button home checks of blood pressure and pulse — the key device for preventing stroke and heart attack.',
      bn: 'এক বোতামে বাসায় রক্তচাপ ও পালস মাপা — স্ট্রোক ও হার্ট অ্যাটাক প্রতিরোধের মূল ডিভাইস।',
    },
    whoNeeds: {
      en: 'People with high blood pressure, diabetes, kidney disease, heart disease, pregnancy-related BP problems, and adults over 40 with a family history.',
      bn: 'উচ্চ রক্তচাপ, ডায়াবেটিস, কিডনি রোগ, হৃদরোগ, গর্ভকালীন রক্তচাপের সমস্যা আছে এবং পারিবারিক ইতিহাসসহ ৪০ বছরের বেশি বয়সী প্রাপ্তবয়স্ক।',
    },
    why: [
      { en: 'High blood pressure usually has no symptoms — the "silent killer" is found only by measuring.', bn: 'উচ্চ রক্তচাপে সাধারণত কোনো লক্ষণ থাকে না — এই "নীরব ঘাতক" শুধু মেপেই ধরা যায়।' },
      { en: 'Home readings avoid "white-coat" high readings that happen in a doctor\'s chamber.', bn: 'বাসার রিডিং ডাক্তারের চেম্বারে নার্ভাস হয়ে বেড়ে যাওয়া ("হোয়াইট-কোট") রিডিং এড়ায়।' },
      { en: 'Shows whether medicine, salt reduction and walking are actually working.', bn: 'ওষুধ, লবণ কমানো ও হাঁটা আসলেই কাজ করছে কিনা তা দেখায়।' },
      { en: 'Many monitors also flag an irregular heartbeat that may need an ECG.', bn: 'অনেক মনিটর অনিয়মিত হৃৎস্পন্দনও শনাক্ত করে, যার জন্য ECG লাগতে পারে।' },
    ],
    howItWorks: {
      en: 'The cuff inflates and squeezes the main arm artery, then slowly releases. As blood starts flowing again, the artery wall vibrates. A pressure sensor records these tiny vibrations (oscillations), and the monitor\'s algorithm calculates systolic (top) and diastolic (bottom) pressure and your pulse rate.',
      bn: 'কাফ ফুলে বাহুর প্রধান ধমনীকে চেপে ধরে, তারপর ধীরে ধীরে ছেড়ে দেয়। রক্ত আবার চলতে শুরু করলে ধমনীর দেয়াল কম্পিত হয়। একটি প্রেশার সেন্সর এই ক্ষুদ্র কম্পন (অসিলেশন) রেকর্ড করে এবং মনিটরের অ্যালগরিদম সিস্টোলিক (ওপরের) ও ডায়াস্টোলিক (নিচের) চাপ ও পালস হিসাব করে।',
    },
    steps: [
      { en: 'No tea, coffee, smoking or exercise for 30 minutes; empty your bladder.', bn: '৩০ মিনিট আগে চা, কফি, ধূমপান বা ব্যায়াম নয়; প্রস্রাব করে নিন।' },
      { en: 'Sit with back supported, feet flat, legs uncrossed; rest quietly for 5 minutes.', bn: 'পিঠে হেলান দিয়ে, পা মাটিতে সমান রেখে, পা ক্রস না করে বসুন; ৫ মিনিট চুপচাপ বিশ্রাম নিন।' },
      { en: 'Wrap the cuff on bare skin, 2–3 cm above the elbow, arm resting at heart level.', bn: 'খালি বাহুতে কনুইয়ের ২–৩ সেমি ওপরে কাফ লাগান, বাহু হৃৎপিণ্ডের সমান উচ্চতায় টেবিলে রাখুন।' },
      { en: 'Press start, do not talk or move. Take 2 readings 1 minute apart.', bn: 'স্টার্ট চাপুন, কথা বলবেন না বা নড়বেন না। ১ মিনিট বিরতিতে ২টি রিডিং নিন।' },
      { en: 'Record morning and evening readings for 7 days before a doctor visit.', bn: 'ডাক্তার দেখানোর আগে ৭ দিন সকাল-সন্ধ্যা রিডিং লিখে রাখুন।' },
    ],
    readings: [
      { label: { en: 'Home average suggesting high BP', bn: 'উচ্চ রক্তচাপ নির্দেশক বাসার গড়' }, value: { en: '135/85 mmHg or higher', bn: '১৩৫/৮৫ mmHg বা তার বেশি' } },
      { label: { en: 'Common target with diabetes / heart disease', bn: 'ডায়াবেটিস / হৃদরোগে সাধারণ লক্ষ্য' }, value: { en: 'Below 130/80 mmHg (your doctor decides)', bn: '১৩০/৮০ mmHg-এর নিচে (ডাক্তার ঠিক করবেন)' } },
      { label: { en: 'Danger — seek care urgently', bn: 'বিপদ — দ্রুত চিকিৎসা নিন' }, value: { en: '180/120 or higher, especially with symptoms', bn: '১৮০/১২০ বা তার বেশি, বিশেষ করে লক্ষণসহ' } },
    ],
    bangladesh: {
      price: { en: 'Upper-arm monitors ≈ ৳2,500 – 7,000; a spare large cuff ≈ ৳800 – 2,000.', bn: 'বাহুর মনিটর ≈ ৳২,৫০০ – ৭,০০০; বড় আকারের বাড়তি কাফ ≈ ৳৮০০ – ২,০০০।' },
      where: { en: 'Pharmacies, medical equipment shops and brand service centres across Bangladesh.', bn: 'সারা দেশের ফার্মেসি, মেডিকেল ইকুইপমেন্টের দোকান ও ব্র্যান্ড সার্ভিস সেন্টার।' },
      tips: [
        { en: 'Choose an upper-arm model that is clinically validated (check lists such as validatebp.org or STRIDE BP). Avoid wrist and finger devices.', bn: 'ক্লিনিক্যালি ভ্যালিডেটেড বাহুর মডেল বেছে নিন (validatebp.org বা STRIDE BP-এর মতো তালিকায় দেখুন)। কব্জি ও আঙুলের ডিভাইস এড়িয়ে চলুন।' },
        { en: 'Prefer a model that runs on both batteries and an adapter — useful during load-shedding.', bn: 'ব্যাটারি ও অ্যাডাপ্টার উভয়ে চলে এমন মডেল নিন — লোডশেডিংয়ে কাজে লাগে।' },
        { en: 'Bring your monitor to the doctor or community clinic once a year to compare with their reading.', bn: 'বছরে একবার মনিটরটি ডাক্তার বা কমিউনিটি ক্লিনিকে নিয়ে তাদের রিডিংয়ের সাথে মিলিয়ে নিন।' },
        { en: 'Free BP checks are available at community clinics and Upazila Health Complex NCD corners.', bn: 'কমিউনিটি ক্লিনিক ও উপজেলা স্বাস্থ্য কমপ্লেক্সের NCD কর্নারে বিনামূল্যে রক্তচাপ মাপা যায়।' },
      ],
    },
    mistakes: [
      { en: 'Wrong cuff size — a small cuff on a big arm gives falsely high readings.', bn: 'ভুল সাইজের কাফ — মোটা বাহুতে ছোট কাফ লাগালে রিডিং ভুলভাবে বেশি আসে।' },
      { en: 'Measuring over a sleeve or with a rolled-up tight sleeve.', bn: 'জামার হাতার ওপর দিয়ে বা হাতা গুটিয়ে টাইট করে মাপা।' },
      { en: 'Changing or stopping medicine based on one high or low reading.', bn: 'একটি বেশি বা কম রিডিং দেখে ওষুধ বদলানো বা বন্ধ করা।' },
    ],
    limits: [
      { en: 'Readings can be less accurate with atrial fibrillation or very irregular pulse.', bn: 'অ্যাট্রিয়াল ফিব্রিলেশন বা খুব অনিয়মিত পালসে রিডিং কম নির্ভুল হতে পারে।' },
      { en: 'It does not diagnose a heart attack. Chest pain needs emergency care, not a BP check.', bn: 'এটি হার্ট অ্যাটাক নির্ণয় করে না। বুকে ব্যথা হলে প্রেশার না মেপে জরুরি চিকিৎসা নিন।' },
    ],
    videos: [
      { id: 'Rp6yCb2RRyw', lang: 'bn', title: 'সঠিকভাবে ব্লাড প্রেশার মাপার পদ্ধতি', channel: 'Dr Tasnim Jara' },
      { id: 'NI_RTOHZxkI', lang: 'bn', title: 'ডিজিটাল প্রেসার মেশিন দিয়ে নির্ভুলভাবে প্রেসার মাপার নিয়ম', channel: 'Dr Golam Morshed, Cardiologist' },
      { id: '9oLSAN-cp2U', lang: 'en', title: 'How To Take Your Blood Pressure At Home', channel: 'UPMC' },
    ],
    related: ['manual-bp', 'portable-ecg', 'weight-scale'],
  },
  {
    id: 'manual-bp',
    category: 'heart',
    setting: 'clinic',
    costTier: 1,
    availability: 'wide',
    image: 'manual-bp',
    extraImages: ['manual-bp-use'],
    name: { en: 'Aneroid Sphygmomanometer & Stethoscope', bn: 'অ্যানারয়েড স্ফিগমোম্যানোমিটার ও স্টেথোস্কোপ' },
    tagline: {
      en: 'The classic dial-and-bulb BP set used by doctors, nurses and community health workers across Bangladesh.',
      bn: 'ডায়াল ও বাল্বযুক্ত ক্লাসিক রক্তচাপ যন্ত্র, যা সারা বাংলাদেশে ডাক্তার, নার্স ও কমিউনিটি স্বাস্থ্যকর্মীরা ব্যবহার করেন।',
    },
    whoNeeds: {
      en: 'Health workers, CHCPs at community clinics, pharmacists and trained family members; not ideal for untrained self-measurement.',
      bn: 'স্বাস্থ্যকর্মী, কমিউনিটি ক্লিনিকের CHCP, ফার্মাসিস্ট ও প্রশিক্ষিত পরিবারের সদস্য; প্রশিক্ষণ ছাড়া নিজে মাপার জন্য উপযুক্ত নয়।',
    },
    why: [
      { en: 'Works without batteries or electricity — reliable in remote areas.', bn: 'ব্যাটারি বা বিদ্যুৎ ছাড়াই চলে — প্রত্যন্ত এলাকায় নির্ভরযোগ্য।' },
      { en: 'Accurate in trained hands, including for people with irregular pulse.', bn: 'প্রশিক্ষিত হাতে নির্ভুল, অনিয়মিত পালসের ক্ষেত্রেও।' },
      { en: 'Replaces mercury devices, which are being phased out for environmental safety.', bn: 'পরিবেশগত নিরাপত্তার জন্য বাতিল হতে থাকা পারদের যন্ত্রের বিকল্প।' },
    ],
    howItWorks: {
      en: 'The cuff is pumped up to stop blood flow in the arm artery, then slowly released while listening with a stethoscope at the elbow. The first tapping sound (Korotkoff sound) marks systolic pressure; the point where the sounds disappear marks diastolic pressure. The dial shows the pressure at each moment.',
      bn: 'কাফ ফুলিয়ে বাহুর ধমনীর রক্তপ্রবাহ বন্ধ করা হয়, তারপর কনুইয়ে স্টেথোস্কোপ রেখে শুনতে শুনতে ধীরে ধীরে বাতাস ছাড়া হয়। প্রথম টোকা দেওয়ার মতো শব্দ (করোটকফ শব্দ) সিস্টোলিক চাপ নির্দেশ করে; যেখানে শব্দ মিলিয়ে যায় সেটি ডায়াস্টোলিক চাপ। ডায়াল প্রতিমুহূর্তের চাপ দেখায়।',
    },
    steps: [
      { en: 'Seat the person correctly and rest 5 minutes, as for a digital monitor.', bn: 'ডিজিটাল মনিটরের মতোই ব্যক্তিকে সঠিকভাবে বসিয়ে ৫ মিনিট বিশ্রাম দিন।' },
      { en: 'Feel the wrist pulse while inflating; note where it disappears, then inflate 20–30 mmHg higher.', bn: 'ফোলানোর সময় কব্জির পালস ধরুন; যেখানে পালস বন্ধ হয় তার চেয়ে ২০–৩০ mmHg বেশি ফোলান।' },
      { en: 'Place the stethoscope on the inner elbow and release air at 2–3 mmHg per second.', bn: 'কনুইয়ের ভেতরের দিকে স্টেথোস্কোপ রেখে প্রতি সেকেন্ডে ২–৩ mmHg হারে বাতাস ছাড়ুন।' },
      { en: 'Note the first sound (systolic) and when sounds vanish (diastolic).', bn: 'প্রথম শব্দ (সিস্টোলিক) এবং শব্দ মিলিয়ে যাওয়ার মুহূর্ত (ডায়াস্টোলিক) লিখে রাখুন।' },
    ],
    readings: [],
    bangladesh: {
      price: { en: 'Aneroid set ≈ ৳1,200 – 3,000; stethoscope ≈ ৳500 – 3,000+.', bn: 'অ্যানারয়েড সেট ≈ ৳১,২০০ – ৩,০০০; স্টেথোস্কোপ ≈ ৳৫০০ – ৩,০০০+।' },
      where: { en: 'Medical equipment markets in every divisional city and most pharmacies.', bn: 'প্রতিটি বিভাগীয় শহরের মেডিকেল ইকুইপমেন্ট মার্কেট ও বেশিরভাগ ফার্মেসি।' },
      tips: [
        { en: 'Community clinics and union health centres use this device for free NCD screening — ask for your BP on every visit.', bn: 'কমিউনিটি ক্লিনিক ও ইউনিয়ন স্বাস্থ্যকেন্দ্র বিনামূল্যে NCD স্ক্রিনিংয়ে এই যন্ত্র ব্যবহার করে — প্রতি ভিজিটে রক্তচাপ মাপাতে বলুন।' },
        { en: 'If the needle does not rest at zero when deflated, the dial needs recalibration.', bn: 'বাতাস ছাড়া অবস্থায় কাঁটা শূন্যে না থাকলে ডায়ালটির রিক্যালিব্রেশন দরকার।' },
      ],
    },
    mistakes: [
      { en: 'Releasing air too fast — readings are missed or rounded off.', bn: 'খুব দ্রুত বাতাস ছাড়া — রিডিং ফসকে যায় বা আন্দাজে লেখা হয়।' },
      { en: 'Rounding every reading to 0 (e.g., 140/90) instead of the exact value.', bn: 'সঠিক মানের বদলে প্রতিটি রিডিং শূন্যে মিলিয়ে লেখা (যেমন ১৪০/৯০)।' },
    ],
    limits: [
      { en: 'Needs training, good hearing and a quiet room; dropped dials lose accuracy.', bn: 'প্রশিক্ষণ, ভালো শ্রবণশক্তি ও শান্ত ঘর লাগে; পড়ে গেলে ডায়ালের নির্ভুলতা নষ্ট হয়।' },
    ],
    videos: [
      { id: 'lpvyCGPsVDU', lang: 'en', title: 'Manual Blood Pressure Monitor: A Step-by-Step Guide', channel: 'Drugs.com' },
      { id: 'K4ftef-SY94', lang: 'en', title: 'Blood Pressure: Korotkoff Sounds', channel: 'Ausmed' },
    ],
    related: ['bp-monitor', 'pulse-oximeter'],
  },
  {
    id: 'pulse-oximeter',
    category: 'heart',
    setting: 'home',
    costTier: 1,
    availability: 'wide',
    image: 'pulse-oximeter',
    extraImages: [],
    name: { en: 'Fingertip Pulse Oximeter', bn: 'ফিঙ্গারটিপ পালস অক্সিমিটার' },
    tagline: {
      en: 'Clips on a finger to show blood oxygen level (SpO₂) and pulse in a few seconds.',
      bn: 'আঙুলে লাগিয়ে কয়েক সেকেন্ডে রক্তে অক্সিজেনের মাত্রা (SpO₂) ও পালস দেখায়।',
    },
    whoNeeds: {
      en: 'People with heart failure, COPD/asthma, recovering from pneumonia or COVID, and older adults with breathing problems — on a doctor\'s advice.',
      bn: 'হার্ট ফেইলিউর, COPD/হাঁপানি, নিউমোনিয়া বা কোভিড থেকে সেরে ওঠা এবং শ্বাসকষ্টে ভোগা বয়স্ক — ডাক্তারের পরামর্শ অনুযায়ী।',
    },
    why: [
      { en: 'Low oxygen can occur without obvious breathlessness ("silent hypoxia").', bn: 'স্পষ্ট শ্বাসকষ্ট ছাড়াও অক্সিজেন কমে যেতে পারে ("সাইলেন্ট হাইপোক্সিয়া")।' },
      { en: 'Helps decide when someone with heart failure or a chest infection must go to hospital.', bn: 'হার্ট ফেইলিউর বা বুকে সংক্রমণে কখন হাসপাতালে যেতে হবে তা ঠিক করতে সাহায্য করে।' },
      { en: 'Shows pulse rate, useful for noticing a very fast or slow heartbeat.', bn: 'পালস রেট দেখায়, যা খুব দ্রুত বা ধীর হৃৎস্পন্দন বুঝতে কাজে লাগে।' },
    ],
    howItWorks: {
      en: 'Two small lights — red and infrared — shine through the fingertip to a sensor on the other side. Oxygen-rich and oxygen-poor haemoglobin absorb these lights differently. By comparing the absorption with each heartbeat pulse, the device calculates the percentage of haemoglobin carrying oxygen.',
      bn: 'দুটি ছোট আলো — লাল ও ইনফ্রারেড — আঙুলের ডগা ভেদ করে অপর পাশের সেন্সরে পৌঁছায়। অক্সিজেনযুক্ত ও অক্সিজেনহীন হিমোগ্লোবিন এই আলো ভিন্নভাবে শোষণ করে। প্রতিটি হৃৎস্পন্দনের সাথে শোষণের তুলনা করে ডিভাইসটি হিসাব করে কত শতাংশ হিমোগ্লোবিন অক্সিজেন বহন করছে।',
    },
    steps: [
      { en: 'Rest for 5 minutes; warm your hands if they are cold.', bn: '৫ মিনিট বিশ্রাম নিন; হাত ঠান্ডা হলে গরম করে নিন।' },
      { en: 'Remove nail polish or henna (mehedi) from the test finger.', bn: 'পরীক্ষার আঙুল থেকে নেইলপলিশ বা মেহেদি সরিয়ে নিন।' },
      { en: 'Clip it on the middle or index finger, hand resting on the chest, keep still.', bn: 'মধ্যমা বা তর্জনীতে লাগিয়ে হাত বুকের ওপর রাখুন এবং স্থির থাকুন।' },
      { en: 'Wait until the number is steady (at least 30–60 seconds) and record the highest stable value.', bn: 'সংখ্যা স্থির হওয়া পর্যন্ত (অন্তত ৩০–৬০ সেকেন্ড) অপেক্ষা করে সর্বোচ্চ স্থির মানটি লিখুন।' },
    ],
    readings: [
      { label: { en: 'Usual healthy range', bn: 'সাধারণ সুস্থ সীমা' }, value: { en: '95 – 100%', bn: '৯৫ – ১০০%' } },
      { label: { en: 'Seek medical advice', bn: 'চিকিৎসকের পরামর্শ নিন' }, value: { en: '93 – 94% or dropping', bn: '৯৩ – ৯৪% বা ক্রমশ কমছে' } },
      { label: { en: 'Urgent — go to hospital', bn: 'জরুরি — হাসপাতালে যান' }, value: { en: '92% or lower', bn: '৯২% বা তার কম' } },
    ],
    bangladesh: {
      price: { en: '≈ ৳800 – 3,000.', bn: '≈ ৳৮০০ – ৩,০০০।' },
      where: { en: 'Almost every pharmacy since the COVID-19 pandemic.', bn: 'কোভিড-১৯ মহামারির পর প্রায় সব ফার্মেসিতে।' },
      tips: [
        { en: 'Studies show oximeters can over-estimate oxygen in people with darker skin tones — treat borderline readings with extra caution.', bn: 'গবেষণায় দেখা গেছে গাঢ় ত্বকের মানুষের ক্ষেত্রে অক্সিমিটার অক্সিজেন কিছুটা বেশি দেখাতে পারে — সীমানার কাছের রিডিংয়ে বাড়তি সতর্ক থাকুন।' },
        { en: 'Cheap unbranded devices vary in accuracy; prefer models with a medical certification mark and warranty.', bn: 'সস্তা ব্র্যান্ডহীন ডিভাইসের নির্ভুলতা ভিন্ন হয়; মেডিকেল সার্টিফিকেশন ও ওয়ারেন্টিযুক্ত মডেল নিন।' },
      ],
    },
    mistakes: [
      { en: 'Reading the first number that appears while the finger is moving.', bn: 'আঙুল নড়াচড়ার সময় প্রথম যে সংখ্যা আসে সেটিই লিখে ফেলা।' },
      { en: 'Feeling reassured by a normal SpO₂ during chest pain or stroke symptoms.', bn: 'বুকে ব্যথা বা স্ট্রোকের লক্ষণের সময় স্বাভাবিক SpO₂ দেখে নিশ্চিন্ত হয়ে যাওয়া।' },
    ],
    limits: [
      { en: 'Cold fingers, movement, poor circulation, anaemia and nail polish reduce accuracy.', bn: 'ঠান্ডা আঙুল, নড়াচড়া, কম রক্তসঞ্চালন, রক্তস্বল্পতা ও নেইলপলিশ নির্ভুলতা কমায়।' },
      { en: 'It does not detect a heart attack or measure carbon dioxide.', bn: 'এটি হার্ট অ্যাটাক শনাক্ত করে না বা কার্বন ডাই-অক্সাইড মাপে না।' },
    ],
    videos: [
      { id: 'tWlv2V-MJU8', lang: 'en', title: 'How to use a pulse oximeter at home', channel: 'NHS' },
      { id: 'EJpQ9pD5x9A', lang: 'en', title: 'How to Use a Pulse Oximeter Correctly (and Read the Results)', channel: 'GoodRx' },
    ],
    related: ['bp-monitor', 'portable-ecg'],
  },
  {
    id: 'portable-ecg',
    category: 'heart',
    setting: 'guided',
    costTier: 3,
    availability: 'limited',
    image: 'portable-ecg',
    extraImages: ['smartwatch-ecg'],
    name: { en: 'Personal ECG Device (Single-lead)', bn: 'পার্সোনাল ECG ডিভাইস (সিঙ্গেল-লিড)' },
    tagline: {
      en: 'Place your fingers on it for 30 seconds to record a medical-style heart rhythm strip on your phone.',
      bn: '৩০ সেকেন্ড আঙুল রেখে ফোনে মেডিকেল ধাঁচের হৃৎস্পন্দনের রিদম স্ট্রিপ রেকর্ড করুন।',
    },
    whoNeeds: {
      en: 'People with palpitations, known atrial fibrillation (AFib), or after heart procedures — when a cardiologist recommends rhythm monitoring.',
      bn: 'বুক ধড়ফড়, জানা অ্যাট্রিয়াল ফিব্রিলেশন (AFib) বা হৃদযন্ত্রের প্রসিডিউরের পরে — যখন কার্ডিওলজিস্ট রিদম পর্যবেক্ষণের পরামর্শ দেন।',
    },
    why: [
      { en: 'Palpitations often stop before you reach a hospital ECG — this captures them when they happen.', bn: 'হাসপাতালে ECG করার আগেই প্রায়ই বুক ধড়ফড় থেমে যায় — এটি ঘটনার মুহূর্তেই রেকর্ড করে।' },
      { en: 'AFib raises stroke risk about five-fold; early detection allows preventive treatment.', bn: 'AFib স্ট্রোকের ঝুঁকি প্রায় পাঁচগুণ বাড়ায়; আগে ধরা পড়লে প্রতিরোধমূলক চিকিৎসা শুরু করা যায়।' },
      { en: 'Recordings can be shared as PDF with your cardiologist.', bn: 'রেকর্ডিং PDF আকারে কার্ডিওলজিস্টের সাথে শেয়ার করা যায়।' },
    ],
    howItWorks: {
      en: 'Every heartbeat starts with a small electrical signal. Metal electrodes touching both hands detect this signal through the skin and draw it as a wave (a single-lead ECG, similar to "lead I" of a hospital ECG). The app analyses the spacing of beats to flag normal rhythm or possible AFib.',
      bn: 'প্রতিটি হৃৎস্পন্দন একটি ক্ষুদ্র বৈদ্যুতিক সংকেত দিয়ে শুরু হয়। দুই হাতের সংস্পর্শে থাকা ধাতব ইলেকট্রোড ত্বকের মাধ্যমে এই সংকেত শনাক্ত করে তরঙ্গ আকারে আঁকে (সিঙ্গেল-লিড ECG, হাসপাতালের ECG-এর "লিড I"-এর মতো)। অ্যাপ স্পন্দনের ব্যবধান বিশ্লেষণ করে স্বাভাবিক রিদম বা সম্ভাব্য AFib চিহ্নিত করে।',
    },
    steps: [
      { en: 'Sit still, rest your arms on a table, and open the companion app.', bn: 'স্থির হয়ে বসুন, বাহু টেবিলে রাখুন এবং সংশ্লিষ্ট অ্যাপ খুলুন।' },
      { en: 'Place fingers of both hands on the electrodes for the full 30 seconds.', bn: 'পুরো ৩০ সেকেন্ড দুই হাতের আঙুল ইলেকট্রোডে রাখুন।' },
      { en: 'Note your symptoms in the app and save the recording.', bn: 'অ্যাপে আপনার লক্ষণ লিখে রেকর্ডিং সংরক্ষণ করুন।' },
      { en: 'Share any "possible AFib" or "unclassified" result with your doctor.', bn: '"সম্ভাব্য AFib" বা "অশ্রেণিভুক্ত" ফলাফল ডাক্তারকে দেখান।' },
    ],
    readings: [],
    bangladesh: {
      price: { en: 'Handheld ECG ≈ ৳10,000 – 25,000 (mostly imported); smartwatches with approved ECG cost much more.', bn: 'হ্যান্ডহেল্ড ECG ≈ ৳১০,০০০ – ২৫,০০০ (মূলত আমদানিকৃত); অনুমোদিত ECG-যুক্ত স্মার্টওয়াচের দাম অনেক বেশি।' },
      where: { en: 'Limited — some importers and online stores. A standard 12-lead ECG at a hospital or diagnostic centre is affordable and more complete.', bn: 'সীমিত — কিছু আমদানিকারক ও অনলাইন স্টোর। হাসপাতাল বা ডায়াগনস্টিক সেন্টারে ১২-লিড ECG সাশ্রয়ী এবং বেশি পূর্ণাঙ্গ।' },
      tips: [
        { en: 'For most people, a 12-lead ECG or a doctor-ordered Holter test is the better first step.', bn: 'বেশিরভাগ মানুষের জন্য ১২-লিড ECG বা ডাক্তারের দেওয়া হোল্টার টেস্ট প্রথম ধাপ হিসেবে ভালো।' },
        { en: 'Check that the app works in Bangladesh and that the device has recognised medical clearance.', bn: 'অ্যাপটি বাংলাদেশে কাজ করে কিনা এবং ডিভাইসটির স্বীকৃত মেডিকেল অনুমোদন আছে কিনা দেখে নিন।' },
      ],
    },
    mistakes: [
      { en: 'Trusting a "normal" result during chest pain — single-lead ECG cannot rule out a heart attack.', bn: 'বুকে ব্যথার সময় "স্বাভাবিক" ফলাফলে ভরসা করা — সিঙ্গেল-লিড ECG দিয়ে হার্ট অ্যাটাক বাদ দেওয়া যায় না।' },
      { en: 'Recording while talking or moving, which creates noise.', bn: 'কথা বলতে বা নড়তে নড়তে রেকর্ড করা, এতে নয়েজ তৈরি হয়।' },
    ],
    limits: [
      { en: 'Detects rhythm problems only; it is not a replacement for a 12-lead ECG, echo or stress test.', bn: 'শুধু রিদমের সমস্যা শনাক্ত করে; এটি ১২-লিড ECG, ইকো বা স্ট্রেস টেস্টের বিকল্প নয়।' },
    ],
    videos: [
      { id: '7erAHOl49aM', lang: 'en', title: 'How To Record a Clean EKG With KardiaMobile', channel: 'Kardia by AliveCor' },
      { id: '4YcRNsffehA', lang: 'en', title: 'Cardiologist explains using a smartwatch to record AF or arrhythmia', channel: 'Dr Boon Lim' },
    ],
    related: ['smartwatch', 'bp-monitor', 'pulse-oximeter'],
  },
  {
    id: 'weight-scale',
    category: 'both',
    setting: 'home',
    costTier: 1,
    availability: 'wide',
    image: 'weight-scale',
    extraImages: [],
    name: { en: 'Digital Weighing Scale & Measuring Tape', bn: 'ডিজিটাল ওজন মাপার যন্ত্র ও মাপার ফিতা' },
    tagline: {
      en: 'The cheapest devices with a big impact: track weight, BMI and belly fat — major drivers of diabetes and heart disease.',
      bn: 'সবচেয়ে সস্তা কিন্তু বড় প্রভাবের ডিভাইস: ওজন, BMI ও পেটের চর্বি পর্যবেক্ষণ — ডায়াবেটিস ও হৃদরোগের প্রধান চালিকাশক্তি।',
    },
    whoNeeds: {
      en: 'Every adult, especially people with prediabetes, diabetes, high BP or heart failure (sudden weight gain can mean fluid build-up).',
      bn: 'প্রত্যেক প্রাপ্তবয়স্ক, বিশেষ করে প্রিডায়াবেটিস, ডায়াবেটিস, উচ্চ রক্তচাপ বা হার্ট ফেইলিউর রোগী (হঠাৎ ওজন বাড়া শরীরে পানি জমার লক্ষণ হতে পারে)।',
    },
    why: [
      { en: 'Losing even 5–7% of body weight can greatly reduce the chance of prediabetes becoming diabetes.', bn: 'শরীরের ওজনের মাত্র ৫–৭% কমালেও প্রিডায়াবেটিস থেকে ডায়াবেটিস হওয়ার সম্ভাবনা অনেক কমে।' },
      { en: 'South Asians develop diabetes at lower weight, so belly fat (waist) matters even if you look "slim".', bn: 'দক্ষিণ এশীয়দের কম ওজনেও ডায়াবেটিস হয়, তাই "চিকন" দেখালেও পেটের চর্বি (কোমরের মাপ) গুরুত্বপূর্ণ।' },
      { en: 'In heart failure, a gain of 2 kg in 3 days is an early warning sign to call your doctor.', bn: 'হার্ট ফেইলিউরে ৩ দিনে ২ কেজি ওজন বাড়া ডাক্তারকে জানানোর প্রাথমিক সতর্ক সংকেত।' },
    ],
    howItWorks: {
      en: 'A digital scale uses load-cell sensors that bend very slightly under your weight; the change in electrical resistance is converted into kilograms. The tape measures waist circumference, which reflects fat around the internal organs — the type most linked to insulin resistance.',
      bn: 'ডিজিটাল স্কেলে লোড-সেল সেন্সর থাকে যা আপনার ওজনে সামান্য বাঁকে; বৈদ্যুতিক রোধের এই পরিবর্তন কেজিতে রূপান্তরিত হয়। ফিতা দিয়ে কোমরের পরিধি মাপা হয়, যা পেটের ভেতরের অঙ্গের চারপাশের চর্বি নির্দেশ করে — ইনসুলিন রেজিস্ট্যান্সের সাথে সবচেয়ে বেশি সম্পর্কিত চর্বি।',
    },
    steps: [
      { en: 'Weigh once a week (daily in heart failure) at the same time — morning, after the toilet, before breakfast.', bn: 'সপ্তাহে একবার (হার্ট ফেইলিউরে প্রতিদিন) একই সময়ে ওজন মাপুন — সকালে, টয়লেটের পরে, নাশতার আগে।' },
      { en: 'Place the scale on a hard, flat floor — not on a rug.', bn: 'স্কেল শক্ত, সমতল মেঝেতে রাখুন — কার্পেটের ওপর নয়।' },
      { en: 'Measure the waist midway between the lowest rib and the top of the hip bone, after breathing out normally.', bn: 'স্বাভাবিকভাবে শ্বাস ছাড়ার পর সবচেয়ে নিচের পাঁজর ও কোমরের হাড়ের ওপরের অংশের মাঝামাঝি জায়গায় কোমর মাপুন।' },
      { en: 'Calculate BMI = weight (kg) ÷ height (m)².', bn: 'BMI = ওজন (কেজি) ÷ উচ্চতা (মিটার)²।' },
    ],
    readings: [
      { label: { en: 'BMI for Asians — healthy', bn: 'এশীয়দের জন্য BMI — স্বাভাবিক' }, value: { en: '18.5 – 22.9', bn: '১৮.৫ – ২২.৯' } },
      { label: { en: 'BMI for Asians — overweight / obese', bn: 'এশীয়দের জন্য BMI — অতিরিক্ত ওজন / স্থূলতা' }, value: { en: '23 – 27.4 / 27.5 and above', bn: '২৩ – ২৭.৪ / ২৭.৫ বা তার বেশি' } },
      { label: { en: 'Waist risk cut-off (South Asian)', bn: 'কোমরের ঝুঁকির সীমা (দক্ষিণ এশীয়)' }, value: { en: 'Men ≥ 90 cm · Women ≥ 80 cm', bn: 'পুরুষ ≥ ৯০ সেমি · নারী ≥ ৮০ সেমি' } },
    ],
    bangladesh: {
      price: { en: 'Digital scale ≈ ৳800 – 2,500; measuring tape ≈ ৳30 – 100.', bn: 'ডিজিটাল স্কেল ≈ ৳৮০০ – ২,৫০০; মাপার ফিতা ≈ ৳৩০ – ১০০।' },
      where: { en: 'Pharmacies, supermarkets, electronics shops; a tailor\'s tape works perfectly.', bn: 'ফার্মেসি, সুপারশপ, ইলেকট্রনিক্সের দোকান; দর্জির ফিতাও একদম ঠিক কাজ করে।' },
      tips: [
        { en: 'Use Asian BMI cut-offs — the global "25 = overweight" line misses many at-risk Bangladeshis.', bn: 'এশীয় BMI সীমা ব্যবহার করুন — বৈশ্বিক "২৫ = অতিরিক্ত ওজন" মানদণ্ড ঝুঁকিতে থাকা অনেক বাংলাদেশিকে বাদ দিয়ে দেয়।' },
        { en: '"Body fat %" from cheap smart scales is only a rough estimate — follow weight and waist instead.', bn: 'সস্তা স্মার্ট স্কেলের "বডি ফ্যাট %" শুধু আনুমানিক — এর বদলে ওজন ও কোমরের মাপ অনুসরণ করুন।' },
      ],
    },
    mistakes: [
      { en: 'Weighing many times a day and worrying about normal water fluctuations.', bn: 'দিনে বহুবার ওজন মেপে পানির স্বাভাবিক ওঠানামা নিয়ে দুশ্চিন্তা করা।' },
      { en: 'Measuring the waist over clothes or while pulling the stomach in.', bn: 'জামার ওপর দিয়ে বা পেট ভেতরে টেনে কোমর মাপা।' },
    ],
    limits: [
      { en: 'BMI does not separate muscle from fat; use it together with waist size.', bn: 'BMI পেশি ও চর্বি আলাদা করে না; কোমরের মাপের সাথে মিলিয়ে ব্যবহার করুন।' },
    ],
    videos: [
      { id: 'dwk8sVCKuio', lang: 'en', title: 'How to measure your waist', channel: 'NHS' },
    ],
    related: ['bp-monitor', 'smartwatch', 'glucometer'],
  },
  {
    id: 'lipid-meter',
    category: 'both',
    setting: 'clinic',
    costTier: 3,
    availability: 'cities',
    image: 'lipid-meter',
    extraImages: [],
    name: { en: 'Point-of-care Cholesterol (Lipid) Meter', bn: 'পয়েন্ট-অব-কেয়ার কোলেস্টেরল (লিপিড) মিটার' },
    tagline: {
      en: 'A finger-prick test that gives cholesterol and triglyceride results in minutes — used in screening camps and clinics.',
      bn: 'আঙুলের রক্তে কয়েক মিনিটে কোলেস্টেরল ও ট্রাইগ্লিসারাইডের ফল দেয় — স্ক্রিনিং ক্যাম্প ও ক্লিনিকে ব্যবহৃত।',
    },
    whoNeeds: {
      en: 'Mainly clinics, pharmacies and health camps. Individuals usually do better with a periodic lab lipid profile.',
      bn: 'মূলত ক্লিনিক, ফার্মেসি ও হেলথ ক্যাম্প। ব্যক্তিগতভাবে নিয়মিত ল্যাবে লিপিড প্রোফাইল করানোই সাধারণত ভালো।',
    },
    why: [
      { en: 'High LDL ("bad") cholesterol silently builds plaque in heart and brain arteries.', bn: 'উচ্চ LDL ("খারাপ") কোলেস্টেরল নীরবে হৃৎপিণ্ড ও মস্তিষ্কের ধমনীতে প্লাক জমায়।' },
      { en: 'Quick results help reach people in rural areas without a nearby laboratory.', bn: 'দ্রুত ফল কাছাকাছি ল্যাবরেটরি নেই এমন গ্রামের মানুষের কাছে পৌঁছাতে সাহায্য করে।' },
      { en: 'People with diabetes need regular lipid checks because their heart risk is higher.', bn: 'ডায়াবেটিস রোগীদের হৃদরোগের ঝুঁকি বেশি, তাই নিয়মিত লিপিড পরীক্ষা দরকার।' },
    ],
    howItWorks: {
      en: 'A drop of blood is placed on a test strip containing enzymes that react with cholesterol, HDL and triglycerides to create a colour change. The meter shines light on the strip and measures how much colour has formed (reflectance photometry), then calculates each value and an estimated LDL.',
      bn: 'এক ফোঁটা রক্ত এমন টেস্ট স্ট্রিপে দেওয়া হয় যাতে থাকা এনজাইম কোলেস্টেরল, HDL ও ট্রাইগ্লিসারাইডের সাথে বিক্রিয়া করে রং বদলায়। মিটার স্ট্রিপে আলো ফেলে কতটা রং তৈরি হয়েছে তা মাপে (রিফ্লেক্ট্যান্স ফটোমেট্রি), তারপর প্রতিটি মান ও আনুমানিক LDL হিসাব করে।',
    },
    steps: [
      { en: 'Follow fasting instructions if triglycerides are being measured (often 9–12 hours).', bn: 'ট্রাইগ্লিসারাইড মাপা হলে উপবাসের নির্দেশনা মানুন (প্রায়ই ৯–১২ ঘণ্টা)।' },
      { en: 'A trained operator collects a fingertip sample into a capillary tube.', bn: 'প্রশিক্ষিত কর্মী আঙুলের ডগা থেকে ক্যাপিলারি টিউবে রক্ত নেন।' },
      { en: 'The sample is applied to the strip and results appear in 1–2 minutes.', bn: 'নমুনা স্ট্রিপে দেওয়া হয় এবং ১–২ মিনিটে ফল আসে।' },
      { en: 'Abnormal results should be confirmed with a laboratory lipid profile.', bn: 'অস্বাভাবিক ফল ল্যাবের লিপিড প্রোফাইলে নিশ্চিত করা উচিত।' },
    ],
    readings: [
      { label: { en: 'Total cholesterol (desirable)', bn: 'মোট কোলেস্টেরল (কাঙ্ক্ষিত)' }, value: { en: 'Below 200 mg/dL (5.2 mmol/L)', bn: '২০০ mg/dL (৫.২ mmol/L)-এর নিচে' } },
      { label: { en: 'Triglycerides (desirable)', bn: 'ট্রাইগ্লিসারাইড (কাঙ্ক্ষিত)' }, value: { en: 'Below 150 mg/dL (1.7 mmol/L)', bn: '১৫০ mg/dL (১.৭ mmol/L)-এর নিচে' } },
      { label: { en: 'LDL target', bn: 'LDL লক্ষ্য' }, value: { en: 'Set by your doctor — lower for diabetes or heart disease', bn: 'ডাক্তার ঠিক করবেন — ডায়াবেটিস বা হৃদরোগে আরও কম' } },
    ],
    bangladesh: {
      price: { en: 'Meter ≈ ৳8,000 – 25,000 plus costly strips; a lab lipid profile usually costs ≈ ৳800 – 1,500.', bn: 'মিটার ≈ ৳৮,০০০ – ২৫,০০০, সাথে দামি স্ট্রিপ; ল্যাবে লিপিড প্রোফাইলে সাধারণত ≈ ৳৮০০ – ১,৫০০ খরচ হয়।' },
      where: { en: 'Used by some pharmacies, corporate health camps and clinics; diagnostic centres in every district offer lab lipid profiles.', bn: 'কিছু ফার্মেসি, কর্পোরেট হেলথ ক্যাম্প ও ক্লিনিকে ব্যবহৃত; প্রতিটি জেলার ডায়াগনস্টিক সেন্টারে ল্যাব লিপিড প্রোফাইল করা যায়।' },
      tips: [
        { en: 'For most families a home lipid meter is not cost-effective — a yearly lab test is cheaper and more accurate.', bn: 'বেশিরভাগ পরিবারের জন্য হোম লিপিড মিটার সাশ্রয়ী নয় — বছরে একবার ল্যাব টেস্ট সস্তা ও বেশি নির্ভুল।' },
        { en: 'High triglycerides are common in Bangladesh with rice-heavy diets — limit refined carbohydrates and sugary drinks.', bn: 'ভাতনির্ভর খাদ্যাভ্যাসে বাংলাদেশে উচ্চ ট্রাইগ্লিসারাইড প্রচলিত — পরিশোধিত শর্করা ও চিনিযুক্ত পানীয় কমান।' },
      ],
    },
    mistakes: [
      { en: 'Testing after a heavy meal when fasting values were needed.', bn: 'উপবাসের মান দরকার থাকলেও ভারী খাবারের পর পরীক্ষা করা।' },
    ],
    limits: [
      { en: 'Less precise than laboratory analysers; treat it as screening, not a final result.', bn: 'ল্যাবরেটরি অ্যানালাইজারের চেয়ে কম নির্ভুল; এটি স্ক্রিনিং, চূড়ান্ত ফল নয়।' },
    ],
    videos: [
      { id: '_NTrcdK1U4M', lang: 'en', title: 'CardioChek PA Demo', channel: 'BHR BIOSYNEX' },
      { id: '0eBim1zlK5A', lang: 'en', title: 'Do at-home cholesterol tests work?', channel: 'Click On Detroit | WDIV' },
    ],
    related: ['hba1c-analyzer', 'weight-scale', 'bp-monitor'],
  },
  {
    id: 'smartwatch',
    category: 'both',
    setting: 'home',
    costTier: 2,
    availability: 'wide',
    image: 'smartwatch',
    extraImages: [],
    name: { en: 'Smartwatch / Fitness Tracker', bn: 'স্মার্টওয়াচ / ফিটনেস ট্র্যাকার' },
    tagline: {
      en: 'Counts steps, tracks heart rate and sleep, and nudges you to move — a motivation tool, not a medical test.',
      bn: 'পদক্ষেপ গোনে, হৃৎস্পন্দন ও ঘুম পর্যবেক্ষণ করে এবং নড়াচড়া করতে মনে করিয়ে দেয় — এটি অনুপ্রেরণার মাধ্যম, মেডিকেল টেস্ট নয়।',
    },
    whoNeeds: {
      en: 'Anyone trying to build a daily walking habit; people in cardiac rehabilitation who want to track activity.',
      bn: 'যারা প্রতিদিন হাঁটার অভ্যাস গড়তে চান; কার্ডিয়াক রিহ্যাবিলিটেশনে যারা কার্যকলাপ পর্যবেক্ষণ করতে চান।',
    },
    why: [
      { en: 'Regular walking (about 150 minutes a week) lowers blood sugar, blood pressure and heart risk.', bn: 'নিয়মিত হাঁটা (সপ্তাহে প্রায় ১৫০ মিনিট) রক্তের সুগার, রক্তচাপ ও হৃদরোগের ঝুঁকি কমায়।' },
      { en: 'Step goals and reminders reduce long sitting hours at office or home.', bn: 'পদক্ষেপের লক্ষ্য ও রিমাইন্ডার অফিসে বা বাসায় দীর্ঘক্ষণ বসে থাকা কমায়।' },
      { en: 'Some models alert for an unusually high resting heart rate or irregular rhythm.', bn: 'কিছু মডেল অস্বাভাবিক বেশি বিশ্রামকালীন হৃৎস্পন্দন বা অনিয়মিত রিদমে সতর্ক করে।' },
    ],
    howItWorks: {
      en: 'Green LEDs on the back shine into the wrist skin. With each heartbeat, blood volume in the vessels changes and reflects a different amount of light (photoplethysmography, PPG). A motion sensor (accelerometer) counts steps and detects sleep. Some premium watches add electrodes for an ECG.',
      bn: 'পেছনের সবুজ LED কব্জির ত্বকে আলো ফেলে। প্রতিটি হৃৎস্পন্দনে রক্তনালীতে রক্তের পরিমাণ বদলায় এবং ভিন্ন পরিমাণ আলো প্রতিফলিত হয় (ফটোপ্লেথিসমোগ্রাফি, PPG)। একটি মোশন সেন্সর (অ্যাক্সেলেরোমিটার) পদক্ষেপ গোনে ও ঘুম শনাক্ত করে। কিছু দামি ঘড়িতে ECG-এর জন্য ইলেকট্রোড থাকে।',
    },
    steps: [
      { en: 'Wear it snugly one finger-width above the wrist bone.', bn: 'কব্জির হাড় থেকে এক আঙুল ওপরে আঁটসাঁট করে পরুন।' },
      { en: 'Set a realistic daily step goal (for example start at 5,000 and increase gradually).', bn: 'বাস্তবসম্মত দৈনিক লক্ষ্য ঠিক করুন (যেমন ৫,০০০ পদক্ষেপ দিয়ে শুরু করে ধীরে ধীরে বাড়ান)।' },
      { en: 'Turn on inactivity reminders and review weekly trends, not single numbers.', bn: 'বসে থাকার রিমাইন্ডার চালু করুন এবং একক সংখ্যা নয়, সাপ্তাহিক প্রবণতা দেখুন।' },
    ],
    readings: [
      { label: { en: 'Typical adult resting heart rate', bn: 'প্রাপ্তবয়স্কের সাধারণ বিশ্রামকালীন হৃৎস্পন্দন' }, value: { en: '60 – 100 beats per minute', bn: 'প্রতি মিনিটে ৬০ – ১০০ বার' } },
    ],
    bangladesh: {
      price: { en: 'Basic trackers ≈ ৳2,000 – 6,000; premium smartwatches ≈ ৳20,000 – 60,000+.', bn: 'সাধারণ ট্র্যাকার ≈ ৳২,০০০ – ৬,০০০; প্রিমিয়াম স্মার্টওয়াচ ≈ ৳২০,০০০ – ৬০,০০০+।' },
      where: { en: 'Electronics shops, brand outlets and online marketplaces throughout Bangladesh.', bn: 'সারা দেশের ইলেকট্রনিক্স দোকান, ব্র্যান্ড আউটলেট ও অনলাইন মার্কেটপ্লেস।' },
      tips: [
        { en: 'Warning: watches or rings that claim to measure blood sugar without pricking the skin are not approved and can be dangerously wrong. Never adjust insulin from them.', bn: 'সতর্কতা: সুঁই ছাড়া রক্তের সুগার মাপার দাবি করা ঘড়ি বা আংটি অনুমোদিত নয় এবং বিপজ্জনকভাবে ভুল হতে পারে। এর রিডিং দেখে কখনো ইনসুলিন বদলাবেন না।' },
        { en: 'Cheap watches showing "blood pressure" are not validated — confirm with a proper upper-arm monitor.', bn: '"ব্লাড প্রেশার" দেখানো সস্তা ঘড়ি ভ্যালিডেটেড নয় — সঠিক বাহুর মনিটরে নিশ্চিত হোন।' },
        { en: 'Walk in early morning or evening during summer heat, and in safe places like parks, school fields or a rooftop.', bn: 'গ্রীষ্মের গরমে ভোরে বা সন্ধ্যায় হাঁটুন, পার্ক, স্কুলের মাঠ বা ছাদের মতো নিরাপদ জায়গায়।' },
      ],
    },
    mistakes: [
      { en: 'Treating watch heart-rate or SpO₂ numbers as a diagnosis.', bn: 'ঘড়ির হৃৎস্পন্দন বা SpO₂ সংখ্যাকে রোগ নির্ণয় হিসেবে ধরা।' },
    ],
    limits: [
      { en: 'Wrist readings are less accurate during intense exercise, with tattoos, or a loose strap.', bn: 'কঠোর ব্যায়াম, ট্যাটু বা ঢিলা স্ট্র্যাপে কব্জির রিডিং কম নির্ভুল হয়।' },
    ],
    videos: [
      { id: 'xTlM4mIx7zs', lang: 'en', title: 'How Wearables Measure Your Heart: The Science of PPG', channel: 'Dr Cailbhe Doherty' },
      { id: 'pEUslP8dJYU', lang: 'en', title: 'How smartwatch technology could monitor for atrial fibrillation', channel: 'WBAL-TV 11 Baltimore' },
    ],
    related: ['portable-ecg', 'weight-scale', 'cgm'],
  },
  {
    id: 'hba1c-analyzer',
    category: 'clinic',
    setting: 'clinic',
    costTier: 3,
    availability: 'cities',
    image: 'hba1c-analyzer',
    extraImages: [],
    name: { en: 'HbA1c Test & Analyzer', bn: 'HbA1c টেস্ট ও অ্যানালাইজার' },
    tagline: {
      en: 'Shows your average blood sugar over the last 2–3 months — the main report card for diabetes control.',
      bn: 'গত ২–৩ মাসের রক্তের গড় সুগার দেখায় — ডায়াবেটিস নিয়ন্ত্রণের প্রধান রিপোর্ট কার্ড।',
    },
    whoNeeds: {
      en: 'Everyone with diabetes every 3 months (every 6 months if stable at target), and adults being screened for diabetes.',
      bn: 'ডায়াবেটিস আছে এমন সবার প্রতি ৩ মাসে (লক্ষ্যে স্থিতিশীল থাকলে প্রতি ৬ মাসে), এবং ডায়াবেটিস স্ক্রিনিং করা প্রাপ্তবয়স্কদের।',
    },
    why: [
      { en: 'One test summarises months of control, unaffected by what you ate this morning.', bn: 'একটি টেস্টে কয়েক মাসের নিয়ন্ত্রণের সারাংশ পাওয়া যায়, আজ সকালে কী খেয়েছেন তাতে প্রভাবিত হয় না।' },
      { en: 'Each 1% fall in HbA1c lowers the risk of eye, kidney and nerve complications.', bn: 'HbA1c প্রতি ১% কমলে চোখ, কিডনি ও স্নায়ুর জটিলতার ঝুঁকি কমে।' },
      { en: 'No fasting required.', bn: 'উপবাসের প্রয়োজন নেই।' },
    ],
    howItWorks: {
      en: 'Glucose in the blood sticks permanently to haemoglobin inside red blood cells. Since these cells live about 120 days, the percentage of "sugar-coated" haemoglobin reflects average glucose over the past 2–3 months. Laboratory or point-of-care analysers measure this percentage using HPLC or immunoassay methods.',
      bn: 'রক্তের গ্লুকোজ লোহিত রক্তকণিকার হিমোগ্লোবিনের সাথে স্থায়ীভাবে লেগে যায়। এই কণিকাগুলো প্রায় ১২০ দিন বাঁচে, তাই "সুগার-লেপা" হিমোগ্লোবিনের শতাংশ গত ২–৩ মাসের গড় গ্লুকোজ নির্দেশ করে। ল্যাবরেটরি বা পয়েন্ট-অব-কেয়ার অ্যানালাইজার HPLC বা ইমিউনোঅ্যাসে পদ্ধতিতে এই শতাংশ মাপে।',
    },
    steps: [
      { en: 'No fasting needed; a small vein sample or a fingertip drop (point-of-care) is taken.', bn: 'উপবাস লাগে না; শিরা থেকে সামান্য রক্ত বা আঙুলের এক ফোঁটা (পয়েন্ট-অব-কেয়ার) নেওয়া হয়।' },
      { en: 'Point-of-care analysers give results in about 5–10 minutes; labs report the same or next day.', bn: 'পয়েন্ট-অব-কেয়ার অ্যানালাইজার প্রায় ৫–১০ মিনিটে ফল দেয়; ল্যাব সেদিন বা পরদিন রিপোর্ট দেয়।' },
      { en: 'Keep all HbA1c results in one file to see your trend over years.', bn: 'বছরের পর বছর প্রবণতা দেখতে সব HbA1c রিপোর্ট একটি ফাইলে রাখুন।' },
    ],
    readings: [
      { label: { en: 'Normal', bn: 'স্বাভাবিক' }, value: { en: 'Below 5.7%', bn: '৫.৭%-এর নিচে' } },
      { label: { en: 'Prediabetes', bn: 'প্রিডায়াবেটিস' }, value: { en: '5.7 – 6.4%', bn: '৫.৭ – ৬.৪%' } },
      { label: { en: 'Diabetes (diagnostic)', bn: 'ডায়াবেটিস (নির্ণায়ক)' }, value: { en: '6.5% or higher', bn: '৬.৫% বা তার বেশি' } },
      { label: { en: 'Common treatment goal', bn: 'সাধারণ চিকিৎসা লক্ষ্য' }, value: { en: 'Below 7% for many adults (individualised)', bn: 'অনেক প্রাপ্তবয়স্কের জন্য ৭%-এর নিচে (ব্যক্তিভেদে ভিন্ন)' } },
    ],
    bangladesh: {
      price: { en: 'Lab HbA1c test ≈ ৳600 – 1,500 depending on the centre.', bn: 'ল্যাবে HbA1c টেস্ট সেন্টারভেদে ≈ ৳৬০০ – ১,৫০০।' },
      where: { en: 'Diagnostic centres in every district, BIRDEM and BADAS-affiliated centres, medical college hospitals.', bn: 'প্রতিটি জেলার ডায়াগনস্টিক সেন্টার, বারডেম ও BADAS-সংশ্লিষ্ট সেন্টার, মেডিকেল কলেজ হাসপাতাল।' },
      tips: [
        { en: 'Haemoglobin E trait and thalassaemia are common in Bangladesh and can make some HbA1c methods inaccurate. Tell your doctor if you have them; fructosamine or glucose tests may be used instead.', bn: 'হিমোগ্লোবিন-E ট্রেইট ও থ্যালাসেমিয়া বাংলাদেশে প্রচলিত এবং কিছু HbA1c পদ্ধতিকে ভুল করে দিতে পারে। এগুলো থাকলে ডাক্তারকে জানান; বিকল্প হিসেবে ফ্রুক্টোসামিন বা গ্লুকোজ টেস্ট ব্যবহার হতে পারে।' },
        { en: 'Iron-deficiency anaemia (common in women) and recent blood loss or transfusion also affect results.', bn: 'আয়রন-ঘাটতিজনিত রক্তস্বল্পতা (নারীদের মধ্যে প্রচলিত) এবং সাম্প্রতিক রক্তক্ষরণ বা রক্ত নেওয়াও ফলকে প্রভাবিত করে।' },
        { en: 'Use a laboratory with a standardised (NGSP/IFCC-certified) method when possible.', bn: 'সম্ভব হলে মানসম্মত (NGSP/IFCC-সার্টিফায়েড) পদ্ধতির ল্যাব ব্যবহার করুন।' },
      ],
    },
    mistakes: [
      { en: 'Repeating HbA1c every month — it cannot change meaningfully that fast.', bn: 'প্রতি মাসে HbA1c করা — এত দ্রুত এর অর্থবহ পরিবর্তন হয় না।' },
    ],
    limits: [
      { en: 'Does not show daily highs and lows — still check glucose at home if your doctor advises.', bn: 'দৈনিক ওঠানামা দেখায় না — ডাক্তার বললে বাসায়ও গ্লুকোজ মাপুন।' },
    ],
    videos: [
      { id: 'zRkIIEZgTYE', lang: 'bn', title: 'HbA1c টেস্ট কি, কেনো করা হয় — রিপোর্ট বুঝুন সহজ ভাষায়', channel: 'DIAGNOSTIC ZONE' },
      { id: 'IIyMmg5e2qI', lang: 'en', title: 'A1C Test for Diabetes, Animation', channel: 'Alila Medical Media' },
    ],
    related: ['glucometer', 'lipid-meter', 'cgm'],
  },
];

// Situation-based finder: which devices matter most for which person.
export const DEVICE_FINDER = [
  {
    id: 'type2-tablets',
    label: { en: 'Type 2 diabetes on tablets', bn: 'ট্যাবলেট খাওয়া টাইপ-২ ডায়াবেটিস' },
    essential: ['glucometer', 'bp-monitor', 'weight-scale'],
    useful: ['hba1c-analyzer', 'foot-monofilament', 'smartwatch'],
  },
  {
    id: 'insulin',
    label: { en: 'Diabetes on insulin', bn: 'ইনসুলিন নেওয়া ডায়াবেটিস' },
    essential: ['glucometer', 'insulin-pen', 'insulin-cooler'],
    useful: ['cgm', 'hba1c-analyzer', 'foot-monofilament'],
  },
  {
    id: 'high-bp',
    label: { en: 'High blood pressure', bn: 'উচ্চ রক্তচাপ' },
    essential: ['bp-monitor', 'weight-scale'],
    useful: ['smartwatch', 'lipid-meter'],
  },
  {
    id: 'heart-disease',
    label: { en: 'Heart disease / heart failure', bn: 'হৃদরোগ / হার্ট ফেইলিউর' },
    essential: ['bp-monitor', 'weight-scale', 'pulse-oximeter'],
    useful: ['portable-ecg', 'lipid-meter'],
  },
  {
    id: 'palpitations',
    label: { en: 'Palpitations / irregular heartbeat', bn: 'বুক ধড়ফড় / অনিয়মিত হৃৎস্পন্দন' },
    essential: ['bp-monitor'],
    useful: ['portable-ecg', 'smartwatch', 'pulse-oximeter'],
  },
  {
    id: 'prevention',
    label: { en: 'Family history / prevention', bn: 'পারিবারিক ইতিহাস / প্রতিরোধ' },
    essential: ['weight-scale', 'bp-monitor'],
    useful: ['smartwatch', 'hba1c-analyzer'],
  },
];

export const RED_FLAGS = [
  {
    device: { en: 'Glucose meter', bn: 'গ্লুকোজ মিটার' },
    reading: { en: 'Below 3.9 mmol/L (70 mg/dL)', bn: '৩.৯ mmol/L (৭০ mg/dL)-এর নিচে' },
    action: {
      en: 'Low sugar: take 15 g of fast sugar (e.g. 3 teaspoons of sugar in water or half a glass of juice), recheck after 15 minutes. If confused or unconscious, call 999 — do not give food by mouth.',
      bn: 'সুগার কম: ১৫ গ্রাম দ্রুত শোষণযোগ্য চিনি নিন (যেমন পানিতে ৩ চা-চামচ চিনি বা আধা গ্লাস জুস), ১৫ মিনিট পর আবার মাপুন। বিভ্রান্ত বা অজ্ঞান হলে ৯৯৯-এ কল করুন — মুখে খাবার দেবেন না।',
    },
  },
  {
    device: { en: 'Glucose meter', bn: 'গ্লুকোজ মিটার' },
    reading: { en: 'Above 16.7 mmol/L (300 mg/dL) with vomiting, drowsiness or fast breathing', bn: '১৬.৭ mmol/L (৩০০ mg/dL)-এর বেশি এবং বমি, ঝিমুনি বা দ্রুত শ্বাস' },
    action: { en: 'Possible emergency (DKA/HHS). Go to hospital now.', bn: 'সম্ভাব্য জরুরি অবস্থা (DKA/HHS)। এখনই হাসপাতালে যান।' },
  },
  {
    device: { en: 'BP monitor', bn: 'রক্তচাপ মনিটর' },
    reading: { en: '180/120 mmHg or higher with chest pain, breathlessness, weakness, or speech/vision problems', bn: '১৮০/১২০ mmHg বা বেশি এবং বুকে ব্যথা, শ্বাসকষ্ট, দুর্বলতা বা কথা/দৃষ্টির সমস্যা' },
    action: { en: 'Call 999 or go to the nearest emergency department immediately.', bn: 'অবিলম্বে ৯৯৯-এ কল করুন বা নিকটতম জরুরি বিভাগে যান।' },
  },
  {
    device: { en: 'BP monitor', bn: 'রক্তচাপ মনিটর' },
    reading: { en: '180/120 mmHg or higher without symptoms', bn: 'লক্ষণ ছাড়া ১৮০/১২০ mmHg বা বেশি' },
    action: { en: 'Rest 5 minutes and recheck. If still high, contact your doctor the same day.', bn: '৫ মিনিট বিশ্রাম নিয়ে আবার মাপুন। তখনও বেশি হলে সেদিনই ডাক্তারের সাথে যোগাযোগ করুন।' },
  },
  {
    device: { en: 'Pulse oximeter', bn: 'পালস অক্সিমিটার' },
    reading: { en: 'SpO₂ 92% or lower, or lips turning blue', bn: 'SpO₂ ৯২% বা কম, অথবা ঠোঁট নীল হয়ে যাওয়া' },
    action: { en: 'Seek urgent hospital care.', bn: 'দ্রুত হাসপাতালে চিকিৎসা নিন।' },
  },
  {
    device: { en: 'Any device', bn: 'যেকোনো ডিভাইস' },
    reading: { en: 'Chest pain, face drooping, arm weakness or slurred speech — whatever the device shows', bn: 'বুকে ব্যথা, মুখ বেঁকে যাওয়া, হাত দুর্বল হওয়া বা কথা জড়িয়ে যাওয়া — ডিভাইস যা-ই দেখাক' },
    action: { en: 'Possible heart attack or stroke. Call 999 immediately. Every minute counts.', bn: 'সম্ভাব্য হার্ট অ্যাটাক বা স্ট্রোক। এখনই ৯৯৯-এ কল করুন। প্রতিটি মিনিট গুরুত্বপূর্ণ।' },
  },
];

export const BUYING_CHECKLIST = [
  { en: 'Buy from a registered pharmacy or authorised distributor and keep the cash memo and warranty card.', bn: 'নিবন্ধিত ফার্মেসি বা অনুমোদিত পরিবেশক থেকে কিনুন এবং ক্যাশ মেমো ও ওয়ারেন্টি কার্ড রাখুন।' },
  { en: 'Ask whether the product is legally imported/registered with the Directorate General of Drug Administration (DGDA) where applicable.', bn: 'প্রযোজ্য ক্ষেত্রে পণ্যটি ঔষধ প্রশাসন অধিদপ্তরে (DGDA) বৈধভাবে আমদানি/নিবন্ধিত কিনা জিজ্ঞেস করুন।' },
  { en: 'For BP monitors, choose a clinically validated upper-arm model with the right cuff size.', bn: 'রক্তচাপ মনিটরের ক্ষেত্রে সঠিক কাফ সাইজসহ ক্লিনিক্যালি ভ্যালিডেটেড বাহুর মডেল বেছে নিন।' },
  { en: 'For glucose meters, check the price and local availability of test strips before buying the meter.', bn: 'গ্লুকোজ মিটারের ক্ষেত্রে মিটার কেনার আগে টেস্ট স্ট্রিপের দাম ও স্থানীয় প্রাপ্যতা যাচাই করুন।' },
  { en: 'Prefer devices that run on common batteries (AA/AAA) and/or an adapter for load-shedding.', bn: 'লোডশেডিংয়ের জন্য সাধারণ ব্যাটারি (AA/AAA) এবং/অথবা অ্যাডাপ্টারে চলে এমন ডিভাইস নিন।' },
  { en: 'Look for a Bangla manual or a local service centre for help and repairs.', bn: 'সাহায্য ও মেরামতের জন্য বাংলা ম্যানুয়াল বা স্থানীয় সার্ভিস সেন্টার আছে কিনা দেখুন।' },
  { en: 'Avoid products claiming to "cure" diabetes or measure sugar without any needle.', bn: 'ডায়াবেটিস "সারিয়ে দেয়" বা কোনো সুঁই ছাড়াই সুগার মাপে বলে দাবি করা পণ্য এড়িয়ে চলুন।' },
];

export const CARE_TIPS = [
  { en: 'Store devices and strips in a cool, dry place away from direct sun, kitchen steam and bathroom humidity.', bn: 'ডিভাইস ও স্ট্রিপ সরাসরি রোদ, রান্নাঘরের বাষ্প ও বাথরুমের আর্দ্রতা থেকে দূরে ঠান্ডা, শুকনো জায়গায় রাখুন।' },
  { en: 'Remove batteries if a device will not be used for months, to prevent leakage.', bn: 'কয়েক মাস ব্যবহার না করলে লিক ঠেকাতে ব্যাটারি খুলে রাখুন।' },
  { en: 'Wipe surfaces with a soft cloth; never wash the meter or cuff tubing with water.', bn: 'নরম কাপড় দিয়ে মুছুন; মিটার বা কাফের নল কখনো পানিতে ধোবেন না।' },
  { en: 'Dispose of lancets and needles in a hard, closed plastic bottle and hand it to a clinic or hospital waste bin.', bn: 'ল্যান্সেট ও নিডল শক্ত, বন্ধ প্লাস্টিকের বোতলে রেখে ক্লিনিক বা হাসপাতালের বর্জ্য বিনে জমা দিন।' },
  { en: 'Do not share lancing devices, pens or needles, even within the family.', bn: 'পরিবারের মধ্যেও ল্যান্সিং ডিভাইস, পেন বা নিডল শেয়ার করবেন না।' },
];

export const BD_SUPPORT = [
  { en: 'National health helpline (Shastho Batayon): 16263', bn: 'জাতীয় স্বাস্থ্য বাতায়ন: ১৬২৬৩' },
  { en: 'Emergency services: 999', bn: 'জরুরি সেবা: ৯৯৯' },
  { en: 'Community clinics & Upazila Health Complex NCD corners: free BP and sugar checks', bn: 'কমিউনিটি ক্লিনিক ও উপজেলা স্বাস্থ্য কমপ্লেক্সের NCD কর্নার: বিনামূল্যে রক্তচাপ ও সুগার পরীক্ষা' },
  { en: 'BIRDEM and BADAS-affiliated diabetes centres across districts: diabetes education, foot care and device training', bn: 'জেলায় জেলায় বারডেম ও BADAS-সংশ্লিষ্ট ডায়াবেটিস সেন্টার: ডায়াবেটিস শিক্ষা, পায়ের যত্ন ও ডিভাইস প্রশিক্ষণ' },
];

export function deviceById(id) {
  return HEALTH_DEVICES.find((item) => item.id === id);
}
