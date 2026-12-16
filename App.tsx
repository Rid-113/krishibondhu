import { StatusBar } from 'expo-status-bar';
import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { ComponentRef } from 'react';
import {
  ActivityIndicator,
  Image,
  ImageBackground,
  Linking,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import type { ImageSourcePropType, ImageStyle } from 'react-native';
import { apiUrl, supabase, isConfigured } from './src/supabase';
import { Badge, Button, Card, EmptyState, Input, ToastMessage } from './src/components/ui';
import { mockCrops, mockDistrictAdvisories, mockGuides, mockMarketPrices, mockNews, SHOW_MOCK_DATA } from './src/mockData';
import { theme } from './src/theme';
import { checkPasswordStrength, normalizeAuthIdentity, normalizeEmail } from './src/validation';

const brandMark = require('./assets/brand-mark.png');

type Language = 'en' | 'bn';
type Section = 'landing' | 'login' | 'downloads' | 'home' | 'crops' | 'weather' | 'prices' | 'news' | 'guide' | 'scan' | 'profile' | 'admin';
type DashboardSection = Exclude<Section, 'landing' | 'login' | 'downloads'>;
type NewsItem = { id: string; title: string; body: string; category: string };
type CropRecord = { id: string; name_en: string; name_bn: string; season: string | null; guidance_en: string; guidance_bn: string };
type GuideRecord = { id: string; title_en: string; title_bn: string; body_en: string; body_bn: string; category: string };
type CropCardData = {
  id: string;
  name: string;
  season: string;
  seasonKey: string;
  description: string;
  searchText: string;
  details: { label: string; value: string }[];
  imageKey: string;
};
type UserItem = { id: string; email: string; phone: string; fullName: string; role: string };
type PriceItem = { id: string; crop_name: string; market_name: string; price: number; unit: string; currency: string; recorded_at: string };

const farmFieldImage = require('./assets/images/farm-field.jpg');
const cropImages: Record<string, ImageSourcePropType> = {
  paddy: require('./assets/images/paddy.jpg'),
  rice: require('./assets/images/paddy.jpg'),
  potato: require('./assets/images/potato.jpg'),
  tomato: require('./assets/images/tomato.jpg'),
  jute: require('./assets/images/farm-field.jpg'),
  mango: require('./assets/images/mango.jpg'),
  chili: require('./assets/images/chili.jpg'),
};

const copy = {
  en: {
    tagline: 'Your trusted farming companion',
    home: 'Home', crops: 'Crops', weather: 'Weather', prices: 'Market', news: 'News', guide: 'Farmer guide', scan: 'AI scan',
    welcome: 'Good farming starts with good information.',
    intro: 'Crop advice, local weather and market updates - all in one place.',
    quick: 'Explore Krishibondhu', cropsTitle: 'Crop information', weatherTitle: 'Weather update',
    marketTitle: 'Daily market prices', newsTitle: 'Agriculture news', guideTitle: 'Farmer guide',
    scanTitle: 'AI crop health check', scanIntro: 'Upload a clear photo of an affected leaf for a preliminary AI assessment.',
    choose: 'Choose a photo', analyze: 'Analyze photo', analyzing: 'Checking your crop…',
    disclaimer: 'AI results are advisory, not a confirmed diagnosis. Consult a local agriculture officer before treatment.',
    location: 'Dhaka, Bangladesh', weatherDescription: 'Live conditions unavailable',
    signIn: 'Sign in', signUp: 'Create account', email: 'Email or phone number', password: 'Password', fullName: 'Full name',
    submitLogin: 'Sign in', submitSignup: 'Register', haveAccount: 'Already registered? Sign in', needAccount: 'New here? Create an account',
    invalidEmailPhone: 'Enter a valid email/phone no.',
    invalidEmail: 'Enter a valid email address.',
    passwordRequired: 'Enter your password.',
    passwordStrengthError: 'Password must be at least 8 characters and include 1 uppercase letter, 1 lowercase letter, and 1 special character.',
    passwordTooLong: 'Password must not exceed 72 characters.',
    passwordRuleLength: '8+ characters',
    passwordRuleUppercase: '1 uppercase letter',
    passwordRuleLowercase: '1 lowercase letter',
    passwordRuleSpecial: '1 special character',
    showPassword: 'Show',
    hidePassword: 'Hide',
    loginFailure: 'Email/phone or password is incorrect.',
    nameRequired: 'Enter your full name.',
    emailConfirmation: 'Check your email to confirm your account.',
    phoneConfirmation: 'We sent an SMS code. Enter it below to verify your phone number.',
    otp: '6-digit SMS code',
    invalidOtp: 'Enter the 6-digit code from the SMS.',
    verifyPhone: 'Verify phone',
    resendCode: 'Resend code',
    codeResent: 'A new SMS code has been sent.',
    contactUnavailable: 'No email or phone listed',
    signOut: 'Sign out', loginRequired: 'Sign in to access your personalized farming dashboard.', admin: 'Admin', deleteNews: 'Delete news',
    dashboard: 'Admin dashboard', users: 'Registered users', addUser: 'Add user', deleteUser: 'Delete',
    newUserEmail: 'New user email', newUserPassword: 'Temporary password', addNews: 'Publish news', newsTitlePlaceholder: 'News title', newsBodyPlaceholder: 'News details',
    priceCrop: 'Crop / product', priceMarket: 'Market name', priceValue: 'Price (BDT)', addPrice: 'Add market price', deletePrice: 'Delete rate',
    save: 'Publish', loading: 'Loading…', emptyNews: 'No published updates yet.', configuration: 'Connect Supabase to enable accounts and shared data.',
    saved: 'Published successfully.', userAdded: 'User invitation sent.', error: 'Something went wrong. Please try again.',
    noAI: 'AI detector is not configured. Add GEMINI_API_KEY to your Vercel project settings.',
    noResult: 'Your crop assessment will appear here.',
    downloadTitle: 'Get Krishibondhu for Android',
    downloadIntro: 'Choose the version that works best for you.',
    expoOption: 'Option 1 · Expo Android app',
    expoDescription: 'Install the Expo-built Android app.',
    expoDownload: 'Download Expo app',
    apkOption: 'Option 2 · Kotlin APK',
    apkDescription: 'Install the standalone Android app.',
    apkDownload: 'Download APK',
    downloadNotReady: 'Download link will be available after the app build is published.',
    downloadCta: 'Download app',
    backHome: 'Back to home',
    loginIntro: 'Sign in to your Krishibondhu account to access your farming dashboard.',
    landingEyebrow: 'A SMARTER WAY TO FARM',
    landingTitle: 'Smarter farming. Healthier crops. Fairer harvests.',
    landingIntro: 'Get practical crop guidance, live weather, market prices, and trusted agricultural updates for every season.',
    navDetector: 'AI detector',
    navCrops: 'Crop guide',
    navWeather: 'Weather',
    navMarket: 'Market prices',
    navGuideNews: 'Guides & news',
    detectorEyebrow: 'PLANT HEALTH, WITH CARE',
    cropsEyebrow: 'BANGLADESH CROP ENCYCLOPEDIA',
    cropsIntro: 'Seasonal growing information, soil guidance, irrigation notes, and practical crop-care tips.',
    cropSearchPlaceholder: 'Search crops',
    allSeasons: 'All seasons',
    rabiSeason: 'Rabi / winter',
    kharifSeason: 'Kharif',
    yearRoundSeason: 'Year-round',
    cropSoil: 'Soil',
    cropWater: 'Water',
    cropDuration: 'Growing period',
    cropFertilizer: 'Fertilizer guide',
    cropTips: 'Practical tip',
    noCrops: 'No crop guides match this search.',
    weatherEyebrow: 'LOCAL WEATHER, PRACTICAL ADVICE',
    currentConditions: 'Live conditions',
    sampleAdvisoryTitle: 'General field reminders',
    sampleAdvisoryNote: 'These crop-care notes are general examples, not a local weather forecast.',
    marketEyebrow: 'MARKET INFORMATION',
    marketIntro: 'Administrator-submitted rates are shown first. Illustrative reference prices follow separately.',
    allCategories: 'All crops',
    grainsCategory: 'Grains & rice',
    vegetablesCategory: 'Vegetables',
    spicesCategory: 'Spices',
    fruitsCategory: 'Fruits',
    marketSearchPlaceholder: 'Filter by crop or market',
    marketCommodity: 'Crop / commodity',
    marketHub: 'Market hub',
    marketWholesale: 'Wholesale',
    marketRetail: 'Retail',
    marketTrend: '24h trend',
    liveAdminRate: 'Admin-submitted',
    sampleRatesTitle: 'Illustrative sample prices',
    sampleRatesNote: 'Sample values only — not live market quotes. Confirm today’s rate locally.',
    noMarketRows: 'No market rates match this search.',
    guidesEyebrow: 'PRACTICAL FARMING',
    guidesIntro: 'Straightforward steps for soil health, seed, water management, and integrated pest control.',
    newsEyebrow: 'AGRICULTURE UPDATES',
    newsIntro: 'Farmer information and announcements, with real published updates shown first.',
    sampleContent: 'Illustrative examples',
    cropGuidesFromDatabase: 'Crop information provided by Krishibondhu · Supabase',
    riceCrop: 'Rice',
    tomatoCrop: 'Tomato',
    potatoCrop: 'Potato',
    weatherLive: 'Live',
    weatherUnavailable: 'Unavailable',
    noNews: 'No published updates yet.',
    noGuides: 'No guides match this search.',
    viewDetails: 'Read more',
    cultivationGuide: 'Cultivation guides',
    currentWeatherByOpenMeteo: 'Live weather · Open-Meteo',
    featuresTitle: 'Everything a farmer needs, in one place',
    featuresIntro: 'Practical tools and trusted information, designed for farmers in Bangladesh.',
    aiFeatureTitle: 'AI crop health check',
    aiFeatureBody: 'Upload a crop photo to get a preliminary AI assessment of visible symptoms, possible causes, and safe next steps.',
    cropFeatureTitle: 'Crop information',
    cropFeatureBody: 'Find practical growing guidance for rice and other crops, from healthy seedlings to seasonal crop care.',
    weatherFeatureTitle: 'Local weather updates',
    weatherFeatureBody: 'Check current weather conditions for Dhaka to help plan field work and irrigation.',
    priceFeatureTitle: 'Daily market prices',
    priceFeatureBody: 'See market rates shared by administrators. Confirm rates with your local market before selling.',
    newsFeatureTitle: 'Agriculture news',
    newsFeatureBody: 'Read practical announcements and informational updates shared for farmers.',
    guideFeatureTitle: 'Farmer guide',
    guideFeatureBody: 'Learn about soil, seed, water management, and integrated pest management with clear, practical advice.',
    bilingualTitle: 'Made for Bangla and English',
    bilingualBody: 'Switch languages any time. Krishibondhu is designed to make useful farming information easier to understand.',
    landingCta: 'Start with Krishibondhu',
    communityTitle: 'Farmer community',
    communityBody: 'Explore clear guides and shared updates to learn from useful local knowledge.',
    overview: 'Overview',
    marketTrends: 'Market snapshot',
    recentActivity: 'Recent updates',
    noRecentActivity: 'New agriculture updates will appear here.',
    scanPrompt: 'Take a photo or upload an affected leaf for a first look.',
    scanAction: 'Start crop scan',
    healthCheckTitle: 'Crop health assessment',
    noAssessment: 'No scan yet. Your crop assessment will appear here after a photo check.',
    soilTitle: 'Soil and fertilizer guidance',
    soilBody: 'Start with a soil test and use crop-specific recommendations from a local agriculture officer.',
    profile: 'Profile',
    adminOverview: 'Overview',
    userManagement: 'User management',
    activeFarmers: 'Registered farmers',
    publishedUpdates: 'Published updates',
    marketListings: 'Market listings',
    adminWelcome: 'Manage Krishibondhu content and farmer accounts.',
  },
  bn: {
    tagline: 'আপনার বিশ্বস্ত কৃষি সহায়ক',
    home: 'হোম', crops: 'ফসল', weather: 'আবহাওয়া', prices: 'বাজার', news: 'খবর', guide: 'কৃষি নির্দেশিকা', scan: 'এআই পরীক্ষা',
    welcome: 'ভালো কৃষির শুরু সঠিক তথ্য দিয়ে।',
    intro: 'ফসলের পরামর্শ, স্থানীয় আবহাওয়া ও বাজারের খবর—সব একসাথে।',
    quick: 'কৃষিবন্ধু দেখুন', cropsTitle: 'ফসলের তথ্য', weatherTitle: 'আবহাওয়ার খবর',
    marketTitle: 'দৈনিক বাজারদর', newsTitle: 'কৃষি সংবাদ', guideTitle: 'কৃষি নির্দেশিকা',
    scanTitle: 'এআই ফসল স্বাস্থ্য পরীক্ষা', scanIntro: 'আক্রান্ত পাতার পরিষ্কার ছবি দিয়ে প্রাথমিক এআই মূল্যায়ন পান।',
    choose: 'ছবি নির্বাচন করুন', analyze: 'ছবি পরীক্ষা করুন', analyzing: 'ফসল পরীক্ষা হচ্ছে…',
    disclaimer: 'এআই ফলাফল পরামর্শমাত্র, নিশ্চিত রোগ নির্ণয় নয়। চিকিৎসার আগে স্থানীয় কৃষি কর্মকর্তার পরামর্শ নিন।',
    location: 'ঢাকা, বাংলাদেশ', weatherDescription: 'লাইভ আবহাওয়ার তথ্য পাওয়া যাচ্ছে না',
    signIn: 'লগইন', signUp: 'অ্যাকাউন্ট খুলুন', email: 'ইমেইল অথবা মোবাইল নম্বর', password: 'পাসওয়ার্ড', fullName: 'পূর্ণ নাম',
    submitLogin: 'লগইন করুন', submitSignup: 'নিবন্ধন করুন', haveAccount: 'আগে নিবন্ধন করেছেন? লগইন করুন', needAccount: 'নতুন? অ্যাকাউন্ট খুলুন',
    invalidEmailPhone: 'সঠিক ইমেইল/ফোন নম্বর লিখুন।',
    invalidEmail: 'সঠিক ইমেইল ঠিকানা লিখুন।',
    passwordRequired: 'পাসওয়ার্ড লিখুন।',
    passwordStrengthError: 'পাসওয়ার্ডে কমপক্ষে ৮টি অক্ষর, ১টি বড় হাতের অক্ষর, ১টি ছোট হাতের অক্ষর এবং ১টি বিশেষ চিহ্ন থাকতে হবে।',
    passwordTooLong: 'পাসওয়ার্ড ৭২ অক্ষরের বেশি হতে পারবে না।',
    passwordRuleLength: 'কমপক্ষে ৮টি অক্ষর',
    passwordRuleUppercase: '১টি বড় হাতের অক্ষর',
    passwordRuleLowercase: '১টি ছোট হাতের অক্ষর',
    passwordRuleSpecial: '১টি বিশেষ চিহ্ন',
    showPassword: 'দেখুন',
    hidePassword: 'লুকান',
    loginFailure: 'ইমেইল/ফোন অথবা পাসওয়ার্ড সঠিক নয়।',
    nameRequired: 'আপনার পূর্ণ নাম লিখুন।',
    emailConfirmation: 'অ্যাকাউন্ট নিশ্চিত করতে ইমেইল দেখুন।',
    phoneConfirmation: 'এসএমএসে পাঠানো কোড দিয়ে মোবাইল নম্বর নিশ্চিত করুন।',
    otp: '৬ সংখ্যার এসএমএস কোড',
    invalidOtp: 'এসএমএসে পাওয়া ৬ সংখ্যার কোডটি লিখুন।',
    verifyPhone: 'মোবাইল নম্বর যাচাই',
    resendCode: 'কোড আবার পাঠান',
    codeResent: 'নতুন এসএমএস কোড পাঠানো হয়েছে।',
    contactUnavailable: 'ইমেইল বা মোবাইল নম্বর দেওয়া নেই',
    signOut: 'লগআউট', loginRequired: 'আপনার কৃষি ড্যাশবোর্ড দেখতে লগইন করুন।', admin: 'অ্যাডমিন', deleteNews: 'খবর মুছুন',
    dashboard: 'অ্যাডমিন ড্যাশবোর্ড', users: 'নিবন্ধিত ব্যবহারকারী', addUser: 'ব্যবহারকারী যোগ', deleteUser: 'মুছুন',
    newUserEmail: 'নতুন ব্যবহারকারীর ইমেইল', newUserPassword: 'অস্থায়ী পাসওয়ার্ড', addNews: 'খবর প্রকাশ', newsTitlePlaceholder: 'খবরের শিরোনাম', newsBodyPlaceholder: 'খবরের বিস্তারিত',
    priceCrop: 'ফসল / পণ্য', priceMarket: 'বাজারের নাম', priceValue: 'দাম (টাকা)', addPrice: 'বাজারদর যোগ', deletePrice: 'দর মুছুন',
    save: 'প্রকাশ করুন', loading: 'লোড হচ্ছে…', emptyNews: 'এখনও কোনো খবর প্রকাশিত হয়নি।', configuration: 'অ্যাকাউন্ট ও শেয়ার করা তথ্য চালু করতে Supabase সংযুক্ত করুন।',
    saved: 'সফলভাবে প্রকাশিত হয়েছে।', userAdded: 'ব্যবহারকারীর আমন্ত্রণ পাঠানো হয়েছে।', error: 'সমস্যা হয়েছে। আবার চেষ্টা করুন।',
    noAI: 'এআই পরীক্ষক কনফিগার করা নেই। Vercel সেটিংসে GEMINI_API_KEY যোগ করুন।',
    noResult: 'ফসলের পরীক্ষার ফলাফল এখানে দেখা যাবে।',
    downloadTitle: 'অ্যান্ড্রয়েডে কৃষিবন্ধু নিন',
    downloadIntro: 'আপনার পছন্দের সংস্করণটি নির্বাচন করুন।',
    expoOption: 'বিকল্প ১ · এক্সপো অ্যান্ড্রয়েড অ্যাপ',
    expoDescription: 'এক্সপো দিয়ে তৈরি অ্যান্ড্রয়েড অ্যাপ ইনস্টল করুন।',
    expoDownload: 'এক্সপো অ্যাপ ডাউনলোড',
    apkOption: 'বিকল্প ২ · কটলিন APK',
    apkDescription: 'স্বতন্ত্র অ্যান্ড্রয়েড অ্যাপ ইনস্টল করুন।',
    apkDownload: 'APK ডাউনলোড',
    downloadNotReady: 'অ্যাপ বিল্ড প্রকাশিত হলে ডাউনলোড লিংক পাওয়া যাবে।',
    downloadCta: 'অ্যাপ ডাউনলোড',
    backHome: 'হোমে ফিরে যান',
    loginIntro: 'আপনার কৃষি ড্যাশবোর্ড দেখতে কৃষিবন্ধু অ্যাকাউন্টে লগইন করুন।',
    landingEyebrow: 'স্মার্ট কৃষির নতুন সঙ্গী',
    landingTitle: 'স্মার্ট চাষ। সুস্থ ফসল। ন্যায্য বাজারদর।',
    landingIntro: 'প্রতিটি মৌসুমে ফসলের পরামর্শ, লাইভ আবহাওয়া, বাজারদর এবং নির্ভরযোগ্য কৃষি তথ্য পান।',
    navDetector: 'এআই পরীক্ষা',
    navCrops: 'ফসলের তথ্য',
    navWeather: 'আবহাওয়া',
    navMarket: 'বাজারদর',
    navGuideNews: 'নির্দেশিকা ও খবর',
    detectorEyebrow: 'যত্নসহকারে ফসলের স্বাস্থ্য',
    cropsEyebrow: 'বাংলাদেশের ফসল তথ্যভাণ্ডার',
    cropsIntro: 'মৌসুমি চাষ, মাটি, সেচ ও ফসলের যত্ন সম্পর্কে ব্যবহারিক তথ্য।',
    cropSearchPlaceholder: 'ফসল খুঁজুন',
    allSeasons: 'সব মৌসুম',
    rabiSeason: 'রবি / শীতকাল',
    kharifSeason: 'খরিফ',
    yearRoundSeason: 'বারোমাসি',
    cropSoil: 'মাটি',
    cropWater: 'পানি',
    cropDuration: 'চাষের সময়',
    cropFertilizer: 'সারের নির্দেশনা',
    cropTips: 'ব্যবহারিক পরামর্শ',
    noCrops: 'এই অনুসন্ধানে কোনো ফসলের তথ্য নেই।',
    weatherEyebrow: 'স্থানীয় আবহাওয়া ও কৃষি পরামর্শ',
    currentConditions: 'লাইভ আবহাওয়া',
    sampleAdvisoryTitle: 'সাধারণ মাঠের পরামর্শ',
    sampleAdvisoryNote: 'এগুলো সাধারণ ফসল পরিচর্যার উদাহরণ, স্থানীয় আবহাওয়ার পূর্বাভাস নয়।',
    marketEyebrow: 'কৃষি বাজারের তথ্য',
    marketIntro: 'প্রশাসকের দেওয়া দর আগে দেখানো হয়। এরপর উদাহরণমূলক দর আলাদা করে দেখানো হয়।',
    allCategories: 'সব ফসল',
    grainsCategory: 'শস্য ও চাল',
    vegetablesCategory: 'সবজি',
    spicesCategory: 'মসলা',
    fruitsCategory: 'ফল',
    marketSearchPlaceholder: 'ফসল বা বাজার খুঁজুন',
    marketCommodity: 'ফসল / পণ্য',
    marketHub: 'বাজার কেন্দ্র',
    marketWholesale: 'পাইকারি',
    marketRetail: 'খুচরা',
    marketTrend: '২৪ ঘণ্টার পরিবর্তন',
    liveAdminRate: 'প্রশাসক-প্রদত্ত',
    sampleRatesTitle: 'উদাহরণমূলক বাজারদর',
    sampleRatesNote: 'শুধু নমুনা দর—লাইভ বাজারদর নয়। স্থানীয় বাজার থেকে আজকের দর নিশ্চিত করুন।',
    noMarketRows: 'এই অনুসন্ধানে কোনো বাজারদর নেই।',
    guidesEyebrow: 'ব্যবহারিক কৃষি পরামর্শ',
    guidesIntro: 'মাটির স্বাস্থ্য, বীজ, পানি ও সমন্বিত বালাই ব্যবস্থাপনার সহজ নির্দেশনা।',
    newsEyebrow: 'কৃষি সংবাদ ও আপডেট',
    newsIntro: 'কৃষকদের তথ্য ও ঘোষণা—প্রকৃত প্রকাশিত খবর আগে দেখানো হয়।',
    sampleContent: 'নমুনা উদাহরণ',
    cropGuidesFromDatabase: 'কৃষিবন্ধুর ফসলের তথ্য · Supabase',
    riceCrop: 'ধান',
    tomatoCrop: 'টমেটো',
    potatoCrop: 'আলু',
    weatherLive: 'লাইভ',
    weatherUnavailable: 'তথ্য পাওয়া যাচ্ছে না',
    noNews: 'এখনও কোনো প্রকাশিত আপডেট নেই।',
    noGuides: 'এই অনুসন্ধানে কোনো নির্দেশিকা নেই।',
    viewDetails: 'বিস্তারিত পড়ুন',
    cultivationGuide: 'চাষাবাদের নির্দেশিকা',
    currentWeatherByOpenMeteo: 'লাইভ আবহাওয়া · Open-Meteo',
    featuresTitle: 'কৃষকের প্রয়োজনীয় সবকিছু, এক জায়গায়',
    featuresIntro: 'বাংলাদেশের কৃষকদের জন্য ব্যবহারিক সরঞ্জাম ও দরকারি তথ্য।',
    aiFeatureTitle: 'এআই ফসল স্বাস্থ্য পরীক্ষা',
    aiFeatureBody: 'ফসলের ছবি দিয়ে দৃশ্যমান লক্ষণ, সম্ভাব্য কারণ ও নিরাপদ পরবর্তী পদক্ষেপ সম্পর্কে প্রাথমিক এআই মূল্যায়ন পান।',
    cropFeatureTitle: 'ফসলের তথ্য',
    cropFeatureBody: 'সুস্থ চারা থেকে মৌসুমি পরিচর্যা পর্যন্ত ধান ও অন্যান্য ফসলের ব্যবহারিক নির্দেশনা দেখুন।',
    weatherFeatureTitle: 'স্থানীয় আবহাওয়ার খবর',
    weatherFeatureBody: 'মাঠের কাজ ও সেচ পরিকল্পনায় ঢাকার বর্তমান আবহাওয়া দেখুন।',
    priceFeatureTitle: 'দৈনিক বাজারদর',
    priceFeatureBody: 'অ্যাডমিনদের দেওয়া বাজারদর দেখুন। বিক্রির আগে স্থানীয় বাজারে দর নিশ্চিত করুন।',
    newsFeatureTitle: 'কৃষি সংবাদ',
    newsFeatureBody: 'কৃষকদের জন্য ব্যবহারিক ঘোষণা ও তথ্যভিত্তিক আপডেট পড়ুন।',
    guideFeatureTitle: 'কৃষি নির্দেশিকা',
    guideFeatureBody: 'মাটি, বীজ, পানি ব্যবস্থাপনা ও সমন্বিত বালাই ব্যবস্থাপনা সম্পর্কে সহজ ব্যবহারিক পরামর্শ পান।',
    bilingualTitle: 'বাংলা ও ইংরেজিতে ব্যবহার করুন',
    bilingualBody: 'যেকোনো সময় ভাষা বদলান। কৃষিবন্ধু কৃষি তথ্য সহজে বোঝার জন্য তৈরি।',
    landingCta: 'কৃষিবন্ধু দিয়ে শুরু করুন',
    communityTitle: 'কৃষক কমিউনিটি',
    communityBody: 'স্থানীয় অভিজ্ঞতা থেকে শিখতে সহজ নির্দেশিকা ও তথ্যভিত্তিক আপডেট দেখুন।',
    overview: 'সংক্ষিপ্ত তথ্য',
    marketTrends: 'বাজারের অবস্থা',
    recentActivity: 'সাম্প্রতিক আপডেট',
    noRecentActivity: 'নতুন কৃষি আপডেট এখানে দেখা যাবে।',
    scanPrompt: 'প্রাথমিক পর্যবেক্ষণের জন্য আক্রান্ত পাতার ছবি তুলুন বা আপলোড করুন।',
    scanAction: 'ফসল পরীক্ষা শুরু করুন',
    healthCheckTitle: 'ফসলের স্বাস্থ্য মূল্যায়ন',
    noAssessment: 'এখনও পরীক্ষা করা হয়নি। ছবি পরীক্ষা করলে ফলাফল এখানে দেখা যাবে।',
    soilTitle: 'মাটি ও সার ব্যবস্থাপনা',
    soilBody: 'মাটি পরীক্ষা দিয়ে শুরু করুন এবং স্থানীয় কৃষি কর্মকর্তার ফসলভিত্তিক পরামর্শ অনুসরণ করুন।',
    profile: 'প্রোফাইল',
    adminOverview: 'সংক্ষিপ্ত তথ্য',
    userManagement: 'ব্যবহারকারী পরিচালনা',
    activeFarmers: 'নিবন্ধিত কৃষক',
    publishedUpdates: 'প্রকাশিত আপডেট',
    marketListings: 'বাজার তালিকা',
    adminWelcome: 'কৃষিবন্ধুর তথ্য ও কৃষক অ্যাকাউন্ট পরিচালনা করুন।',
  },
} as const;

const sectionIcons: Record<DashboardSection, string> = {
  home: '⌂',
  crops: '🌾',
  weather: '☼',
  prices: '▤',
  news: '▧',
  guide: '♧',
  scan: '⌗',
  profile: '♙',
  admin: '▦',
};

const expoAndroidUrl = process.env.EXPO_PUBLIC_EXPO_ANDROID_URL;
const nativeAndroidUrl = process.env.EXPO_PUBLIC_NATIVE_ANDROID_URL;

function getInitialSection(): Section {
  if (Platform.OS === 'web' && window.location.pathname.replace(/\/+$/, '') === '/admin') return 'login';
  return 'landing';
}

export default function App() {
  const [language, setLanguage] = useState<Language>('en');
  const [section, setSection] = useState<Section>(getInitialSection);
  const [contact, setContact] = useState('');
  const [contactTouched, setContactTouched] = useState(false);
  const [password, setPassword] = useState('');
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [phoneToVerify, setPhoneToVerify] = useState<string | null>(null);
  const [otp, setOtp] = useState('');
  const [fullName, setFullName] = useState('');
  const [signingUp, setSigningUp] = useState(false);
  const [newUserEmailTouched, setNewUserEmailTouched] = useState(false);
  const [newUserPasswordTouched, setNewUserPasswordTouched] = useState(false);
  const [newUserPasswordVisible, setNewUserPasswordVisible] = useState(false);
  const [adminSection, setAdminSection] = useState<'overview' | 'users' | 'news' | 'market'>('overview');
  const [session, setSession] = useState<any>(null);
  const [role, setRole] = useState('farmer');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [news, setNews] = useState<NewsItem[]>([]);
  const [crops, setCrops] = useState<CropRecord[]>([]);
  const [farmerGuides, setFarmerGuides] = useState<GuideRecord[]>([]);
  const [users, setUsers] = useState<UserItem[]>([]);
  const [marketPrices, setMarketPrices] = useState<PriceItem[]>([]);
  const [cropSearch, setCropSearch] = useState('');
  const [cropSeason, setCropSeason] = useState('all');
  const [marketSearch, setMarketSearch] = useState('');
  const [marketCategory, setMarketCategory] = useState('all');
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [priceCrop, setPriceCrop] = useState('');
  const [priceMarket, setPriceMarket] = useState('');
  const [priceValue, setPriceValue] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [photoBase64, setPhotoBase64] = useState<string | null>(null);
  const [photoMimeType, setPhotoMimeType] = useState('image/jpeg');
  const [assessment, setAssessment] = useState('');
  const [weather, setWeather] = useState<{ temperature: number; description: string } | null>(null);
  const contactInputRef = useRef<ComponentRef<typeof TextInput> | null>(null);
  const passwordInputRef = useRef<ComponentRef<typeof TextInput> | null>(null);
  const fullNameInputRef = useRef<ComponentRef<typeof TextInput> | null>(null);
  const newUserEmailInputRef = useRef<ComponentRef<typeof TextInput> | null>(null);
  const newUserPasswordInputRef = useRef<ComponentRef<typeof TextInput> | null>(null);
  const contentScrollRef = useRef<ComponentRef<typeof ScrollView> | null>(null);
  const contentContainerRef = useRef<ComponentRef<typeof View> | null>(null);
  const contentSectionRefs = useRef<Record<string, ComponentRef<typeof View> | null>>({});
  const t = copy[language];
  const { width: viewportWidth } = useWindowDimensions();
  const isMobile = Platform.OS !== 'web' || viewportWidth < 760;
  const isAdmin = role === 'admin';
  const contactIdentity = normalizeAuthIdentity(contact);
  const contactError = contactTouched && !contactIdentity ? t.invalidEmailPhone : '';
  const passwordRules = checkPasswordStrength(password);
  const passwordError = passwordTouched
    ? signingUp
      ? !passwordRules.maxLength ? t.passwordTooLong : !passwordRules.valid ? t.passwordStrengthError : ''
      : !password ? t.passwordRequired : ''
    : '';
  const newUserEmailError = newUserEmailTouched && !normalizeEmail(newUserEmail) ? t.invalidEmail : '';
  const newUserPasswordRules = checkPasswordStrength(newUserPassword);
  const newUserPasswordError = newUserPasswordTouched
    ? !newUserPasswordRules.maxLength ? t.passwordTooLong : !newUserPasswordRules.valid ? t.passwordStrengthError : ''
    : '';
  const actualCropCards: CropCardData[] = crops.map((item) => ({
      id: item.id,
      name: language === 'bn' ? item.name_bn : item.name_en,
      season: localizedSeason(item.season, language),
      seasonKey: /rabi|winter/i.test(item.season ?? '') ? 'rabi' : /kharif|aman/i.test(item.season ?? '') ? 'kharif' : 'year',
      description: language === 'bn' ? item.guidance_bn : item.guidance_en,
      searchText: `${item.name_en} ${item.name_bn} ${item.guidance_en} ${item.guidance_bn}`,
      details: [],
      imageKey: '',
    }));
  const exampleCropCards: CropCardData[] = SHOW_MOCK_DATA ? mockCrops.map((item) => ({
      id: item.id,
      name: item[language].name,
      season: item[language].season,
      seasonKey: item.season,
      description: item[language].tips,
      searchText: `${item.en.name} ${item.bn.name} ${item.en.tips} ${item.bn.tips}`,
      details: [
        { label: t.cropSoil, value: item[language].soil },
        { label: t.cropWater, value: item[language].water },
        { label: t.cropDuration, value: item[language].duration },
        { label: t.cropFertilizer, value: item[language].fertilizer },
      ],
      imageKey: item.imageKey,
    })) : [];
  const cropMatchesFilters = (item: CropCardData) => {
    const matchesSearch = `${item.name} ${item.description} ${item.searchText}`.toLocaleLowerCase().includes(cropSearch.trim().toLocaleLowerCase());
    return matchesSearch && (cropSeason === 'all' || item.seasonKey === cropSeason);
  };
  const filteredActualCrops = actualCropCards.filter(cropMatchesFilters);
  const filteredExampleCrops = exampleCropCards.filter(cropMatchesFilters);
  const realMarketRows = marketPrices.filter((item) => {
    const matchesSearch = `${item.crop_name} ${item.market_name}`.toLocaleLowerCase().includes(marketSearch.trim().toLocaleLowerCase());
    const matchesCategory = marketCategory === 'all' || marketCategoryFor(item.crop_name) === marketCategory;
    return matchesSearch && matchesCategory;
  });
  const sampleMarketRows = (SHOW_MOCK_DATA ? mockMarketPrices : []).filter((item) =>
    (marketCategory === 'all' || item.category === marketCategory) &&
    `${item.en.name} ${item.bn.name} ${item.en.hub} ${item.bn.hub}`.toLocaleLowerCase().includes(marketSearch.trim().toLocaleLowerCase()));
  const navItems: DashboardSection[] = ['home', 'crops', 'weather', 'prices', 'news', 'guide', 'scan', 'profile'];

  const adminRequest = useCallback(async (path: string, method: string, body?: unknown) => {
    const token = session?.access_token;
    if (!token) return { ok: false, error: 'Please sign in again.' };
    const response = await fetch(apiUrl(path), {
      method,
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    const data = await response.json().catch(() => ({}));
    return response.ok ? { ok: true, data } : { ok: false, error: data.error ?? t.error };
  }, [session?.access_token, t.error]);

  const refreshUsers = useCallback(async () => {
    if (!session) return;
    const result = await adminRequest('/api/admin/users', 'GET');
    if (result.ok) setUsers(result.data.users);
    else setNotice(result.error);
  }, [adminRequest, session]);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const stylesheet = document.createElement('link');
    stylesheet.rel = 'stylesheet';
    stylesheet.href = '/theme.css';
    stylesheet.dataset.krishibondhuTheme = 'true';
    document.head.appendChild(stylesheet);
    return () => stylesheet.remove();
  }, []);

  useEffect(() => {
    if (Platform.OS === 'web') document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    if (!isConfigured || !supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setRole('farmer');
      if (nextSession) void loadProfile(nextSession.user.id);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    void refreshNews();
    void refreshCrops();
    void refreshFarmerGuides();
    void refreshMarketPrices();
  }, [session]);

  useEffect(() => {
    if (!session || !isAdmin) return;
    let cancelled = false;
    const loadUsers = async () => {
      const result = await adminRequest('/api/admin/users', 'GET');
      if (cancelled) return;
      if (result.ok) setUsers(result.data.users);
      else setNotice(result.error);
    };
    void loadUsers();
    return () => {
      cancelled = true;
    };
  }, [session, isAdmin, adminRequest]);

  useEffect(() => {
    fetch('https://api.open-meteo.com/v1/forecast?latitude=23.8103&longitude=90.4125&current=temperature_2m,weather_code&timezone=Asia%2FDhaka')
      .then((response) => response.ok ? response.json() : Promise.reject(new Error('Weather service unavailable')))
      .then((data) => setWeather({ temperature: Math.round(data.current.temperature_2m), description: describeWeather(data.current.weather_code, language) }))
      .catch(() => setWeather(null));
  }, [language]);

  async function loadProfile(userId: string) {
    if (!supabase) return;
    const { data, error } = await supabase.from('profiles').select('role').eq('id', userId).single();
    if (error) {
      setNotice(error.message);
      return;
    }
    const nextRole = data?.role ?? 'farmer';
    setRole(nextRole);
    setSection(nextRole === 'admin' ? 'admin' : 'home');
  }

  async function refreshNews() {
    if (!supabase) return;
    const { data, error } = await supabase.from('news').select('id,title,body,category').order('created_at', { ascending: false }).limit(20);
    if (error) {
      setNotice(error.message);
      return;
    }
    setNews(data ?? []);
  }

  async function refreshCrops() {
    if (!supabase) return;
    const { data, error } = await supabase
      .from('crops')
      .select('id,name_en,name_bn,season,guidance_en,guidance_bn')
      .order('name_en', { ascending: true })
      .limit(50);
    if (error) {
      setNotice(error.message);
      return;
    }
    setCrops(data ?? []);
  }

  async function refreshFarmerGuides() {
    if (!supabase) return;
    const { data, error } = await supabase
      .from('farmer_guides')
      .select('id,title_en,title_bn,body_en,body_bn,category')
      .order('created_at', { ascending: false })
      .limit(50);
    if (error) {
      setNotice(error.message);
      return;
    }
    setFarmerGuides(data ?? []);
  }

  async function refreshMarketPrices() {
    if (!supabase) return;
    const { data, error } = await supabase.from('market_prices').select('id,crop_name,market_name,price,unit,currency,recorded_at').order('recorded_at', { ascending: false }).limit(50);
    if (error) {
      setNotice(error.message);
      return;
    }
    setMarketPrices(data ?? []);
  }

  async function authenticate() {
    setNotice('');
    if (signingUp && !fullName.trim()) {
      setNotice(t.nameRequired);
      fullNameInputRef.current?.focus();
      return;
    }

    const identity = contactIdentity;
    if (!identity) {
      setContactTouched(true);
      contactInputRef.current?.focus();
      return;
    }
    if (!password) {
      setPasswordTouched(true);
      passwordInputRef.current?.focus();
      return;
    }
    if (signingUp && !passwordRules.valid) {
      setPasswordTouched(true);
      passwordInputRef.current?.focus();
      return;
    }
    if (!supabase) {
      setNotice(t.configuration);
      return;
    }

    setBusy(true);
    setNotice('');
    try {
      const credentials = identity.type === 'email'
        ? { email: identity.value, password }
        : { phone: identity.value, password };
      if (signingUp) {
        const result = await supabase.auth.signUp({
          ...credentials,
          options: { data: { full_name: fullName.trim() } },
        });
        if (result.error) setNotice(result.error.message);
        else if (!result.data.session && identity.type === 'phone') {
          setPhoneToVerify(identity.value);
          setNotice(t.phoneConfirmation);
        } else if (!result.data.session) setNotice(t.emailConfirmation);
      } else {
        const result = await supabase.auth.signInWithPassword(credentials);
        if (result.error) setNotice(t.loginFailure);
      }
    } catch (error) {
      setNotice(error instanceof Error ? error.message : t.error);
    } finally {
      setBusy(false);
    }
  }

  async function verifyPhone() {
    if (!supabase || !phoneToVerify) return;
    if (!/^\d{6}$/.test(otp.trim())) {
      setNotice(t.invalidOtp);
      return;
    }
    setBusy(true);
    setNotice('');
    try {
      const { error } = await supabase.auth.verifyOtp({
        phone: phoneToVerify,
        token: otp.trim(),
        type: 'sms',
      });
      if (error) setNotice(error.message);
      else {
        setPhoneToVerify(null);
        setOtp('');
      }
    } catch (error) {
      setNotice(error instanceof Error ? error.message : t.error);
    } finally {
      setBusy(false);
    }
  }

  async function resendPhoneCode() {
    if (!supabase || !phoneToVerify) return;
    setBusy(true);
    setNotice('');
    try {
      const { error } = await supabase.auth.resend({ type: 'sms', phone: phoneToVerify });
      setNotice(error ? error.message : t.codeResent);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : t.error);
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    if (supabase) await supabase.auth.signOut();
    setSession(null);
    setRole('farmer');
    setSection('home');
  }

  async function selectPhoto() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.75,
    });
    if (!result.canceled && result.assets[0]) {
      try {
        const optimized = await ImageManipulator.manipulateAsync(
          result.assets[0].uri,
          [{ resize: { width: 1280 } }],
          { compress: 0.72, format: ImageManipulator.SaveFormat.JPEG, base64: true },
        );
        setPhoto(optimized.uri);
        setPhotoBase64(optimized.base64 ?? null);
        setPhotoMimeType('image/jpeg');
        setAssessment('');
        setNotice('');
      } catch (error) {
        setNotice(error instanceof Error ? error.message : t.error);
      }
    }
  }

  async function analyzePhoto() {
    if (!photoBase64) return setNotice('Please choose a photo first.');
    setBusy(true);
    setNotice('');
    setAssessment('');
    try {
      const response = await fetch(apiUrl('/api/crop-diagnosis'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ image: photoBase64, mimeType: photoMimeType, language }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? t.error);
      setAssessment(result.assessment);
    } catch (error) {
      setNotice(error instanceof Error && error.message.includes('GEMINI_API_KEY') ? t.noAI : error instanceof Error ? error.message : t.error);
    } finally {
      setBusy(false);
    }
  }

  async function publishNews() {
    if (!supabase || !newTitle.trim() || !newBody.trim()) return setNotice(t.error);
    setBusy(true);
    const { error } = await supabase.from('news').insert({ title: newTitle.trim(), body: newBody.trim(), category: 'agriculture', author_id: session.user.id });
    setBusy(false);
    if (error) setNotice(error.message);
    else {
      setNewTitle('');
      setNewBody('');
      setNotice(t.saved);
      await refreshNews();
    }
  }

  async function deleteNews(id: string) {
    if (!supabase) return;
    setBusy(true);
    const { error } = await supabase.from('news').delete().eq('id', id);
    setBusy(false);
    if (error) setNotice(error.message);
    else await refreshNews();
  }

  async function addMarketPrice() {
    const amount = Number(priceValue);
    if (!supabase || !priceCrop.trim() || !priceMarket.trim() || !Number.isFinite(amount) || amount <= 0) {
      return setNotice(t.error);
    }
    setBusy(true);
    const { error } = await supabase.from('market_prices').insert({
      crop_name: priceCrop.trim(),
      market_name: priceMarket.trim(),
      price: amount,
      unit: 'kg',
      currency: 'BDT',
    });
    setBusy(false);
    if (error) setNotice(error.message);
    else {
      setPriceCrop('');
      setPriceMarket('');
      setPriceValue('');
      await refreshMarketPrices();
    }
  }

  async function deleteMarketPrice(id: string) {
    if (!supabase) return;
    setBusy(true);
    const { error } = await supabase.from('market_prices').delete().eq('id', id);
    setBusy(false);
    if (error) setNotice(error.message);
    else await refreshMarketPrices();
  }

  async function addUser() {
    const email = normalizeEmail(newUserEmail);
    if (!email) {
      setNewUserEmailTouched(true);
      newUserEmailInputRef.current?.focus();
      return;
    }
    if (!newUserPasswordRules.valid) {
      setNewUserPasswordTouched(true);
      newUserPasswordInputRef.current?.focus();
      return;
    }

    setBusy(true);
    const result = await adminRequest('/api/admin/users', 'POST', { email, password: newUserPassword });
    setBusy(false);
    if (!result.ok) setNotice(result.error);
    else {
      setNewUserEmail('');
      setNewUserPassword('');
      setNewUserEmailTouched(false);
      setNewUserPasswordTouched(false);
      setNewUserPasswordVisible(false);
      setNotice(t.userAdded);
      await refreshUsers();
    }
  }

  async function deleteUser(userId: string) {
    if (userId === session?.user?.id) return setNotice('You cannot delete the currently signed-in administrator.');
    setBusy(true);
    const result = await adminRequest('/api/admin/users', 'DELETE', { userId });
    setBusy(false);
    if (!result.ok) setNotice(result.error);
    else await refreshUsers();
  }

  const sectionTitle = ({
    home: t.welcome, crops: t.cropsTitle, weather: t.weatherTitle, prices: t.marketTitle,
    news: t.newsTitle, guide: t.guideTitle, scan: t.scanTitle, profile: t.profile, admin: t.dashboard,
  } as Partial<Record<DashboardSection, string>>)[section as DashboardSection] ?? t.welcome;

  function navigate(next: Section) {
    setNotice('');
    setSection(next);
  }

  function scrollToContentSection(id: string) {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const scroller = document.getElementById('main-scroll');
      const target = document.getElementById(id);
      if (scroller && target) {
        const y = target.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
        scroller.scrollTop = y;
        return;
      }
    }

    const scroll = contentScrollRef.current;
    const container = contentContainerRef.current;
    const target = contentSectionRefs.current[id];
    if (!scroll || !container || !target) return;
    target.measureLayout(
      container,
      (_x, y) => scroll.scrollTo({ y, animated: true }),
      () => setNotice(t.error),
    );
  }

  function contentSectionRef(id: string) {
    return (node: ComponentRef<typeof View> | null) => {
      contentSectionRefs.current[id] = node;
    };
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <View style={[styles.header, isMobile && styles.headerMobile]}>
        <View style={[styles.headerMain, isMobile && styles.headerMainMobile]}>
          <Pressable style={styles.brand} onPress={() => navigate(session ? 'home' : 'landing')}>
            <Image source={brandMark} style={styles.brandLogo} resizeMode="contain" accessibilityLabel="Krishibondhu logo" />
            <View><Text style={styles.brandName}>Krishibondhu</Text><Text style={styles.tagline}>{t.tagline}</Text></View>
          </Pressable>
        </View>
        <View style={[styles.headerActions, isMobile && styles.headerActionsMobile]}>
          <Pressable
            accessibilityRole="switch"
            accessibilityLabel="Language"
            accessibilityState={{ checked: language === 'bn' }}
            onPress={() => setLanguage(language === 'en' ? 'bn' : 'en')}
            style={styles.languageToggle}
          >
            <Text style={[styles.languageLabel, language === 'en' && styles.languageLabelActive]}>EN</Text>
            <View style={styles.toggleTrack}><View style={[styles.toggleThumb, language === 'bn' && styles.toggleThumbRight]} /></View>
            <Text style={[styles.languageLabel, language === 'bn' && styles.languageLabelActive]}>বাং</Text>
          </Pressable>
          <View style={[styles.headerLinks, isMobile && styles.headerLinksMobile]}>
            {!session && <Pressable onPress={() => navigate('login')} style={styles.signInButton}><Text style={styles.signInButtonText}>{t.signIn}</Text></Pressable>}
            <Pressable onPress={() => navigate('downloads')} style={styles.headerDownloadButton}><Text style={styles.headerDownloadText}>{t.downloadCta}</Text></Pressable>
          </View>
          {session && <Pressable onPress={logout} style={styles.outlineButton}><Text style={styles.buttonText}>{t.signOut}</Text></Pressable>}
        </View>
      </View>
      {session && !isMobile && role !== 'admin' && section !== 'downloads' && <ScrollView horizontal style={styles.dashboardNavScroll} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.nav}>
        {(isAdmin ? ['home', 'admin'] as DashboardSection[] : navItems).map((item) => (
          <Pressable key={item} onPress={() => navigate(item)} style={[styles.navItem, section === item && styles.navSelected]}>
            <Text style={[styles.navText, section === item && styles.navTextSelected]}>{t[item]}</Text>
          </Pressable>
        ))}
      </ScrollView>}
      {!session && section === 'landing' && (
        <ScrollView horizontal style={styles.publicNavScroll} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.publicNav}>
          {[
            ['detector', t.navDetector],
            ['crops', t.navCrops],
            ['weather', t.navWeather],
            ['market', t.navMarket],
            ['guide-news', t.navGuideNews],
          ].map(([id, label]) => (
            <Pressable accessibilityRole="button" key={id} onPress={() => scrollToContentSection(id)} style={styles.publicNavItem}>
              <Text style={styles.publicNavText}>{label}</Text>
            </Pressable>
          ))}
        </ScrollView>
      )}
      <ScrollView
        ref={contentScrollRef}
        nativeID="main-scroll"
        style={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View ref={contentContainerRef} style={section === 'landing' ? styles.publicLandingPage : styles.page}>
        {!session && section === 'landing' && (
          <>
            <View ref={contentSectionRef('home')} nativeID="home" style={styles.landingHero}>
              <View style={styles.landingCopy}>
                <Text style={styles.heroEyebrow}>{t.landingEyebrow}</Text>
                <Text style={styles.heroTitle}>{t.landingTitle}</Text>
                <Text style={styles.heroText}>{t.landingIntro}</Text>
                <View style={styles.landingButtons}>
                  <Pressable accessibilityRole="button" onPress={() => navigate('login')} style={styles.heroPrimaryCta}><Text style={styles.heroPrimaryText}>{t.scanAction}  →</Text></Pressable>
                  <Pressable accessibilityRole="button" onPress={() => scrollToContentSection('market')} style={styles.heroSecondaryCta}><Text style={styles.heroSecondaryText}>{t.marketTitle}</Text></Pressable>
                </View>
              </View>
              <ImageBackground source={farmFieldImage} resizeMode="cover" style={styles.heroVisual} imageStyle={styles.heroVisualImage}>
                <View style={styles.heroVisualOverlay}>
                  <Text style={styles.heroVisualLabel}>BANGLADESH · AGRICULTURE</Text>
                  <View style={styles.heroWeatherBadge}>
                    <Text style={styles.heroWeatherIcon}>☼</Text>
                    <View>
                      <Text style={styles.heroWeatherValue}>{weather ? `${weather.temperature}°C` : '—'}</Text>
                      <Text style={styles.heroWeatherText}>{weather?.description ?? t.currentWeatherByOpenMeteo}</Text>
                    </View>
                  </View>
                </View>
              </ImageBackground>
            </View>

            {notice ? <View style={styles.publicNotice}><ToastMessage message={notice} /></View> : null}

            <View ref={contentSectionRef('detector')} nativeID="detector" style={styles.publicSection}>
              <SectionHeading eyebrow={t.detectorEyebrow} title={t.scanTitle} intro={t.scanIntro} />
              <View style={styles.detectorPanel}>
                <View style={styles.detectorIcon}><Text style={styles.detectorIconText}>⌗</Text></View>
                <View style={styles.detectorCopy}>
                  <Text style={styles.detectorTitle}>{t.aiFeatureTitle}</Text>
                  <Text style={styles.bodyText}>{t.aiFeatureBody}</Text>
                  <View style={styles.detectorTags}>
                    <Badge label={t.riceCrop} />
                    <Badge label={t.tomatoCrop} />
                    <Badge label={t.potatoCrop} />
                  </View>
                </View>
                <Button label={t.scanAction} onPress={() => navigate('login')} />
              </View>
              <Text style={styles.disclaimer}>{t.disclaimer}</Text>
            </View>

            <View ref={contentSectionRef('crops')} nativeID="crops" style={styles.publicSection}>
              <SectionHeading eyebrow={t.cropsEyebrow} title={t.cropFeatureTitle} intro={t.cropsIntro} />
              <Input
                accessibilityLabel={t.cropSearchPlaceholder}
                onChangeText={setCropSearch}
                placeholder={t.cropSearchPlaceholder}
                value={cropSearch}
                inputStyle={styles.filterInput}
              />
              <View style={styles.filterChips}>
                {[
                  ['all', t.allSeasons],
                  ['rabi', t.rabiSeason],
                  ['kharif', t.kharifSeason],
                  ['year', t.yearRoundSeason],
                ].map(([key, label]) => (
                  <Pressable accessibilityRole="button" accessibilityState={{ selected: cropSeason === key }} key={key} onPress={() => setCropSeason(key)} style={[styles.filterChip, cropSeason === key && styles.filterChipActive]}>
                    <Text style={[styles.filterChipText, cropSeason === key && styles.filterChipTextActive]}>{label}</Text>
                  </Pressable>
                ))}
              </View>
              {crops.length > 0 ? <Text style={styles.dataSourceNote}>{t.cropGuidesFromDatabase}</Text> : null}
              <View style={styles.cropGrid}>
                {filteredActualCrops.map((item) => <CropInfoCard key={item.id} item={item} />)}
              </View>
              {SHOW_MOCK_DATA && filteredExampleCrops.length > 0 ? (
                <>
                  <Text style={styles.sampleSectionTitle}>{t.sampleContent}</Text>
                  <View style={styles.cropGrid}>
                    {filteredExampleCrops.map((item) => <CropInfoCard key={item.id} item={item} />)}
                  </View>
                </>
              ) : null}
              {filteredActualCrops.length === 0 && filteredExampleCrops.length === 0 ? <EmptyState title={t.noCrops} /> : null}
            </View>

            <View ref={contentSectionRef('weather')} nativeID="weather" style={[styles.publicSection, styles.weatherSection]}>
              <SectionHeading eyebrow={t.weatherEyebrow} title={t.weatherTitle} intro={t.weatherFeatureBody} dark />
              <View style={styles.weatherDashboard}>
                <View style={styles.weatherCurrentCard}>
                  <View style={styles.weatherCurrentTop}>
                    <View style={styles.weatherCurrentIcon}><Text style={styles.weatherCurrentIconText}>☼</Text></View>
                    <View style={styles.flex}>
                      <Text style={styles.weatherDistrict}>{t.location}</Text>
                      <Text style={styles.weatherDescription}>{weather?.description ?? t.weatherDescription}</Text>
                    </View>
                    <Text style={styles.weatherCurrentTemp}>{weather ? `${weather.temperature}°` : '—'}</Text>
                  </View>
                  <View style={styles.weatherCurrentFooter}>
                    <Text style={styles.weatherSource}>{t.currentWeatherByOpenMeteo}</Text>
                    <Text style={styles.weatherStatus}>{weather ? `●  ${t.weatherLive}` : `○  ${t.weatherUnavailable}`}</Text>
                  </View>
                </View>
                <View style={styles.advisoryCard}>
                  <Text style={styles.advisoryEyebrow}>{t.sampleAdvisoryTitle}</Text>
                  <Text style={styles.advisoryNote}>{t.sampleAdvisoryNote}</Text>
                  {SHOW_MOCK_DATA && mockDistrictAdvisories.map((item) => (
                    <View key={item.id} style={styles.advisoryRow}>
                      <Text style={styles.advisoryDistrict}>{item.district[language]}</Text>
                      <Text style={styles.advisoryText}>{item.advisory[language]}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>

            <View ref={contentSectionRef('market')} nativeID="market" style={styles.publicSection}>
              <SectionHeading eyebrow={t.marketEyebrow} title={t.marketTitle} intro={t.marketIntro} />
              <Input
                accessibilityLabel={t.marketSearchPlaceholder}
                onChangeText={setMarketSearch}
                placeholder={t.marketSearchPlaceholder}
                value={marketSearch}
                inputStyle={styles.filterInput}
              />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.marketCategoryBar}>
                {[
                  ['all', t.allCategories],
                  ['grains', t.grainsCategory],
                  ['vegetables', t.vegetablesCategory],
                  ['spices', t.spicesCategory],
                  ['fruits', t.fruitsCategory],
                ].map(([key, label]) => (
                  <Pressable accessibilityRole="button" accessibilityState={{ selected: marketCategory === key }} key={key} onPress={() => setMarketCategory(key)} style={[styles.filterChip, marketCategory === key && styles.filterChipActive]}>
                    <Text style={[styles.filterChipText, marketCategory === key && styles.filterChipTextActive]}>{label}</Text>
                  </Pressable>
                ))}
              </ScrollView>
              {marketPrices.length > 0 ? (
                <View style={styles.marketTableCard}>
                  <View style={styles.marketTableHeading}>
                    <Text style={styles.marketTableTitle}>{t.liveAdminRate}</Text>
                    <Text style={styles.dataSourceNote}>Supabase · {marketPrices.length}</Text>
                  </View>
                  <View style={styles.marketTableHeader}>
                    <Text style={[styles.marketTableHeaderText, styles.marketNameColumn]}>{t.marketCommodity}</Text>
                    <Text style={[styles.marketTableHeaderText, styles.marketHubColumn]}>{t.marketHub}</Text>
                    <Text style={[styles.marketTableHeaderText, styles.marketValueColumn]}>{t.marketWholesale}</Text>
                  </View>
                  {realMarketRows.map((item) => (
                    <View key={item.id} style={styles.marketTableRow}>
                      <View style={styles.marketNameColumn}>
                        <Text style={styles.marketTableName}>{item.crop_name}</Text>
                        <Text style={styles.marketTableMeta}>{new Date(item.recorded_at).toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-BD')}</Text>
                      </View>
                      <Text style={[styles.marketTableMeta, styles.marketHubColumn]}>{item.market_name}</Text>
                      <Text style={[styles.marketTablePrice, styles.marketValueColumn]}>৳ {item.price} / {item.unit}</Text>
                    </View>
                  ))}
                  {realMarketRows.length === 0 ? <EmptyState title={t.noMarketRows} /> : null}
                </View>
              ) : null}
              {SHOW_MOCK_DATA ? (
                <View style={styles.sampleMarketSection}>
                  <Text style={styles.sampleSectionTitle}>{t.sampleRatesTitle}</Text>
                  <Text style={styles.sampleSectionNote}>{t.sampleRatesNote}</Text>
                  <View style={styles.marketTableCard}>
                    <View style={styles.marketTableHeader}>
                      <Text style={[styles.marketTableHeaderText, styles.marketNameColumn]}>{t.marketCommodity}</Text>
                      <Text style={[styles.marketTableHeaderText, styles.marketHubColumn]}>{t.marketHub}</Text>
                      <Text style={[styles.marketTableHeaderText, styles.marketValueColumn]}>{t.marketWholesale}</Text>
                      <Text style={[styles.marketTableHeaderText, styles.marketValueColumn]}>{t.marketRetail}</Text>
                      <Text style={[styles.marketTableHeaderText, styles.marketValueColumn]}>{t.marketTrend}</Text>
                    </View>
                    {sampleMarketRows.map((item) => (
                      <View key={item.id} style={styles.marketTableRow}>
                        <Text style={[styles.marketTableName, styles.marketNameColumn]}>{item[language].name}</Text>
                        <Text style={[styles.marketTableMeta, styles.marketHubColumn]}>{item[language].hub}</Text>
                        <Text style={[styles.marketTablePrice, styles.marketValueColumn]}>৳ {item[language].wholesale}</Text>
                        <Text style={[styles.marketTablePrice, styles.marketValueColumn]}>৳ {item[language].retail}</Text>
                        <Text style={[styles.marketTrend, styles.marketValueColumn]}>{item[language].change}</Text>
                      </View>
                    ))}
                    {sampleMarketRows.length === 0 ? <EmptyState title={t.noMarketRows} /> : null}
                  </View>
                </View>
              ) : null}
            </View>

            <View ref={contentSectionRef('guide-news')} nativeID="guide-news" style={styles.publicSection}>
              <View style={styles.guideNewsGrid}>
                <View style={styles.guideColumn}>
                  <SectionHeading eyebrow={t.guidesEyebrow} title={t.cultivationGuide} intro={t.guidesIntro} />
                  {farmerGuides.map((item) => (
                    <View key={item.id} style={styles.guideCard}>
                      <Text style={styles.guideCardTitle}>{language === 'bn' ? item.title_bn : item.title_en}</Text>
                      <Text style={styles.guideCardBody}>{language === 'bn' ? item.body_bn : item.body_en}</Text>
                    </View>
                  ))}
                  {SHOW_MOCK_DATA && mockGuides.length > 0 ? <Text style={styles.sampleSectionTitle}>{t.sampleContent}</Text> : null}
                  {SHOW_MOCK_DATA && mockGuides.map((item) => (
                    <View key={item.id} style={styles.guideCard}>
                      <Text style={styles.guideCardTitle}>{item[language].title}</Text>
                      <Text style={styles.guideCardBody}>{item[language].body}</Text>
                    </View>
                  ))}
                  {farmerGuides.length === 0 && !SHOW_MOCK_DATA ? <EmptyState title={t.noGuides} /> : null}
                </View>
                <View style={styles.newsColumn}>
                  <SectionHeading eyebrow={t.newsEyebrow} title={t.newsTitle} intro={t.newsIntro} />
                  {news.map((item) => (
                    <View key={item.id} style={styles.newsCard}>
                      <View style={styles.newsCardIcon}><Text style={styles.newsCardIconText}>▤</Text></View>
                      <Text style={styles.newsCategory}>{item.category}</Text>
                      <Text style={styles.newsCardTitle}>{item.title}</Text>
                      <Text style={styles.newsCardBody}>{item.body}</Text>
                    </View>
                  ))}
                  {SHOW_MOCK_DATA && mockNews.length > 0 ? <Text style={styles.sampleSectionTitle}>{t.sampleContent}</Text> : null}
                  {SHOW_MOCK_DATA && mockNews.map((item) => (
                    <View key={item.id} style={styles.newsCard}>
                      <Image source={cropImages[item.imageKey]} style={styles.newsImage} resizeMode="cover" accessibilityLabel={item[language].title} />
                      <Text style={styles.newsCategory}>{item.category[language]} · {new Date(item.date).toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-BD')}</Text>
                      <Text style={styles.newsCardTitle}>{item[language].title}</Text>
                      <Text style={styles.newsCardBody}>{item[language].summary}</Text>
                    </View>
                  ))}
                  {news.length === 0 && !SHOW_MOCK_DATA ? <EmptyState title={t.noNews} /> : null}
                </View>
              </View>
            </View>

            <View style={styles.featuresSection}>
              <SectionHeading eyebrow="KRISHIBONDHU · কৃষিবন্ধু" title={t.featuresTitle} intro={t.featuresIntro} />
              <View style={styles.featureGrid}>
                <FeatureCard emoji="📷" title={t.aiFeatureTitle} body={t.aiFeatureBody} />
                <FeatureCard emoji="🌾" title={t.cropFeatureTitle} body={t.cropFeatureBody} />
                <FeatureCard emoji="⛅" title={t.weatherFeatureTitle} body={t.weatherFeatureBody} />
                <FeatureCard emoji="📈" title={t.priceFeatureTitle} body={t.priceFeatureBody} />
                <FeatureCard emoji="📰" title={t.newsFeatureTitle} body={t.newsFeatureBody} />
                <FeatureCard emoji="📘" title={t.guideFeatureTitle} body={t.guideFeatureBody} />
                <FeatureCard emoji="🤝" title={t.communityTitle} body={t.communityBody} />
              </View>
            </View>

            <View style={styles.languageBanner}>
              <Text style={styles.languageBannerIcon}>বাং · EN</Text>
              <View style={styles.flex}>
                <Text style={styles.cardTitle}>{t.bilingualTitle}</Text>
                <Text style={styles.bodyText}>{t.bilingualBody}</Text>
              </View>
            </View>
          </>
        )}
        {!session && section === 'login' && (
          <View style={styles.authWrap}>
            <View style={[styles.card, styles.authCard]}>
              <Text style={styles.cardTitle}>{signingUp ? t.signUp : t.signIn}</Text>
              {signingUp && !phoneToVerify && (
                <TextInput
                  ref={fullNameInputRef}
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder={t.fullName}
                  accessibilityLabel={t.fullName}
                  autoComplete="name"
                  autoCapitalize="words"
                  style={styles.input}
                />
              )}
              <TextInput
                ref={contactInputRef}
                value={contact}
                onChangeText={(value) => { setContact(value); setNotice(''); }}
                onBlur={() => setContactTouched(true)}
                placeholder={t.email}
                accessibilityLabel={t.email}
                accessibilityHint={contactError || undefined}
                textContentType="username"
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="default"
                editable={!phoneToVerify}
                style={styles.input}
              />
              {contactError ? <Text nativeID="auth-contact-error" accessibilityRole="alert" style={styles.fieldError}>{contactError}</Text> : null}
              {!phoneToVerify && (
                <>
                  <View style={styles.passwordInputRow}>
                    <TextInput
                      ref={passwordInputRef}
                      value={password}
                      onChangeText={(value) => { setPassword(value); setNotice(''); }}
                      onBlur={() => setPasswordTouched(true)}
                      placeholder={t.password}
                      accessibilityLabel={t.password}
                      accessibilityHint={passwordError || undefined}
                      autoComplete={signingUp ? 'new-password' : 'current-password'}
                      textContentType={signingUp ? 'newPassword' : 'password'}
                      autoCapitalize="none"
                      autoCorrect={false}
                      secureTextEntry={!passwordVisible}
                      style={[styles.input, styles.passwordInput]}
                    />
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={passwordVisible ? t.hidePassword : t.showPassword}
                      onPress={() => setPasswordVisible(!passwordVisible)}
                      style={styles.passwordToggle}
                    >
                      <Text style={styles.passwordToggleText}>{passwordVisible ? t.hidePassword : t.showPassword}</Text>
                    </Pressable>
                  </View>
                  {passwordError ? <Text nativeID="auth-password-error" accessibilityRole="alert" style={styles.fieldError}>{passwordError}</Text> : null}
                  {signingUp && (
                    <View style={styles.passwordChecklist}>
                      <Text style={passwordRules.minLength ? styles.passwordRuleMet : styles.fieldHint}>{passwordRules.minLength ? '✓ ' : '○ '}{t.passwordRuleLength}</Text>
                      <Text style={passwordRules.uppercase ? styles.passwordRuleMet : styles.fieldHint}>{passwordRules.uppercase ? '✓ ' : '○ '}{t.passwordRuleUppercase}</Text>
                      <Text style={passwordRules.lowercase ? styles.passwordRuleMet : styles.fieldHint}>{passwordRules.lowercase ? '✓ ' : '○ '}{t.passwordRuleLowercase}</Text>
                      <Text style={passwordRules.special ? styles.passwordRuleMet : styles.fieldHint}>{passwordRules.special ? '✓ ' : '○ '}{t.passwordRuleSpecial}</Text>
                    </View>
                  )}
                  <Button label={signingUp ? t.submitSignup : t.submitLogin} onPress={authenticate} disabled={busy} />
                </>
              )}
              {phoneToVerify && (
                <>
                  <TextInput
                    value={otp}
                    onChangeText={(value) => { setOtp(value.replace(/\D/g, '').slice(0, 6)); setNotice(''); }}
                    placeholder={t.otp}
                    keyboardType="number-pad"
                    maxLength={6}
                    style={styles.input}
                  />
                  <Button label={t.verifyPhone} onPress={verifyPhone} disabled={busy} />
                  <Pressable disabled={busy} onPress={resendPhoneCode}><Text style={styles.switchText}>{t.resendCode}</Text></Pressable>
                </>
              )}
              {notice ? <ToastMessage message={notice} /> : null}
              {!phoneToVerify && (
                <Pressable onPress={() => {
                  setSigningUp(!signingUp);
                  setNotice('');
                }}>
                  <Text style={styles.switchText}>{signingUp ? t.haveAccount : t.needAccount}</Text>
                </Pressable>
              )}
            </View>
          </View>
        )}
        {section === 'downloads' && (
          <View style={styles.downloadPage}>
            <Pressable onPress={() => navigate(session ? 'home' : 'landing')} style={styles.backButton}><Text style={styles.backButtonText}>← {t.backHome}</Text></Pressable>
            <View style={styles.pageHeading}>
              <Text style={styles.eyebrow}>KRISHIBONDHU · ANDROID</Text>
              <Text style={styles.pageTitle}>{t.downloadTitle}</Text>
              <Text style={styles.bodyText}>{t.downloadIntro}</Text>
            </View>
            <View style={styles.downloadOptions}>
              <DownloadOption
                title={t.expoOption}
                description={t.expoDescription}
                label={t.expoDownload}
                url={expoAndroidUrl}
                unavailable={t.downloadNotReady}
              />
              <DownloadOption
                title={t.apkOption}
                description={t.apkDescription}
                label={t.apkDownload}
                url={nativeAndroidUrl}
                unavailable={t.downloadNotReady}
              />
            </View>
          </View>
        )}
        {session && section !== 'downloads' && (
          <>
            {section !== 'home' && <View style={styles.pageHeading}>
              <Text style={styles.eyebrow}>{section === 'admin' ? 'KRISHIBONDHU · ADMIN' : t.quick}</Text>
              <Text style={styles.pageTitle}>{sectionTitle}</Text>
            </View>}
            {notice ? <ToastMessage message={notice} /> : null}
            {section === 'home' && (
              <>
                <View style={styles.dashboardWelcome}>
                  <View style={styles.flex}>
                    <Text style={styles.eyebrow}>{t.location}</Text>
                    <Text style={styles.dashboardGreeting}>{t.welcome}</Text>
                    <Text style={styles.bodyText}>{t.intro}</Text>
                  </View>
                  <View style={styles.weatherPill}>
                    <Text style={styles.weatherPillIcon}>☀</Text>
                    <View><Text style={styles.weatherPillTemp}>{weather ? `${weather.temperature}°C` : '—'}</Text><Text style={styles.weatherPillCaption}>{weather?.description ?? t.weatherDescription}</Text></View>
                  </View>
                </View>
                <Pressable onPress={() => navigate('scan')} style={styles.scanPanel}>
                  <View style={styles.scanIllustration}><Text style={styles.scanIllustrationText}>⌗</Text><Text style={styles.scanIllustrationLeaf}>🌿</Text></View>
                  <View style={styles.flex}>
                    <Text style={styles.scanPanelTitle}>{t.scanTitle}</Text>
                    <Text style={styles.scanPanelBody}>{t.scanPrompt}</Text>
                    <Text style={styles.scanPanelAction}>{t.scanAction}  →</Text>
                  </View>
                  <Text style={styles.scanPanelArrow}>↗</Text>
                </Pressable>
                <View style={styles.dashboardSplit}>
                  <View style={[styles.dashboardCard, styles.healthCard]}>
                    <Text style={styles.dashboardCardEyebrow}>{t.healthCheckTitle}</Text>
                    <View style={styles.healthStatusRow}>
                      <Text style={styles.healthStatusIcon}>{assessment ? '✓' : '○'}</Text>
                      <Text style={styles.healthStatusText}>{assessment ? t.analyze : t.noAssessment}</Text>
                    </View>
                    {assessment ? <Text style={styles.dashboardCardBody} numberOfLines={4}>{assessment}</Text> : null}
                    <Pressable onPress={() => navigate('scan')}><Text style={styles.cardLink}>{t.scanAction}  →</Text></Pressable>
                  </View>
                  <View style={[styles.dashboardCard, styles.soilCard]}>
                    <Text style={styles.dashboardCardEyebrow}>{t.soilTitle}</Text>
                    <Text style={styles.soilIllustration}>💧　🌱　🧪</Text>
                    <Text style={styles.dashboardCardBody}>{t.soilBody}</Text>
                    <Pressable onPress={() => navigate('guide')}><Text style={styles.cardLink}>{t.guideTitle}  →</Text></Pressable>
                  </View>
                </View>
                <View style={styles.activityCard}>
                  <View style={styles.overviewHeading}><Text style={styles.overviewTitle}>{t.recentActivity}</Text><Pressable onPress={() => navigate('news')}><Text style={styles.overviewLink}>{t.newsTitle} ›</Text></Pressable></View>
                  {news.length ? news.slice(0, 3).map((item, index) => (
                    <Pressable key={item.id} onPress={() => navigate('news')} style={styles.activityRow}>
                      <Text style={styles.activityIcon}>{index === 0 ? '🌾' : '📰'}</Text>
                      <View style={styles.flex}><Text style={styles.activityTitle}>{item.title}</Text><Text style={styles.muted}>{item.category}</Text></View>
                      <Text style={styles.activityArrow}>›</Text>
                    </Pressable>
                  )) : <Text style={styles.bodyText}>{t.noRecentActivity}</Text>}
                </View>
                <View style={styles.tileGrid}>
                  <Tile emoji="🌾" title={t.cropsTitle} caption={t.cropFeatureBody} onPress={() => navigate('crops')} />
                  <Tile emoji="📈" title={t.marketTitle} caption={t.marketIntro} onPress={() => navigate('prices')} />
                  <Tile emoji="📘" title={t.guideTitle} caption={t.guideFeatureBody} onPress={() => navigate('guide')} />
                </View>
              </>
            )}
            {section === 'crops' && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>{t.cropsTitle}</Text>
                <Text style={styles.bodyText}>{t.cropsIntro}</Text>
                <Input accessibilityLabel={t.cropSearchPlaceholder} onChangeText={setCropSearch} placeholder={t.cropSearchPlaceholder} value={cropSearch} />
                <View style={styles.filterChips}>
                  {[
                    ['all', t.allSeasons],
                    ['rabi', t.rabiSeason],
                    ['kharif', t.kharifSeason],
                    ['year', t.yearRoundSeason],
                  ].map(([key, label]) => (
                    <Pressable accessibilityRole="button" accessibilityState={{ selected: cropSeason === key }} key={key} onPress={() => setCropSeason(key)} style={[styles.filterChip, cropSeason === key && styles.filterChipActive]}>
                      <Text style={[styles.filterChipText, cropSeason === key && styles.filterChipTextActive]}>{label}</Text>
                    </Pressable>
                  ))}
                </View>
                {filteredActualCrops.length > 0 ? <Text style={styles.dataSourceNote}>{t.cropGuidesFromDatabase}</Text> : null}
                <View style={styles.cropGrid}>
                  {filteredActualCrops.map((item) => <CropInfoCard key={item.id} item={item} />)}
                </View>
                {SHOW_MOCK_DATA && filteredExampleCrops.length > 0 ? (
                  <>
                    <Text style={styles.sampleSectionTitle}>{t.sampleContent}</Text>
                    <View style={styles.cropGrid}>
                      {filteredExampleCrops.map((item) => <CropInfoCard key={item.id} item={item} />)}
                    </View>
                  </>
                ) : null}
                {filteredActualCrops.length === 0 && filteredExampleCrops.length === 0 ? <EmptyState title={t.noCrops} /> : null}
              </View>
            )}
            {section === 'weather' && <View style={styles.card}><Text style={styles.weatherTemp}>{weather ? `${weather.temperature}°C` : '—'}</Text><Text style={styles.cardTitle}>{t.location}</Text><Text style={styles.bodyText}>{weather?.description ?? t.weatherDescription}</Text><Text style={styles.muted}>Live conditions · Open-Meteo</Text></View>}
            {section === 'prices' && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>{t.marketTitle}</Text>
                <Text style={styles.bodyText}>{t.marketIntro}</Text>
                <Input accessibilityLabel={t.marketSearchPlaceholder} onChangeText={setMarketSearch} placeholder={t.marketSearchPlaceholder} value={marketSearch} />
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.marketCategoryBar}>
                  {[
                    ['all', t.allCategories],
                    ['grains', t.grainsCategory],
                    ['vegetables', t.vegetablesCategory],
                    ['spices', t.spicesCategory],
                    ['fruits', t.fruitsCategory],
                  ].map(([key, label]) => (
                    <Pressable accessibilityRole="button" accessibilityState={{ selected: marketCategory === key }} key={key} onPress={() => setMarketCategory(key)} style={[styles.filterChip, marketCategory === key && styles.filterChipActive]}>
                      <Text style={[styles.filterChipText, marketCategory === key && styles.filterChipTextActive]}>{label}</Text>
                    </Pressable>
                  ))}
                </ScrollView>
                {marketPrices.length > 0 ? (
                  <View style={styles.marketTableCard}>
                    <Text style={styles.marketTableTitle}>{t.liveAdminRate}</Text>
                    {realMarketRows.map((item) => (
                      <View key={item.id} style={styles.marketTableRow}>
                        <View style={styles.marketNameColumn}>
                          <Text style={styles.marketTableName}>{item.crop_name}</Text>
                          <Text style={styles.marketTableMeta}>{item.market_name} · {new Date(item.recorded_at).toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-BD')}</Text>
                        </View>
                        <Text style={[styles.marketTablePrice, styles.marketValueColumn]}>৳ {item.price} / {item.unit}</Text>
                      </View>
                    ))}
                    {realMarketRows.length === 0 ? <EmptyState title={t.noMarketRows} /> : null}
                  </View>
                ) : null}
                {SHOW_MOCK_DATA ? (
                  <View style={styles.sampleMarketSection}>
                    <Text style={styles.sampleSectionTitle}>{t.sampleRatesTitle}</Text>
                    <Text style={styles.sampleSectionNote}>{t.sampleRatesNote}</Text>
                    {sampleMarketRows.map((item) => (
                      <View key={item.id} style={styles.marketTableRow}>
                        <Text style={[styles.marketTableName, styles.marketNameColumn]}>{item[language].name}</Text>
                        <Text style={[styles.marketTableMeta, styles.marketHubColumn]}>{item[language].hub}</Text>
                        <Text style={[styles.marketTablePrice, styles.marketValueColumn]}>৳ {item[language].wholesale}</Text>
                      </View>
                    ))}
                    {sampleMarketRows.length === 0 ? <EmptyState title={t.noMarketRows} /> : null}
                  </View>
                ) : null}
              </View>
            )}
            {section === 'news' && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>{t.newsTitle}</Text>
                <Text style={styles.bodyText}>{t.newsIntro}</Text>
                {news.map((item) => (
                  <View key={item.id} style={styles.newsItem}>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                    <Text style={styles.bodyText}>{item.body}</Text>
                    <Text style={styles.muted}>{item.category}</Text>
                  </View>
                ))}
                {SHOW_MOCK_DATA && mockNews.length > 0 ? <Text style={styles.sampleSectionTitle}>{t.sampleContent}</Text> : null}
                {SHOW_MOCK_DATA && mockNews.map((item) => (
                  <View key={item.id} style={styles.newsItem}>
                    <Image source={cropImages[item.imageKey]} style={styles.newsImage} resizeMode="cover" accessibilityLabel={item[language].title} />
                    <Text style={styles.newsCategory}>{item.category[language]}</Text>
                    <Text style={styles.cardTitle}>{item[language].title}</Text>
                    <Text style={styles.bodyText}>{item[language].summary}</Text>
                  </View>
                ))}
                {news.length === 0 && !SHOW_MOCK_DATA ? <EmptyState title={t.noNews} /> : null}
              </View>
            )}
            {section === 'guide' && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>{t.cultivationGuide}</Text>
                <Text style={styles.bodyText}>{t.guidesIntro}</Text>
                {farmerGuides.map((item) => (
                  <View key={item.id} style={styles.guideCard}>
                    <Text style={styles.guideCardTitle}>{language === 'bn' ? item.title_bn : item.title_en}</Text>
                    <Text style={styles.guideCardBody}>{language === 'bn' ? item.body_bn : item.body_en}</Text>
                  </View>
                ))}
                {SHOW_MOCK_DATA && mockGuides.length > 0 ? <Text style={styles.sampleSectionTitle}>{t.sampleContent}</Text> : null}
                {SHOW_MOCK_DATA && mockGuides.map((item) => (
                  <View key={item.id} style={styles.guideCard}>
                    <Text style={styles.guideCardTitle}>{item[language].title}</Text>
                    <Text style={styles.guideCardBody}>{item[language].body}</Text>
                  </View>
                ))}
                {farmerGuides.length === 0 && !SHOW_MOCK_DATA ? <EmptyState title={t.noGuides} /> : null}
              </View>
            )}
            {section === 'scan' && <View style={styles.card}><Text style={styles.bodyText}>{t.scanIntro}</Text><Pressable onPress={selectPhoto} style={styles.secondaryButton}><Text style={styles.secondaryText}>{t.choose}</Text></Pressable>{photo && <Image source={{ uri: photo }} style={styles.preview} resizeMode="cover" />}<Button label={busy ? t.analyzing : t.analyze} onPress={analyzePhoto} disabled={busy || !photoBase64} />{busy && <ActivityIndicator color={theme.colors.leaf} style={styles.spinner} />}{assessment ? <Text style={styles.result}>{assessment}</Text> : <Text style={styles.muted}>{t.noResult}</Text>}<Text style={styles.disclaimer}>{t.disclaimer}</Text></View>}
            {section === 'profile' && <View style={styles.card}><Text style={styles.cardTitle}>{t.profile}</Text><Text style={styles.bodyText}>{session.user.email}</Text><Text style={styles.muted}>{role}</Text><Pressable onPress={logout} style={styles.profileSignOut}><Text style={styles.signInButtonText}>{t.signOut}</Text></Pressable></View>}
            {section === 'admin' && isAdmin && (
              <View style={[styles.adminLayout, isMobile && styles.adminLayoutMobile]}>
                <View style={[styles.adminSidebar, isMobile && styles.adminSidebarMobile]}>
                  <View style={styles.adminBrand}>
                    <Image source={brandMark} style={styles.adminBrandLogo} resizeMode="contain" accessibilityLabel="Krishibondhu logo" />
                    <Text style={styles.adminBrandText}>KRISHIBONDHU</Text>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: adminSection === 'overview' }}
                    onPress={() => { setAdminSection('overview'); scrollToContentSection('admin-overview'); }}
                    style={[styles.adminMenuButton, adminSection === 'overview' ? styles.adminMenuActive : styles.adminMenuItem]}
                  ><Text style={styles.adminMenuText}>▦  {t.adminOverview}</Text></Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: adminSection === 'users' }}
                    onPress={() => { setAdminSection('users'); scrollToContentSection('admin-users'); }}
                    style={[styles.adminMenuButton, adminSection === 'users' ? styles.adminMenuActive : styles.adminMenuItem]}
                  ><Text style={styles.adminMenuText}>♙  {t.userManagement}</Text></Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: adminSection === 'news' }}
                    onPress={() => { setAdminSection('news'); scrollToContentSection('admin-news'); }}
                    style={[styles.adminMenuButton, adminSection === 'news' ? styles.adminMenuActive : styles.adminMenuItem]}
                  ><Text style={styles.adminMenuText}>◉  {t.newsTitle}</Text></Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: adminSection === 'market' }}
                    onPress={() => { setAdminSection('market'); scrollToContentSection('admin-market'); }}
                    style={[styles.adminMenuButton, adminSection === 'market' ? styles.adminMenuActive : styles.adminMenuItem]}
                  ><Text style={styles.adminMenuText}>▤  {t.marketTitle}</Text></Pressable>
                  <Text style={styles.adminSidebarFooter}>ADMIN WORKSPACE</Text>
                </View>
                <View ref={contentSectionRef('admin-overview')} nativeID="admin-overview" style={styles.adminMain}>
                  <Text style={styles.adminTitle}>{t.dashboard}</Text>
                  <Text style={styles.adminWelcome}>{t.adminWelcome}</Text>
                  <View style={styles.adminStats}>
                    <AdminStat label={t.activeFarmers} value={String(users.length)} icon="♙" />
                    <AdminStat label={t.publishedUpdates} value={String(news.length)} icon="▤" />
                    <AdminStat label={t.marketListings} value={String(marketPrices.length)} icon="↗" />
                  </View>
                  <View style={styles.adminGrid}>
              <View ref={contentSectionRef('admin-users')} nativeID="admin-users" style={[styles.card, styles.adminPanel]}>
                <Text style={styles.cardTitle}>{t.users} ({users.length})</Text>
                <View style={styles.inline}>
                  <TextInput
                    ref={newUserEmailInputRef}
                    value={newUserEmail}
                    onChangeText={(value) => { setNewUserEmail(value); setNotice(''); }}
                    onBlur={() => setNewUserEmailTouched(true)}
                    placeholder={t.newUserEmail}
                    accessibilityLabel={t.newUserEmail}
                    accessibilityHint={newUserEmailError || undefined}
                    autoComplete="email"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    style={[styles.input, styles.flex]}
                  />
                  <View style={[styles.passwordInputRow, styles.flex]}>
                    <TextInput
                      ref={newUserPasswordInputRef}
                      value={newUserPassword}
                      onChangeText={(value) => { setNewUserPassword(value); setNotice(''); }}
                      onBlur={() => setNewUserPasswordTouched(true)}
                      placeholder={t.newUserPassword}
                      accessibilityLabel={t.newUserPassword}
                      accessibilityHint={newUserPasswordError || undefined}
                      autoComplete="new-password"
                      textContentType="newPassword"
                      autoCapitalize="none"
                      autoCorrect={false}
                      secureTextEntry={!newUserPasswordVisible}
                      style={[styles.input, styles.passwordInput]}
                    />
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={newUserPasswordVisible ? t.hidePassword : t.showPassword}
                      onPress={() => setNewUserPasswordVisible(!newUserPasswordVisible)}
                      style={styles.passwordToggle}
                    >
                      <Text style={styles.passwordToggleText}>{newUserPasswordVisible ? t.hidePassword : t.showPassword}</Text>
                    </Pressable>
                  </View>
                </View>
                {newUserEmailError ? <Text nativeID="admin-email-error" accessibilityRole="alert" style={styles.fieldError}>{newUserEmailError}</Text> : null}
                {newUserPasswordError ? <Text nativeID="admin-password-error" accessibilityRole="alert" style={styles.fieldError}>{newUserPasswordError}</Text> : null}
                <View style={styles.passwordChecklist}>
                  <Text style={newUserPasswordRules.minLength ? styles.passwordRuleMet : styles.fieldHint}>{newUserPasswordRules.minLength ? '✓ ' : '○ '}{t.passwordRuleLength}</Text>
                  <Text style={newUserPasswordRules.uppercase ? styles.passwordRuleMet : styles.fieldHint}>{newUserPasswordRules.uppercase ? '✓ ' : '○ '}{t.passwordRuleUppercase}</Text>
                  <Text style={newUserPasswordRules.lowercase ? styles.passwordRuleMet : styles.fieldHint}>{newUserPasswordRules.lowercase ? '✓ ' : '○ '}{t.passwordRuleLowercase}</Text>
                  <Text style={newUserPasswordRules.special ? styles.passwordRuleMet : styles.fieldHint}>{newUserPasswordRules.special ? '✓ ' : '○ '}{t.passwordRuleSpecial}</Text>
                </View>
                <Button label={t.addUser} onPress={addUser} disabled={busy} />
                {users.map((user) => <View style={styles.userRow} key={user.id}><View style={styles.flex}>{user.fullName ? <Text style={styles.bodyText}>{user.fullName}</Text> : null}<Text style={styles.muted}>{[user.email, user.phone, user.role].filter(Boolean).join(' · ') || t.contactUnavailable}</Text></View><Pressable onPress={() => deleteUser(user.id)}><Text style={styles.deleteText}>{t.deleteUser}</Text></Pressable></View>)}
              </View>
              <View ref={contentSectionRef('admin-news')} nativeID="admin-news" style={[styles.card, styles.adminPanel]}>
                <Text style={styles.cardTitle}>{t.addNews}</Text>
                <TextInput value={newTitle} onChangeText={setNewTitle} placeholder={t.newsTitlePlaceholder} style={styles.input} />
                <TextInput value={newBody} onChangeText={setNewBody} placeholder={t.newsBodyPlaceholder} multiline style={[styles.input, styles.multiline]} />
                <Button label={t.save} onPress={publishNews} disabled={busy || !newTitle.trim() || !newBody.trim()} />
                {news.map((item) => <View key={item.id} style={styles.newsItem}><Text style={styles.cardTitle}>{item.title}</Text><Text style={styles.bodyText}>{item.body}</Text><Pressable disabled={busy} onPress={() => deleteNews(item.id)}><Text style={styles.deleteText}>{t.deleteNews}</Text></Pressable></View>)}
              </View>
              <View ref={contentSectionRef('admin-market')} nativeID="admin-market" style={[styles.card, styles.adminPanel]}>
                <Text style={styles.cardTitle}>{t.marketTitle}</Text>
                <View style={styles.inline}><TextInput value={priceCrop} onChangeText={setPriceCrop} placeholder={t.priceCrop} style={[styles.input, styles.flex]} /><TextInput value={priceMarket} onChangeText={setPriceMarket} placeholder={t.priceMarket} style={[styles.input, styles.flex]} /></View>
                <TextInput value={priceValue} onChangeText={setPriceValue} placeholder={t.priceValue} keyboardType="decimal-pad" style={styles.input} />
                <Button label={t.addPrice} onPress={addMarketPrice} disabled={busy || !priceCrop.trim() || !priceMarket.trim() || !priceValue} />
                {marketPrices.map((item) => <View style={styles.userRow} key={item.id}><View style={styles.flex}><Text style={styles.bodyText}>{item.crop_name} · ৳{item.price}/{item.unit}</Text><Text style={styles.muted}>{item.market_name}</Text></View><Pressable disabled={busy} onPress={() => deleteMarketPrice(item.id)}><Text style={styles.deleteText}>{t.deletePrice}</Text></Pressable></View>)}
              </View>
                  </View>
                </View>
              </View>
            )}
          </>
        )}
        {section !== 'login' && <Text style={styles.footer}>Krishibondhu · কৃষিবন্ধু · Practical information for farmers</Text>}
        </View>
      </ScrollView>
      {session && isMobile && section !== 'downloads' && (
        <View style={styles.bottomNav}>
          {(isAdmin ? ['home', 'admin'] as DashboardSection[] : ['home', 'scan', 'guide', 'prices', 'profile'] as DashboardSection[]).map((item) => (
            <Pressable key={item} onPress={() => navigate(item)} style={styles.bottomNavItem}>
              <Text style={[styles.bottomNavIcon, section === item && styles.bottomNavIconActive]}>{sectionIcons[item]}</Text>
              <Text style={[styles.bottomNavText, section === item && styles.bottomNavTextActive]}>{t[item]}</Text>
            </Pressable>
          ))}
        </View>
      )}
    </SafeAreaView>
  );
}

