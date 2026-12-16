export const SHOW_MOCK_DATA = true;

export const mockCrops = [
  {
    id: 'crop-boro-rice',
    imageKey: 'paddy',
    season: 'rabi',
    en: {
      name: 'Boro Rice (BRRI dhan28 / 29)',
      season: 'Rabi / Winter',
      soil: 'Clay loam and silty loam',
      water: 'High; alternate wetting and drying',
      duration: '140–155 days',
      fertilizer: 'Urea 110 kg, TSP 45 kg, MoP 60 kg per acre',
      tips: 'Use an AWD pipe to save irrigation water while supporting tiller growth.',
    },
    bn: {
      name: 'বোরো ধান (ব্রি ধান২৮ / ২৯)',
      season: 'রবি মৌসুম',
      soil: 'এঁটেল দোআঁশ ও পলি দোআঁশ',
      water: 'বেশি; পর্যায়ক্রমে ভেজানো ও শুকানো',
      duration: '১৪০–১৫৫ দিন',
      fertilizer: 'একর প্রতি ইউরিয়া ১১০ কেজি, টিএসপি ৪৫ কেজি, এমওপি ৬০ কেজি',
      tips: 'এডব্লিউডি পাইপ পদ্ধতিতে সেচ দিলে পানি সাশ্রয় হয় এবং ধানের কুশি বৃদ্ধি পায়।',
    },
  },
  {
    id: 'crop-potato',
    imageKey: 'potato',
    season: 'rabi',
    en: {
      name: 'Potato (Diamant / Cardinal)',
      season: 'Rabi / Winter',
      soil: 'Well-drained sandy loam',
      water: 'Moderate; 4–5 light irrigations',
      duration: '85–95 days',
      fertilizer: 'Urea 100 kg, TSP 80 kg, MoP 100 kg per acre',
      tips: 'Use certified disease-free seed tubers and earth up ridges about 30 days after planting.',
    },
    bn: {
      name: 'আলু (ডায়মন্ড / কার্ডিনাল)',
      season: 'রবি মৌসুম',
      soil: 'বেলে দোআঁশ ও সুনিষ্কাশিত মাটি',
      water: 'মাঝারি; ৪–৫টি হালকা সেচ',
      duration: '৮৫–৯৫ দিন',
      fertilizer: 'একর প্রতি ইউরিয়া ১০০ কেজি, টিএসপি ৮০ কেজি, এমওপি ১০০ কেজি',
      tips: 'প্রত্যয়িত রোগমুক্ত বীজ আলু ব্যবহার করুন এবং রোপণের প্রায় ৩০ দিন পর সারির গোড়ায় মাটি তুলে দিন।',
    },
  },
  {
    id: 'crop-tomato',
    imageKey: 'tomato',
    season: 'rabi',
    en: {
      name: 'Tomato (BARI Tomato-14)',
      season: 'Rabi and early summer',
      soil: 'Fertile loamy soil, pH 6.0–6.8',
      water: 'Moderate; drip irrigation where available',
      duration: '90–110 days',
      fertilizer: 'Compost 4 tons, urea 90 kg, TSP 70 kg per acre',
      tips: 'Stake plants early and prune side shoots below the first flower cluster.',
    },
    bn: {
      name: 'টমেটো (বারি টমেটো-১৪)',
      season: 'রবি ও আগাম গ্রীষ্ম',
      soil: 'উর্বর দোআঁশ মাটি, pH ৬.০–৬.৮',
      water: 'পরিমিত; সম্ভব হলে ড্রিপ সেচ',
      duration: '৯০–১১০ দিন',
      fertilizer: 'একর প্রতি জৈব সার ৪ টন, ইউরিয়া ৯০ কেজি, টিএসপি ৭০ কেজি',
      tips: 'গাছ বড় হওয়ার আগেই খুঁটি দিন এবং প্রথম ফুলের নিচের অপ্রয়োজনীয় ডাল ছাঁটাই করুন।',
    },
  },
  {
    id: 'crop-jute',
    imageKey: 'jute',
    season: 'kharif',
    en: {
      name: 'Tossa Jute (BJRI Tossa Pat-8)',
      season: 'Kharif-1 / pre-monsoon',
      soil: 'Alluvial sandy loam',
      water: 'Rain-fed; clean retting water needed',
      duration: '110–120 days',
      fertilizer: 'Urea 65 kg, TSP 20 kg, MoP 30 kg per acre',
      tips: 'Sow in rows for easier weeding and use ribbon retting for high-grade fibre.',
    },
    bn: {
      name: 'তোষা পাট (বিজেআরআই তোষা পাট-৮)',
      season: 'খরিপ-১ মৌসুম',
      soil: 'পলিযুক্ত বেলে দোআঁশ মাটি',
      water: 'বৃষ্টি নির্ভর; জাগ দেওয়ার জন্য পরিষ্কার পানি',
      duration: '১১০–১২০ দিন',
      fertilizer: 'একর প্রতি ইউরিয়া ৬৫ কেজি, টিএসপি ২০ কেজি, এমওপি ৩০ কেজি',
      tips: 'সারিতে বীজ বপন করলে নিড়ানি দেওয়া সহজ হয় এবং রিবন রেটিংয়ে ভালো আঁশ পাওয়া যায়।',
    },
  },
  {
    id: 'crop-mango',
    imageKey: 'mango',
    season: 'kharif',
    en: {
      name: 'Mango (Himsagar / Amrapali)',
      season: 'Summer / Kharif',
      soil: 'Deep, well-drained loamy soil',
      water: 'Irrigate during pea-stage fruit set',
      duration: 'Perennial orchard',
      fertilizer: 'Compost 20 kg, urea 750 g, TSP 400 g per tree',
      tips: 'Use fruit bags before harvest to reduce insect damage and improve fruit quality.',
    },
    bn: {
      name: 'আম (হিমসাগর / আম্রপালি)',
      season: 'গ্রীষ্ম / খরিপ মৌসুম',
      soil: 'গভীর সুনিষ্কাশিত দোআঁশ মাটি',
      water: 'মটরদানা অবস্থায় ফল ধরার সময় সেচ',
      duration: 'বহুবর্ষজীবী বাগান ফসল',
      fertilizer: 'গাছ প্রতি জৈব সার ২০ কেজি, ইউরিয়া ৭৫০ গ্রাম, টিএসপি ৪০০ গ্রাম',
      tips: 'ফল সংগ্রহের আগে ব্যাগিং করলে পোকামাকড়ের ক্ষতি কমে এবং ফলের মান ভালো থাকে।',
    },
  },
  {
    id: 'crop-chili',
    imageKey: 'chili',
    season: 'year',
    en: {
      name: 'Green Chili (BARI Morich-2)',
      season: 'Year-round',
      soil: 'Well-drained loamy soil',
      water: 'Sensitive to waterlogging',
      duration: '120–150 days',
      fertilizer: 'Urea 85 kg, TSP 65 kg, MoP 55 kg per acre',
      tips: 'Raise beds in wet conditions and use yellow sticky traps to monitor common pests.',
    },
    bn: {
      name: 'কাঁচা মরিচ (বারি মরিচ-২)',
      season: 'বারোমাসি ফসল',
      soil: 'সুনিষ্কাশিত দোআঁশ মাটি',
      water: 'জলাবদ্ধতা সহ্য করতে পারে না',
      duration: '১২০–১৫০ দিন',
      fertilizer: 'একর প্রতি ইউরিয়া ৮৫ কেজি, টিএসপি ৬৫ কেজি, এমওপি ৫৫ কেজি',
      tips: 'ভেজা মৌসুমে উঁচু বেড তৈরি করুন এবং পোকার উপস্থিতি পর্যবেক্ষণে হলুদ আঠালো ফাঁদ ব্যবহার করুন।',
    },
  },
] as const;

export const mockMarketPrices = [
  { id: 'market-rice-fine', category: 'grains', trend: 'up', en: { name: 'BRRI dhan28 Rice (Fine)', hub: 'Naogaon / Karwan Bazar', wholesale: 62, retail: 68, change: '+৳ 2' }, bn: { name: 'ব্রি ধান২৮ চাল (সরু)', hub: 'নওগাঁ / কারওয়ান বাজার', wholesale: 62, retail: 68, change: '+৳ ২' } },
  { id: 'market-rice-coarse', category: 'grains', trend: 'stable', en: { name: 'Swarna Rice (Coarse)', hub: 'Dinajpur Hub', wholesale: 48, retail: 53, change: '0' }, bn: { name: 'স্বর্ণা চাল (মোটা)', hub: 'দিনাজপুর কেন্দ্র', wholesale: 48, retail: 53, change: '০' } },
  { id: 'market-potato', category: 'vegetables', trend: 'down', en: { name: 'Diamant Potato', hub: 'Munshiganj / Bogura', wholesale: 22, retail: 28, change: '-৳ 3' }, bn: { name: 'ডায়মন্ড আলু', hub: 'মুন্সিগঞ্জ / বগুড়া', wholesale: 22, retail: 28, change: '-৳ ৩' } },
  { id: 'market-tomato', category: 'vegetables', trend: 'down', en: { name: 'Ripe Red Tomato', hub: 'Rajshahi / Jashore', wholesale: 30, retail: 40, change: '-৳ 5' }, bn: { name: 'পাকা লাল টমেটো', hub: 'রাজশাহী / যশোর', wholesale: 30, retail: 40, change: '-৳ ৫' } },
  { id: 'market-brinjal', category: 'vegetables', trend: 'up', en: { name: 'Long Purple Brinjal', hub: 'Narsingdi Hub', wholesale: 38, retail: 48, change: '+৳ 4' }, bn: { name: 'লম্বা বেগুন', hub: 'নরসিংদী বাজার', wholesale: 38, retail: 48, change: '+৳ ৪' } },
  { id: 'market-onion', category: 'spices', trend: 'up', en: { name: 'Local Onion', hub: 'Faridpur / Pabna', wholesale: 58, retail: 66, change: '+৳ 3' }, bn: { name: 'দেশি পেঁয়াজ', hub: 'ফরিদপুর / পাবনা', wholesale: 58, retail: 66, change: '+৳ ৩' } },
  { id: 'market-chili', category: 'spices', trend: 'down', en: { name: 'Fresh Green Chili', hub: 'Bogura / Cumilla', wholesale: 65, retail: 80, change: '-৳ 10' }, bn: { name: 'কাঁচা মরিচ', hub: 'বগুড়া / কুমিল্লা', wholesale: 65, retail: 80, change: '-৳ ১০' } },
  { id: 'market-banana', category: 'fruits', trend: 'stable', en: { name: 'Sagor Banana (Dozen)', hub: 'Narsingdi / Tangail', wholesale: 85, retail: 105, change: '0' }, bn: { name: 'সাগর কলা (ডজন)', hub: 'নরসিংদী / টাঙ্গাইল', wholesale: 85, retail: 105, change: '০' } },
] as const;