function FeatureCard({ emoji, title, body }: { emoji: string; title: string; body: string }) {
  return (
    <Card style={styles.featureCard}>
      <Text style={styles.featureEmoji}>{emoji}</Text>
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.bodyText}>{body}</Text>
    </Card>
  );
}

function SectionHeading({ eyebrow, title, intro, dark = false }: {
  eyebrow: string;
  title: string;
  intro: string;
  dark?: boolean;
}) {
  return (
    <View style={styles.sectionHeading}>
      <Text style={[styles.sectionEyebrow, dark && styles.sectionEyebrowDark]}>{eyebrow}</Text>
      <Text style={[styles.sectionTitle, dark && styles.sectionTitleDark]}>{title}</Text>
      <Text style={[styles.sectionIntro, dark && styles.sectionIntroDark]}>{intro}</Text>
    </View>
  );
}

function CropInfoCard({ item }: { item: CropCardData }) {
  return (
    <View style={styles.cropCard}>
      {item.imageKey ? (
        <Image source={cropImages[item.imageKey]} style={styles.cropImage} resizeMode="cover" accessibilityLabel={item.name} />
      ) : (
        <View style={styles.cropImageFallback}><Text style={styles.cropImageFallbackIcon}>🌱</Text></View>
      )}
      <View style={styles.cropCardContent}>
        <Text style={styles.cropSeason}>{item.season}</Text>
        <Text style={styles.cropCardTitle}>{item.name}</Text>
        <Text style={styles.cropCardBody}>{item.description}</Text>
        {item.details.map((detail) => (
          <View key={detail.label} style={styles.cropDetailRow}>
            <Text style={styles.cropDetailLabel}>{detail.label}</Text>
            <Text style={styles.cropDetailValue}>{detail.value}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function DownloadOption({ title, description, label, url, unavailable }: {
  title: string;
  description: string;
  label: string;
  url?: string;
  unavailable: string;
}) {
  return (
    <View style={styles.downloadOption}>
      <Text style={styles.downloadOptionTitle}>{title}</Text>
      <Text style={styles.tileCaption}>{description}</Text>
      <Pressable
        disabled={!url}
        onPress={() => { if (url) void Linking.openURL(url); }}
        style={[styles.downloadButton, !url && styles.downloadButtonDisabled]}
      >
        <Text style={styles.downloadButtonText}>{label}</Text>
      </Pressable>
      {!url && <Text style={styles.downloadUnavailable}>{unavailable}</Text>}
    </View>
  );
}

function Tile({ emoji, title, caption, onPress }: { emoji: string; title: string; caption: string; onPress: () => void }) {
  return <Pressable style={styles.tile} onPress={onPress}><Text style={styles.tileEmoji}>{emoji}</Text><Text style={styles.tileTitle}>{title}</Text><Text style={styles.tileCaption}>{caption}</Text><Text style={styles.tileArrow}>Explore →</Text></Pressable>;
}

function AdminStat({ label, value, icon }: { label: string; value: string; icon: string }) {
  return (
    <View style={styles.adminStat}>
      <View style={styles.adminStatIcon}><Text style={styles.adminStatIconText}>{icon}</Text></View>
      <Text style={styles.adminStatLabel}>{label}</Text>
      <Text style={styles.adminStatValue}>{value}</Text>
    </View>
  );
}

function describeWeather(code: number, language: Language) {
  if (code === 0) return language === 'bn' ? 'পরিষ্কার আকাশ' : 'Clear sky';
  if ([1, 2, 3].includes(code)) return language === 'bn' ? 'আংশিক মেঘলা' : 'Partly cloudy';
  if ([45, 48].includes(code)) return language === 'bn' ? 'কুয়াশা' : 'Fog';
  if (code >= 51 && code <= 67) return language === 'bn' ? 'গুঁড়ি গুঁড়ি বৃষ্টি' : 'Drizzle';
  if (code >= 80 && code <= 82) return language === 'bn' ? 'বৃষ্টির ঝরনা' : 'Rain showers';
  if (code >= 95) return language === 'bn' ? 'বজ্রঝড়' : 'Thunderstorm';
  return language === 'bn' ? 'মেঘলা' : 'Cloudy';
}

function marketCategoryFor(cropName: string) {
  if (/rice|grain|wheat|maize|pulse|lentil|dal/i.test(cropName)) return 'grains';
  if (/vegetable|potato|tomato|brinjal|eggplant|cabbage|cauliflower/i.test(cropName)) return 'vegetables';
  if (/spice|onion|garlic|chili|chilli|turmeric|ginger/i.test(cropName)) return 'spices';
  if (/fruit|mango|banana|apple|orange|guava/i.test(cropName)) return 'fruits';
  return '';
}

function localizedSeason(season: string | null, language: Language) {
  if (!season) return '';
  if (language === 'en') return season;
  if (/rabi|winter/i.test(season)) return 'রবি / শীতকাল';
  if (/kharif|aman/i.test(season)) return 'খরিফ মৌসুম';
  return 'বারোমাসি';
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.colors.cream },
  content: { flex: 1 },
  header: { minHeight: 76, paddingHorizontal: theme.spacing.lg, paddingVertical: theme.spacing.sm, backgroundColor: theme.colors.cream, borderBottomWidth: 1, borderColor: theme.colors.border, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: theme.spacing.sm },
  headerMobile: { flexDirection: 'column', alignItems: 'stretch', paddingHorizontal: theme.spacing.md },
  headerMain: { flex: 1, flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 20 },
  headerMainMobile: { flex: 0 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandLogo: { width: 42, height: 42 },
  brandName: { fontSize: 21, fontWeight: '800', color: theme.colors.forest },
  tagline: { fontSize: 12, color: theme.colors.muted },
  headerLinks: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  headerLinksMobile: { flexWrap: 'wrap' },
  signInButton: { paddingHorizontal: 15, paddingVertical: 10, borderRadius: theme.radii.md, backgroundColor: theme.colors.sprout },
  signInButtonText: { color: theme.colors.forest, fontWeight: '700' },
  headerDownloadButton: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: theme.radii.md, backgroundColor: theme.colors.leaf },
  headerDownloadText: { color: theme.colors.white, fontWeight: '700' },
  headerActions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', flexWrap: 'wrap', gap: 10 },
  headerActionsMobile: { width: '100%', justifyContent: 'space-between' },
  languageToggle: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: 5, borderWidth: 1, borderColor: theme.colors.border, borderRadius: 22, backgroundColor: theme.colors.white },
  languageLabel: { color: theme.colors.muted, fontSize: 11, fontWeight: '700', minWidth: 23, textAlign: 'center' },
  languageLabelActive: { color: theme.colors.forest },
  toggleTrack: { width: 35, height: 20, borderRadius: 12, backgroundColor: theme.colors.sprout, justifyContent: 'center', paddingHorizontal: 2 },
  toggleThumb: { width: 16, height: 16, borderRadius: 9, backgroundColor: theme.colors.leaf },
  toggleThumbRight: { alignSelf: 'flex-end' },
  outlineButton: { borderWidth: 1, borderColor: theme.colors.border, borderRadius: 18, paddingHorizontal: 14, paddingVertical: 8 },
  buttonText: { color: theme.colors.forest, fontWeight: '600' },
  nav: { paddingHorizontal: 18, paddingVertical: 10, gap: 7, backgroundColor: theme.colors.cream, borderBottomWidth: 1, borderColor: theme.colors.border },
  navItem: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 22 },
  navSelected: { backgroundColor: theme.colors.sprout },
  navText: { color: theme.colors.muted, fontWeight: '600', fontSize: 13 },
  navTextSelected: { color: theme.colors.forest },
  dashboardNavScroll: { flexGrow: 0, flexShrink: 0, height: 58 },
  publicNavScroll: { flexGrow: 0, flexShrink: 0, height: 54 },
  publicNav: { alignItems: 'center', backgroundColor: theme.colors.white, borderBottomColor: theme.colors.border, borderBottomWidth: 1, gap: theme.spacing.xs, paddingHorizontal: theme.spacing.md },
  publicNavItem: { borderRadius: theme.radii.md, minHeight: 44, justifyContent: 'center', paddingHorizontal: theme.spacing.sm, paddingVertical: theme.spacing.xs },
  publicNavText: { color: theme.colors.ink, fontSize: theme.typeScale.caption, fontWeight: '600' },
  page: { width: '100%', maxWidth: 1120, alignSelf: 'center', padding: theme.spacing.lg, paddingBottom: 52 },
  publicLandingPage: { width: '100%', alignItems: 'center', paddingBottom: theme.spacing.xl },
  landingHero: { width: '100%', minHeight: 480, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: theme.spacing.xl, paddingHorizontal: theme.spacing.xl, paddingVertical: 56, backgroundColor: theme.colors.publicHero, overflow: 'hidden' },
  landingCopy: { flex: 1, flexBasis: 360, maxWidth: 620, paddingVertical: theme.spacing.md },
  landingButtons: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm, marginTop: theme.spacing.lg },
  heroPrimaryCta: { backgroundColor: theme.colors.leafLight, borderRadius: theme.radii.md, minHeight: 48, justifyContent: 'center', paddingHorizontal: theme.spacing.lg, paddingVertical: theme.spacing.sm },
  heroPrimaryText: { color: theme.colors.publicHero, fontSize: theme.typeScale.bodySmall, fontWeight: '800' },
  heroSecondaryCta: { borderColor: theme.colors.paleText, borderRadius: theme.radii.md, borderWidth: 1, minHeight: 48, justifyContent: 'center', paddingHorizontal: theme.spacing.lg, paddingVertical: theme.spacing.sm },
  heroSecondaryText: { color: theme.colors.white, fontSize: theme.typeScale.bodySmall, fontWeight: '700' },
  heroVisual: { flex: 1, flexBasis: 320, maxWidth: 580, minHeight: 340, justifyContent: 'flex-end', borderRadius: theme.radii.xl, overflow: 'hidden' },
  heroVisualImage: { borderRadius: theme.radii.xl },
  heroVisualOverlay: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', gap: theme.spacing.sm, padding: theme.spacing.lg, backgroundColor: theme.colors.heroOverlay, minHeight: 110 },
  heroVisualLabel: { color: theme.colors.white, fontSize: theme.typeScale.caption, fontWeight: '800', letterSpacing: 1.2 },
  heroWeatherBadge: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xs, backgroundColor: theme.colors.heroGlass, borderRadius: theme.radii.lg, paddingHorizontal: theme.spacing.md, paddingVertical: theme.spacing.sm },
  heroWeatherIcon: { color: theme.colors.harvest, fontSize: 28 },
  heroWeatherValue: { color: theme.colors.ink, fontSize: 18, fontWeight: '800' },
  heroWeatherText: { color: theme.colors.muted, fontSize: theme.typeScale.caption },
  overviewHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  overviewTitle: { color: theme.colors.ink, fontSize: 17, fontWeight: '700' },
  overviewLink: { color: theme.colors.muted, fontSize: 12, fontWeight: '600' },
  publicNotice: { width: '100%', maxWidth: 1200, paddingHorizontal: theme.spacing.lg },
  publicSection: { width: '100%', maxWidth: 1280, alignSelf: 'center', paddingHorizontal: theme.spacing.lg, paddingVertical: theme.spacing.section },
  sectionHeading: { maxWidth: 760, marginBottom: theme.spacing.lg },
  sectionEyebrow: { color: theme.colors.forest, fontSize: theme.typeScale.caption, fontWeight: '800', letterSpacing: 1.4, marginBottom: theme.spacing.xs, textTransform: 'uppercase' },
  sectionEyebrowDark: { color: theme.colors.harvest },
  sectionTitle: { color: theme.colors.ink, fontSize: theme.typeScale.heading, fontWeight: '800', lineHeight: 40, marginBottom: theme.spacing.xs },
  sectionTitleDark: { color: theme.colors.white },
  sectionIntro: { color: theme.colors.muted, fontSize: theme.typeScale.body, lineHeight: 25 },
  sectionIntroDark: { color: theme.colors.paleText },
  detectorPanel: { alignItems: 'center', backgroundColor: theme.colors.white, borderColor: theme.colors.border, borderRadius: theme.radii.xl, borderWidth: 1, flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.lg, padding: theme.spacing.xl, shadowColor: theme.colors.ink, shadowOpacity: 0.06, shadowRadius: 20, elevation: 2 },
  detectorIcon: { alignItems: 'center', backgroundColor: theme.colors.sprout, borderRadius: theme.radii.lg, height: 76, justifyContent: 'center', width: 76 },
  detectorIconText: { color: theme.colors.forest, fontSize: 42, fontWeight: '700' },
  detectorCopy: { flex: 1, flexBasis: 240 },
  detectorTitle: { color: theme.colors.ink, fontSize: theme.typeScale.headingSmall, fontWeight: '800', marginBottom: theme.spacing.xs },
  detectorTags: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.xs, marginTop: theme.spacing.sm },
  filterInput: { width: '100%' },
  filterChips: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.xs },
  filterChip: { backgroundColor: theme.colors.white, borderColor: theme.colors.border, borderRadius: theme.radii.pill, borderWidth: 1, minHeight: 42, justifyContent: 'center', paddingHorizontal: theme.spacing.md, paddingVertical: theme.spacing.xs },
  filterChipActive: { backgroundColor: theme.colors.forest, borderColor: theme.colors.forest },
  filterChipText: { color: theme.colors.ink, fontSize: theme.typeScale.caption, fontWeight: '700' },
  filterChipTextActive: { color: theme.colors.white },
  cropGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.md },
  cropCard: { backgroundColor: theme.colors.white, borderColor: theme.colors.border, borderRadius: theme.radii.lg, borderWidth: 1, flexBasis: 280, flexGrow: 1, minWidth: 240, overflow: 'hidden' },
  cropImage: { aspectRatio: 1.75, backgroundColor: theme.colors.sprout, width: '100%' },
  cropImageFallback: { alignItems: 'center', aspectRatio: 1.75, backgroundColor: theme.colors.sprout, justifyContent: 'center' },
  cropImageFallbackIcon: { fontSize: 38 },
  cropCardContent: { padding: theme.spacing.md },
  cropSeason: { color: theme.colors.forest, fontSize: theme.typeScale.caption, fontWeight: '700', marginBottom: theme.spacing.xxs, textTransform: 'uppercase' },
  cropCardTitle: { color: theme.colors.ink, fontSize: 17, fontWeight: '800', marginBottom: theme.spacing.xs },
  cropCardBody: { color: theme.colors.softText, fontSize: theme.typeScale.bodySmall, lineHeight: 22 },
  cropDetailRow: { borderTopColor: theme.colors.borderSoft, borderTopWidth: 1, marginTop: theme.spacing.sm, paddingTop: theme.spacing.sm },
  cropDetailLabel: { color: theme.colors.forest, fontSize: 11, fontWeight: '800', marginBottom: theme.spacing.xxs, textTransform: 'uppercase' },
  cropDetailValue: { color: theme.colors.softText, fontSize: theme.typeScale.caption, lineHeight: 18 },
  dataSourceNote: { color: theme.colors.muted, fontSize: theme.typeScale.caption, marginTop: theme.spacing.xs },
  weatherSection: { backgroundColor: theme.colors.publicHero, maxWidth: '100%' },
  weatherDashboard: { alignSelf: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.md, maxWidth: 1200, width: '100%' },
  weatherCurrentCard: { backgroundColor: theme.colors.leafDeep, borderColor: theme.colors.weatherBorder, borderRadius: theme.radii.xl, borderWidth: 1, flex: 1, flexBasis: 320, justifyContent: 'space-between', minHeight: 210, padding: theme.spacing.lg },
  weatherCurrentTop: { alignItems: 'center', flexDirection: 'row', gap: theme.spacing.md },
  weatherCurrentIcon: { alignItems: 'center', backgroundColor: theme.colors.weatherIconBackground, borderRadius: theme.radii.lg, height: 60, justifyContent: 'center', width: 60 },
  weatherCurrentIconText: { color: theme.colors.harvest, fontSize: 36 },
  weatherDistrict: { color: theme.colors.white, fontSize: theme.typeScale.headingSmall, fontWeight: '800' },
  weatherDescription: { color: theme.colors.paleText, fontSize: theme.typeScale.bodySmall, marginTop: theme.spacing.xxs },
  weatherCurrentTemp: { color: theme.colors.white, fontSize: 44, fontWeight: '800' },
  weatherCurrentFooter: { borderTopColor: theme.colors.weatherBorder, borderTopWidth: 1, flexDirection: 'row', justifyContent: 'space-between', marginTop: theme.spacing.lg, paddingTop: theme.spacing.sm },
  weatherSource: { color: theme.colors.paleText, fontSize: theme.typeScale.caption },
  weatherStatus: { color: theme.colors.leafLight, fontSize: theme.typeScale.caption, fontWeight: '700' },
  advisoryCard: { backgroundColor: theme.colors.white, borderRadius: theme.radii.xl, flex: 1, flexBasis: 320, padding: theme.spacing.lg },
  advisoryEyebrow: { color: theme.colors.forest, fontSize: theme.typeScale.headingSmall, fontWeight: '800' },
  advisoryNote: { color: theme.colors.muted, fontSize: theme.typeScale.caption, lineHeight: 18, marginBottom: theme.spacing.sm, marginTop: theme.spacing.xs },
  advisoryRow: { borderTopColor: theme.colors.border, borderTopWidth: 1, paddingVertical: theme.spacing.sm },
  advisoryDistrict: { color: theme.colors.ink, fontSize: theme.typeScale.bodySmall, fontWeight: '800', marginBottom: theme.spacing.xxs },
  advisoryText: { color: theme.colors.softText, fontSize: theme.typeScale.caption, lineHeight: 18 },
  marketCategoryBar: { flexDirection: 'row', gap: theme.spacing.xs, paddingBottom: theme.spacing.md },
  marketTableCard: { backgroundColor: theme.colors.white, borderColor: theme.colors.border, borderRadius: theme.radii.lg, borderWidth: 1, marginTop: theme.spacing.md, overflow: 'hidden' },
  marketTableHeading: { alignItems: 'center', borderBottomColor: theme.colors.border, borderBottomWidth: 1, flexDirection: 'row', justifyContent: 'space-between', padding: theme.spacing.md },
  marketTableTitle: { color: theme.colors.forest, fontSize: theme.typeScale.body, fontWeight: '800' },
  marketTableHeader: { alignItems: 'center', backgroundColor: theme.colors.sprout, flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.xs, paddingHorizontal: theme.spacing.md, paddingVertical: theme.spacing.sm },
  marketTableHeaderText: { color: theme.colors.forest, fontSize: 11, fontWeight: '800' },
  marketTableRow: { alignItems: 'center', borderTopColor: theme.colors.borderSoft, borderTopWidth: 1, flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.xs, minHeight: 56, paddingHorizontal: theme.spacing.md, paddingVertical: theme.spacing.sm },
  marketNameColumn: { flex: 2, minWidth: 95 },
  marketHubColumn: { flex: 2, minWidth: 80 },
  marketValueColumn: { flex: 1, minWidth: 60, textAlign: 'right' },
  marketTableName: { color: theme.colors.ink, fontSize: theme.typeScale.bodySmall, fontWeight: '700' },
  marketTableMeta: { color: theme.colors.muted, fontSize: theme.typeScale.caption },
  marketTablePrice: { color: theme.colors.forest, fontSize: theme.typeScale.bodySmall, fontWeight: '800' },
  marketTrend: { color: theme.colors.leaf, fontSize: theme.typeScale.caption, fontWeight: '700' },
  sampleMarketSection: { marginTop: theme.spacing.xl },
  sampleSectionTitle: { color: theme.colors.ink, fontSize: theme.typeScale.headingSmall, fontWeight: '800' },
  sampleSectionNote: { color: theme.colors.muted, fontSize: theme.typeScale.caption, lineHeight: 19, marginTop: theme.spacing.xxs },
  guideNewsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.xl },
  guideColumn: { flex: 1, flexBasis: 350, minWidth: 280 },
  newsColumn: { flex: 1, flexBasis: 350, minWidth: 280 },
  guideCard: { backgroundColor: theme.colors.white, borderColor: theme.colors.border, borderRadius: theme.radii.md, borderWidth: 1, marginBottom: theme.spacing.sm, padding: theme.spacing.md },
  guideCardTitle: { color: theme.colors.ink, fontSize: theme.typeScale.bodySmall, fontWeight: '800', marginBottom: theme.spacing.xs },
  guideCardBody: { color: theme.colors.softText, fontSize: theme.typeScale.caption, lineHeight: 20 },
  newsCard: { backgroundColor: theme.colors.white, borderColor: theme.colors.border, borderRadius: theme.radii.md, borderWidth: 1, marginBottom: theme.spacing.sm, overflow: 'hidden', padding: theme.spacing.md },
  newsImage: { aspectRatio: 1.8, backgroundColor: theme.colors.sprout, borderRadius: theme.radii.sm, marginBottom: theme.spacing.sm, width: '100%' },
  newsCardIcon: { alignItems: 'center', backgroundColor: theme.colors.sprout, borderRadius: theme.radii.sm, height: 42, justifyContent: 'center', marginBottom: theme.spacing.sm, width: 42 },
  newsCardIconText: { color: theme.colors.forest, fontSize: 22 },
  newsCategory: { color: theme.colors.forest, fontSize: 11, fontWeight: '800', marginBottom: theme.spacing.xs, textTransform: 'uppercase' },
  newsCardTitle: { color: theme.colors.ink, fontSize: theme.typeScale.body, fontWeight: '800', lineHeight: 24, marginBottom: theme.spacing.xs },
  newsCardBody: { color: theme.colors.softText, fontSize: theme.typeScale.bodySmall, lineHeight: 21 },
  featuresSection: { paddingHorizontal: theme.spacing.lg, paddingVertical: theme.spacing.section, width: '100%', maxWidth: 1280 },
  featureGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  featureCard: { flex: 1, flexBasis: 300, minWidth: 250, backgroundColor: theme.colors.white, borderWidth: 1, borderColor: theme.colors.border, borderRadius: 16, padding: 20 },
  featureEmoji: { fontSize: 28, marginBottom: 12 },
  languageBanner: { flexDirection: 'row', alignItems: 'center', gap: 18, backgroundColor: theme.colors.sprout, borderRadius: 16, padding: 22, marginTop: 20 },
  languageBannerIcon: { color: theme.colors.leaf, fontSize: 21, fontWeight: '800' },
  backButton: { alignSelf: 'flex-start', paddingVertical: 8, paddingRight: 12 },
  backButtonText: { color: theme.colors.forest, fontWeight: '700', fontSize: 14 },
  downloadPage: { marginTop: 16 },
  authWrap: { alignItems: 'center', justifyContent: 'center', paddingVertical: 48 },
  authCard: { width: '100%', maxWidth: 430, padding: 26 },
  hero: { flex: 1, minWidth: 260, maxWidth: 520, justifyContent: 'center', padding: 28, borderRadius: 24, backgroundColor: theme.colors.sprout },
  heroEyebrow: { fontSize: theme.typeScale.caption, letterSpacing: 1.5, color: theme.colors.harvest, fontWeight: '800' },
  heroTitle: { fontSize: 40, fontWeight: '800', color: theme.colors.white, marginTop: theme.spacing.md, lineHeight: 49 },
  heroText: { fontSize: theme.typeScale.body, color: theme.colors.paleText, lineHeight: 26, marginTop: theme.spacing.sm },
  heroLeaves: { fontSize: 30, marginTop: 25 },
  card: { backgroundColor: theme.colors.white, borderRadius: theme.radii.lg, padding: 22, borderWidth: 1, borderColor: theme.colors.border, marginBottom: 18, shadowColor: theme.colors.forest, shadowOpacity: 0.04, shadowRadius: 8, maxWidth: 1000 },
  cardTitle: { fontSize: 18, fontWeight: '700', color: theme.colors.forest, marginBottom: 10 },
  input: { borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radii.md, paddingHorizontal: 13, paddingVertical: 12, fontSize: 15, backgroundColor: theme.colors.white, marginVertical: 6, color: theme.colors.ink },
  fieldHint: { color: theme.colors.muted, fontSize: 12, marginBottom: 6 },
  fieldError: { color: theme.colors.danger, fontSize: 12, marginBottom: 6 },
  passwordInputRow: { flexDirection: 'row', alignItems: 'center' },
  passwordInput: { flex: 1, minWidth: 0 },
  passwordToggle: { paddingHorizontal: 10, paddingVertical: 10 },
  passwordToggleText: { color: theme.colors.forest, fontSize: 13, fontWeight: '700' },
  passwordChecklist: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 12, marginBottom: 8 },
  passwordRuleMet: { color: theme.colors.forest, fontSize: 12, marginBottom: 6 },
  multiline: { minHeight: 112, textAlignVertical: 'top' },
  primaryButton: { backgroundColor: theme.colors.leaf, paddingVertical: 13, paddingHorizontal: 18, borderRadius: 10, alignItems: 'center', marginTop: 8 },
  primaryText: { color: theme.colors.white, fontSize: 15, fontWeight: '700' },
  buttonDisabled: { opacity: 0.48 },
  switchText: { textAlign: 'center', color: theme.colors.forest, fontWeight: '600', marginTop: 16 },
  muted: { color: theme.colors.subtle, fontSize: 13, marginTop: 12, lineHeight: 19 },
  pageHeading: { marginTop: 12, marginBottom: 22 },
  eyebrow: { color: theme.colors.leaf, fontWeight: '800', fontSize: 12, letterSpacing: 1.2, marginBottom: 7 },
  pageTitle: { fontSize: 30, lineHeight: 38, fontWeight: '800', color: theme.colors.forest },
  bodyText: { color: theme.colors.softText, fontSize: 15, lineHeight: 23, marginBottom: 8 },
  tileGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  tile: { flexGrow: 1, flexBasis: 240, minHeight: 165, backgroundColor: theme.colors.white, borderWidth: 1, borderColor: theme.colors.border, borderRadius: 16, padding: 18 },
  tileEmoji: { fontSize: 26, marginBottom: 10 },
  tileTitle: { color: theme.colors.forest, fontSize: 16, fontWeight: '700', marginBottom: 6 },
  tileCaption: { color: theme.colors.muted, fontSize: 13, lineHeight: 19, flex: 1 },
  tileArrow: { color: theme.colors.leaf, fontSize: 13, fontWeight: '700', marginTop: 14 },
  weatherTemp: { fontSize: 48, color: theme.colors.leaf, fontWeight: '800' },
  dashboardWelcome: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 14, marginBottom: 16 },
  dashboardGreeting: { color: theme.colors.ink, fontSize: 25, lineHeight: 32, fontWeight: '800', marginBottom: 8 },
  weatherPill: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 16, backgroundColor: theme.colors.white, borderWidth: 1, borderColor: theme.colors.border },
  weatherPillIcon: { color: theme.colors.harvest, fontSize: 32 },
  weatherPillTemp: { color: theme.colors.ink, fontSize: 19, fontWeight: '800' },
  weatherPillCaption: { color: theme.colors.muted, fontSize: 12 },
  scanPanel: { flexDirection: 'row', alignItems: 'center', gap: 18, padding: 20, minHeight: 170, borderRadius: 19, backgroundColor: theme.colors.leaf, marginBottom: 16, overflow: 'hidden' },
  scanIllustration: { width: 92, height: 92, borderWidth: 3, borderColor: theme.colors.mediumGreen, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  scanIllustrationText: { color: theme.colors.sprout, fontSize: 52, position: 'absolute' },
  scanIllustrationLeaf: { fontSize: 33 },
  scanPanelTitle: { color: theme.colors.white, fontSize: 22, fontWeight: '800', marginBottom: 7 },
  scanPanelBody: { color: theme.colors.sprout, fontSize: 14, lineHeight: 21, marginBottom: 12 },
  scanPanelAction: { color: theme.colors.forest, backgroundColor: theme.colors.cream, alignSelf: 'flex-start', borderRadius: 9, paddingHorizontal: 13, paddingVertical: 9, fontWeight: '700', overflow: 'hidden' },
  scanPanelArrow: { color: theme.colors.lightGreen, fontSize: 26 },
  dashboardSplit: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginBottom: 16 },
  dashboardCard: { flex: 1, flexBasis: 300, minWidth: 250, borderRadius: 16, padding: 20, borderWidth: 1, borderColor: theme.colors.border },
  healthCard: { backgroundColor: theme.colors.sprout },
  soilCard: { backgroundColor: theme.colors.harvestTint },
  dashboardCardEyebrow: { color: theme.colors.forest, fontSize: 17, fontWeight: '800', marginBottom: 13 },
  healthStatusRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  healthStatusIcon: { color: theme.colors.white, fontSize: 22, fontWeight: '800', textAlign: 'center', textAlignVertical: 'center', width: 40, height: 40, borderRadius: 24, backgroundColor: theme.colors.leaf, overflow: 'hidden' },
  healthStatusText: { flex: 1, color: theme.colors.forest, fontSize: 17, fontWeight: '700', lineHeight: 23 },
  dashboardCardBody: { color: theme.colors.softText, fontSize: 14, lineHeight: 21, marginBottom: 12 },
  soilIllustration: { fontSize: 30, marginVertical: 8 },
  cardLink: { color: theme.colors.leaf, fontSize: 13, fontWeight: '800', marginTop: 7 },
  activityCard: { padding: 18, borderWidth: 1, borderColor: theme.colors.border, borderRadius: 16, backgroundColor: theme.colors.white, marginBottom: 16 },
  activityRow: { flexDirection: 'row', alignItems: 'center', gap: 12, borderTopWidth: 1, borderColor: theme.colors.borderSoft, paddingVertical: 11 },
  activityIcon: { fontSize: 25, width: 40, height: 40, textAlign: 'center', textAlignVertical: 'center', backgroundColor: theme.colors.sprout, borderRadius: 22, overflow: 'hidden' },
  activityTitle: { color: theme.colors.ink, fontSize: 14, fontWeight: '700' },
  activityArrow: { color: theme.colors.muted, fontSize: 23 },
  priceRow: { paddingVertical: 12, borderBottomWidth: 1, borderColor: theme.colors.borderSoft, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  price: { color: theme.colors.leaf, fontSize: 17, fontWeight: '800' },
  divider: { height: 1, backgroundColor: theme.colors.borderSoft, marginVertical: 18 },
  newsItem: { borderTopWidth: 1, borderColor: theme.colors.borderSoft, paddingTop: 14, marginTop: 12 },
  secondaryButton: { borderWidth: 1, borderColor: theme.colors.leaf, borderRadius: 10, padding: 12, alignItems: 'center', marginVertical: 12 },
  secondaryText: { color: theme.colors.leaf, fontWeight: '700' },
  preview: { width: '100%', height: 250, borderRadius: 12, marginBottom: 10, backgroundColor: theme.colors.sprout, overflow: 'hidden' } as ImageStyle,
  spinner: { marginTop: 14 },
  result: { color: theme.colors.ink, fontSize: 15, lineHeight: 24, padding: 14, backgroundColor: theme.colors.successSurface, borderRadius: 10, marginTop: 14 },
  disclaimer: { color: theme.colors.goldenText, fontSize: 12, lineHeight: 18, marginTop: 18 },
  adminGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 18, alignItems: 'flex-start' },
  inline: { flexDirection: 'row', gap: 8 },
  flex: { flex: 1 },
  userRow: { flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderColor: theme.colors.borderSoft, paddingVertical: 11 },
  profileSignOut: { alignSelf: 'flex-start', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 9, backgroundColor: theme.colors.sprout, marginTop: 18 },
  deleteText: { color: theme.colors.danger, fontWeight: '700', padding: 8 },
  notice: { backgroundColor: theme.colors.harvestLight, color: theme.colors.goldenText, padding: 12, borderRadius: 9, marginBottom: 14 },
  setupHint: { color: theme.colors.goldenText, textAlign: 'center', marginTop: 18, lineHeight: 21 },
  downloadOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 8 },
  downloadOption: { flex: 1, flexBasis: 250, minWidth: 220, padding: 16, borderRadius: 14, backgroundColor: theme.colors.white, borderWidth: 1, borderColor: theme.colors.border },
  downloadOptionTitle: { fontSize: 16, fontWeight: '700', color: theme.colors.forest, marginBottom: 8 },
  downloadButton: { backgroundColor: theme.colors.leaf, paddingVertical: 11, paddingHorizontal: 14, borderRadius: 9, alignItems: 'center', marginTop: 14 },
  downloadButtonDisabled: { opacity: 0.58 },
  downloadButtonText: { color: theme.colors.white, fontSize: 14, fontWeight: '700' },
  downloadUnavailable: { color: theme.colors.goldenText, fontSize: 12, lineHeight: 18, marginTop: 14 },
  bottomNav: { minHeight: 66, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', backgroundColor: theme.colors.white, borderTopWidth: 1, borderColor: theme.colors.border, paddingBottom: 5, paddingTop: 4 },
  bottomNavItem: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2, minHeight: 55 },
  bottomNavIcon: { color: theme.colors.muted, fontSize: 22, lineHeight: 25 },
  bottomNavIconActive: { color: theme.colors.leaf },
  bottomNavText: { color: theme.colors.muted, fontSize: 11, fontWeight: '600' },
  bottomNavTextActive: { color: theme.colors.leaf, fontWeight: '800' },
  adminLayout: { flexDirection: 'row', alignItems: 'flex-start', gap: 18, marginTop: 8 },
  adminLayoutMobile: { flexDirection: 'column' },
  adminSidebar: { width: 195, minHeight: 550, padding: 16, borderRadius: 15, backgroundColor: theme.colors.adminSidebar },
  adminSidebarMobile: { width: '100%', minHeight: 0 },
  adminBrand: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 25 },
  adminBrandLogo: { width: 30, height: 30 },
  adminBrandText: { color: theme.colors.white, fontSize: 13, fontWeight: '800' },
  adminMenuButton: { borderRadius: theme.radii.sm, paddingHorizontal: theme.spacing.sm, paddingVertical: theme.spacing.sm, marginBottom: theme.spacing.xxs },
  adminMenuActive: { backgroundColor: theme.colors.leafDeep },
  adminMenuItem: { backgroundColor: 'transparent' },
  adminMenuText: { color: theme.colors.sprout, fontSize: 12, fontWeight: '600' },
  adminSidebarFooter: { color: theme.colors.subtle, fontSize: 9, letterSpacing: 1.2, marginTop: 24, paddingHorizontal: 10 },
  adminMain: { flex: 1, minWidth: 0 },
  adminTitle: { color: theme.colors.forest, fontSize: theme.typeScale.headingSmall, fontWeight: '800', marginBottom: theme.spacing.xxs },
  adminWelcome: { color: theme.colors.muted, fontSize: 14, marginBottom: 14 },
  adminStats: { flexDirection: 'row', flexWrap: 'wrap', gap: 11, marginBottom: 16 },
  adminStat: { flex: 1, flexBasis: 150, minWidth: 125, padding: 15, borderRadius: 13, backgroundColor: theme.colors.white, borderWidth: 1, borderColor: theme.colors.border },
  adminStatIcon: { width: 30, height: 30, borderRadius: 9, backgroundColor: theme.colors.sprout, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  adminStatIconText: { color: theme.colors.leaf, fontSize: 16, fontWeight: '800' },
  adminStatLabel: { color: theme.colors.muted, fontSize: 11, lineHeight: 16 },
  adminStatValue: { color: theme.colors.ink, fontSize: 23, fontWeight: '800', marginTop: 4 },
  adminPanel: { flex: 1, flexBasis: 360, minWidth: 320, width: '100%' },
  footer: { color: theme.colors.subtle, fontSize: 12, textAlign: 'center', marginTop: 36 },
});