export const mockGuides = [
  {
    id: 'guide-soil',
    en: { title: 'Soil testing and organic matter', body: 'Test soil pH before each crop season. Add well-decomposed compost before final ploughing to support soil structure and beneficial organisms.' },
    bn: { title: 'মাটি পরীক্ষা ও জৈব সার প্রয়োগ', body: 'প্রতি মৌসুমে ফসল চাষের আগে মাটির পিএইচ পরীক্ষা করুন। শেষ চাষের আগে পচা জৈব সার মিশিয়ে মাটির গঠন ও উপকারী অণুজীব উন্নত করুন।' },
  },
  {
    id: 'guide-seed',
    en: { title: 'Seed germination and treatment', body: 'Check the germination rate of seed before sowing. Follow local extension advice for safe, crop-appropriate seed treatment.' },
    bn: { title: 'বীজের অঙ্কুরোদগম ও শোধন', body: 'বপনের আগে বীজের অঙ্কুরোদগম ক্ষমতা যাচাই করুন। নিরাপদ ও ফসলভিত্তিক বীজ শোধনের জন্য স্থানীয় কৃষি পরামর্শ অনুসরণ করুন।' },
  },
  {
    id: 'guide-water',
    en: { title: 'Save water with careful irrigation', body: 'Check field moisture regularly and avoid unnecessary irrigation after rainfall. Use crop-specific schedules from a local agriculture officer.' },
    bn: { title: 'সঠিক সেচে পানি সাশ্রয়', body: 'নিয়মিত জমির আর্দ্রতা দেখুন এবং বৃষ্টির পর অপ্রয়োজনীয় সেচ দেবেন না। ফসল অনুযায়ী স্থানীয় কৃষি কর্মকর্তার সেচ পরামর্শ নিন।' },
  },
  {
    id: 'guide-ipm',
    en: { title: 'Integrated pest management', body: 'Inspect crops often, identify pests before treatment, protect beneficial insects, and follow product labels and local safety guidance.' },
    bn: { title: 'সমন্বিত বালাই ব্যবস্থাপনা', body: 'নিয়মিত ফসল পর্যবেক্ষণ করুন, ব্যবস্থাপনার আগে পোকা শনাক্ত করুন, উপকারী পোকা রক্ষা করুন এবং পণ্যের নির্দেশনা ও স্থানীয় নিরাপত্তা পরামর্শ মেনে চলুন।' },
  },
] as const;

export const mockNews = [
  {
    id: 'news-subsidy',
    imageKey: 'paddy',
    date: '2026-12-05',
    category: { en: 'Government subsidy', bn: 'সরকারি ভর্তুকি' },
    en: { title: 'Subsidy applications for farm machinery', summary: 'Smallholder cooperatives can ask their local agriculture office about current support for harvesters and solar irrigation equipment.' },
    bn: { title: 'কৃষি যন্ত্রপাতিতে ভর্তুকির আবেদন', summary: 'হারভেস্টার ও সৌর সেচ সরঞ্জামে চলমান সহায়তা সম্পর্কে ক্ষুদ্র কৃষক সমবায় নিজ উপজেলা কৃষি অফিসে খোঁজ নিতে পারেন।' },
  },
  {
    id: 'news-varieties',
    imageKey: 'rice',
    date: '2026-12-02',
    category: { en: 'Crop variety', bn: 'নতুন জাত' },
    en: { title: 'New climate-resilient Boro rice varieties', summary: 'Farmers can check with their local extension office for current recommendations on salt-tolerant and zinc-enriched rice varieties.' },
    bn: { title: 'জলবায়ু সহনশীল নতুন বোরো ধানের জাত', summary: 'লবণাক্ততা সহনশীল ও জিংকসমৃদ্ধ ধানের জাত সম্পর্কে বর্তমান পরামর্শের জন্য স্থানীয় কৃষি সম্প্রসারণ অফিসে যোগাযোগ করুন।' },
  },
  {
    id: 'news-storage',
    imageKey: 'mango',
    date: '2026-11-28',
    category: { en: 'Storage', bn: 'সংরক্ষণ' },
    en: { title: 'Reduce seed losses with careful grain storage', summary: 'Dry seed to its recommended moisture level and store it in a clean, dry, airtight container.' },
    bn: { title: 'যত্নসহকারে শস্য সংরক্ষণে বীজের অপচয় কমান', summary: 'বীজ সুপারিশকৃত আর্দ্রতা পর্যন্ত শুকিয়ে পরিষ্কার, শুকনো ও বায়ুরোধী পাত্রে সংরক্ষণ করুন।' },
  },
] as const;

export const mockDistrictAdvisories = [
  {
    id: 'weather-dhaka',
    district: { en: 'Dhaka', bn: 'ঢাকা' },
    advisory: {
      en: 'Inspect Boro paddy leaves early in the morning when humidity is high.',
      bn: 'আর্দ্রতা বেশি থাকলে সকালে বোরো ধানের পাতা পর্যবেক্ষণ করুন।',
    },
  },
  {
    id: 'weather-bogura',
    district: { en: 'Bogura', bn: 'বগুড়া' },
    advisory: {
      en: 'Monitor potato fields during cool, humid mornings.',
      bn: 'ঠান্ডা ও আর্দ্র সকালে আলুর ক্ষেত পর্যবেক্ষণ করুন।',
    },
  },
  {
    id: 'weather-rajshahi',
    district: { en: 'Rajshahi', bn: 'রাজশাহী' },
    advisory: {
      en: 'Dry weather may suit harvesting winter pulses and wheat.',
      bn: 'শুষ্ক আবহাওয়ায় শীতকালীন ডাল ও গম সংগ্রহ করা যেতে পারে।',
    },
  },
] as const;

export const mockDashboard = {
  farmers: [
    { id: 'sample-farmer-1', name: 'মো. আব্দুল করিম', district: 'বগুড়া', phone: '01712-000001', crop: 'বোরো ধান ও আলু', role: 'কৃষক' },
    { id: 'sample-farmer-2', name: 'মো. রফিকুল ইসলাম', district: 'রাজশাহী', phone: '01819-000002', crop: 'আম ও টমেটো', role: 'মাঠকর্মী' },
  ],
  orders: [
    { id: 'sample-order-1', farmer: 'মো. আব্দুল করিম', item: 'ব্রি ধান২৮ বীজ (২০ কেজি)', total: 1450, status: 'delivered' },
    { id: 'sample-order-2', farmer: 'মো. রফিকুল ইসলাম', item: 'জৈব সার (৫০ কেজি)', total: 1800, status: 'processing' },
  ],
  notifications: [
    { id: 'sample-notification-1', district: 'বগুড়া', priority: 'high', message: 'আর্দ্র আবহাওয়ায় আলুর রোগবালাই পর্যবেক্ষণ করুন।', unread: true },
    { id: 'sample-notification-2', district: 'সকল জেলা', priority: 'normal', message: 'দৈনিক বাজারদর হালনাগাদ করা হয়েছে।', unread: false },
  ],
} as const;
