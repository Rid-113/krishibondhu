import { StatusBar } from 'expo-status-bar';
import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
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
import type { ImageStyle } from 'react-native';
import { apiUrl, supabase, isConfigured } from './src/supabase';

type Language = 'en' | 'bn';
type Section = 'landing' | 'login' | 'downloads' | 'home' | 'crops' | 'weather' | 'prices' | 'news' | 'guide' | 'scan' | 'profile' | 'admin';
type DashboardSection = Exclude<Section, 'landing' | 'login' | 'downloads'>;
type NewsItem = { id: string; title: string; body: string; category: string };
type UserItem = { id: string; email: string; phone: string; fullName: string; role: string };
type PriceItem = { id: string; crop_name: string; market_name: string; price: number; unit: string; currency: string; recorded_at: string };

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
    location: 'Dhaka, Bangladesh', temperature: '30°', weatherDescription: 'Partly cloudy',
    cropList: 'Rice · Aman season', cropBody: 'Keep fields evenly watered during tillering. Monitor for brown planthopper and leaf folder; follow local integrated pest management advice.',
    crop2: 'Tomato', crop2Body: 'Use clean seedlings, stake plants early, and avoid wetting foliage late in the day.',
    pricesBody: 'Indicative sample prices · BDT / kg. Confirm today’s local market rate before selling.',
    newsBody: 'Updates and practical information for farmers.',
    guideBody: 'Start with healthy seed, prepare soil according to your crop, and use fertilizer based on a soil test. Keep records of inputs and costs.',
    signIn: 'Sign in', signUp: 'Create account', email: 'Email or phone number', password: 'Password', fullName: 'Full name',
    submitLogin: 'Sign in', submitSignup: 'Register', haveAccount: 'Already registered? Sign in', needAccount: 'New here? Create an account',
    invalidEmail: 'Enter a valid email address.',
    invalidPhone: 'Enter a valid Bangladesh mobile number, such as 01712345678 or +8801712345678.',
    passwordRequired: 'Enter your password.',
    passwordTooShort: 'Use at least 8 characters for a new password.',
    nameRequired: 'Enter your full name.',
    passwordHint: 'Use at least 8 characters.',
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
    landingTitle: 'Grow with confidence.',
    landingIntro: 'Your trusted companion for healthier crops, timely farm decisions, and better access to agricultural information.',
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
    location: 'ঢাকা, বাংলাদেশ', temperature: '৩০°', weatherDescription: 'আংশিক মেঘলা',
    cropList: 'ধান · আমন মৌসুম', cropBody: 'কুশি গজানোর সময় জমিতে সমান পানি রাখুন। বাদামি গাছফড়িং ও পাতা মোড়ানো পোকার জন্য নজর রাখুন এবং স্থানীয় সমন্বিত বালাই ব্যবস্থাপনা অনুসরণ করুন।',
    crop2: 'টমেটো', crop2Body: 'সুস্থ চারা ব্যবহার করুন, গাছ বড় হওয়ার আগেই খুঁটি দিন এবং দিনের শেষে পাতায় পানি দেওয়া এড়িয়ে চলুন।',
    pricesBody: 'নমুনা দর · টাকা / কেজি। বিক্রির আগে আজকের স্থানীয় বাজারদর নিশ্চিত করুন।',
    newsBody: 'কৃষকদের জন্য তথ্য ও ব্যবহারিক পরামর্শ।',
    guideBody: 'মানসম্মত বীজ দিয়ে শুরু করুন, ফসল অনুযায়ী মাটি প্রস্তুত করুন এবং মাটি পরীক্ষার ভিত্তিতে সার ব্যবহার করুন। উপকরণ ও খরচের হিসাব রাখুন।',
    signIn: 'লগইন', signUp: 'অ্যাকাউন্ট খুলুন', email: 'ইমেইল অথবা মোবাইল নম্বর', password: 'পাসওয়ার্ড', fullName: 'পূর্ণ নাম',
    submitLogin: 'লগইন করুন', submitSignup: 'নিবন্ধন করুন', haveAccount: 'আগে নিবন্ধন করেছেন? লগইন করুন', needAccount: 'নতুন? অ্যাকাউন্ট খুলুন',
    invalidEmail: 'সঠিক ইমেইল ঠিকানা লিখুন।',
    invalidPhone: 'বাংলাদেশের সঠিক মোবাইল নম্বর লিখুন, যেমন 01712345678 বা +8801712345678।',
    passwordRequired: 'পাসওয়ার্ড লিখুন।',
    passwordTooShort: 'নতুন পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।',
    nameRequired: 'আপনার পূর্ণ নাম লিখুন।',
    passwordHint: 'কমপক্ষে ৮ অক্ষর ব্যবহার করুন।',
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
    landingTitle: 'আত্মবিশ্বাসের সাথে চাষ করুন।',
    landingIntro: 'সুস্থ ফসল, সময়মতো কৃষি সিদ্ধান্ত এবং দরকারি তথ্যের জন্য আপনার বিশ্বস্ত সঙ্গী।',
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

const samplePrices = [
  ['Rice (coarse) / মোটা চাল', '৳ ৫৮'], ['Potato / আলু', '৳ ৩৫'], ['Onion / পেঁয়াজ', '৳ ৮০'],
];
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

function getAuthIdentity(value: string) {
  const identifier = value.trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier)) {
    return { type: 'email' as const, value: identifier };
  }

  const phone = identifier.replace(/[\s()-]/g, '');
  if (/^01[3-9]\d{8}$/.test(phone)) return { type: 'phone' as const, value: `+88${phone}` };
  if (/^\+?8801[3-9]\d{8}$/.test(phone)) {
    return { type: 'phone' as const, value: phone.startsWith('+') ? phone : `+${phone}` };
  }
  return null;
}

export default function App() {
  const [language, setLanguage] = useState<Language>('en');
  const [section, setSection] = useState<Section>(getInitialSection);
  const [contact, setContact] = useState('');
  const [password, setPassword] = useState('');
  const [phoneToVerify, setPhoneToVerify] = useState<string | null>(null);
  const [otp, setOtp] = useState('');
  const [fullName, setFullName] = useState('');
  const [signingUp, setSigningUp] = useState(false);
  const [session, setSession] = useState<any>(null);
  const [role, setRole] = useState('farmer');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [news, setNews] = useState<NewsItem[]>([]);
  const [users, setUsers] = useState<UserItem[]>([]);
  const [marketPrices, setMarketPrices] = useState<PriceItem[]>([]);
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
  const t = copy[language];
  const { width: viewportWidth } = useWindowDimensions();
  const isMobile = Platform.OS !== 'web' || viewportWidth < 760;
  const isAdmin = role === 'admin';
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
    if (session) void refreshNews();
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
    const identity = getAuthIdentity(contact);
    if (!identity) {
      setNotice(contact.includes('@') ? t.invalidEmail : t.invalidPhone);
      return;
    }
    if (!password) {
      setNotice(t.passwordRequired);
      return;
    }
    if (signingUp && !fullName.trim()) {
      setNotice(t.nameRequired);
      return;
    }
    if (signingUp && password.length < 8) {
      setNotice(t.passwordTooShort);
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
        if (result.error) setNotice(result.error.message);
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
    setBusy(true);
    const result = await adminRequest('/api/admin/users', 'POST', { email: newUserEmail, password: newUserPassword });
    setBusy(false);
    if (!result.ok) setNotice(result.error);
    else {
      setNewUserEmail('');
      setNewUserPassword('');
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

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <View style={styles.headerMain}>
          <Pressable style={styles.brand} onPress={() => navigate(session ? 'home' : 'landing')}>
            <Text style={styles.logo}>🌱</Text>
            <View><Text style={styles.brandName}>Krishibondhu</Text><Text style={styles.tagline}>{t.tagline}</Text></View>
          </Pressable>
          <View style={styles.headerLinks}>
            {!session && <Pressable onPress={() => navigate('login')} style={styles.signInButton}><Text style={styles.signInButtonText}>{t.signIn}</Text></Pressable>}
            <Pressable onPress={() => navigate('downloads')} style={styles.headerDownloadButton}><Text style={styles.headerDownloadText}>{t.downloadCta}</Text></Pressable>
          </View>
        </View>
        <View style={styles.headerActions}>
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
          {session && <Pressable onPress={logout} style={styles.outlineButton}><Text style={styles.buttonText}>{t.signOut}</Text></Pressable>}
        </View>
      </View>
      {session && !isMobile && role !== 'admin' && section !== 'downloads' && <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.nav}>
        {(isAdmin ? ['home', 'admin'] as DashboardSection[] : navItems).map((item) => (
          <Pressable key={item} onPress={() => navigate(item)} style={[styles.navItem, section === item && styles.navSelected]}>
            <Text style={[styles.navText, section === item && styles.navTextSelected]}>{t[item]}</Text>
          </Pressable>
        ))}
      </ScrollView>}
      <ScrollView style={styles.content} contentContainerStyle={styles.page}>
        {!session && section === 'landing' && (
          <>
            <View style={styles.landingHero}>
              <View style={styles.landingCopy}>
                <Text style={styles.heroEyebrow}>{t.landingEyebrow}</Text>
                <Text style={styles.heroTitle}>{t.landingTitle}</Text>
                <Text style={styles.heroText}>{t.landingIntro}</Text>
                <View style={styles.landingButtons}>
                  <Pressable onPress={() => navigate('login')} style={styles.primaryCta}><Text style={styles.primaryText}>{t.landingCta}</Text></Pressable>
                  <Pressable onPress={() => navigate('downloads')} style={styles.secondaryCta}><Text style={styles.secondaryCtaText}>{t.downloadCta}</Text></Pressable>
                </View>
              </View>
              <View style={styles.landingArt}>
                <Text style={styles.landingArtEmoji}>🌾</Text>
                <Text style={styles.landingArtCaption}>{t.tagline}</Text>
                <View style={styles.artBadge}><Text style={styles.artBadgeText}>🌱  ·  🌦️  ·  📈</Text></View>
              </View>
            </View>
            <View style={styles.publicOverview}>
              <View style={styles.overviewCard}>
                <View style={styles.overviewHeading}>
                  <Text style={styles.overviewTitle}>{t.weatherTitle}</Text>
                  <Text style={styles.overviewLink}>{t.overview} ›</Text>
                </View>
                <Text style={styles.weatherTemp}>{weather ? `${weather.temperature}°C` : '—'}</Text>
                <Text style={styles.bodyText}>{t.location} · {weather?.description ?? t.weatherDescription}</Text>
                <Text style={styles.muted}>Live conditions · Open-Meteo</Text>
              </View>
              <View style={styles.overviewCard}>
                <View style={styles.overviewHeading}>
                  <Text style={styles.overviewTitle}>{t.marketTitle}</Text>
                  <Pressable onPress={() => navigate('login')}><Text style={styles.overviewLink}>{t.marketTrends} ›</Text></Pressable>
                </View>
                {(marketPrices.length ? marketPrices.slice(0, 3).map((item) => [item.crop_name, `৳ ${item.price}/${item.unit}`]) : samplePrices).slice(0, 3).map(([name, value], index) => (
                  <View key={name} style={styles.marketPreviewRow}>
                    <Text style={styles.marketPreviewName}>{name}</Text>
                    <Text style={styles.marketPreviewValue}>{value}</Text>
                    <Text style={[styles.trendBadge, index === 1 && styles.trendBadgeWarm]}>{index === 1 ? '↗' : '↘'}</Text>
                  </View>
                ))}
                <Text style={styles.muted}>{t.pricesBody}</Text>
              </View>
            </View>
            <View style={styles.featuresHeading}>
              <Text style={styles.eyebrow}>KRISHIBONDHU · কৃষিবন্ধু</Text>
              <Text style={styles.pageTitle}>{t.featuresTitle}</Text>
              <Text style={styles.bodyText}>{t.featuresIntro}</Text>
            </View>
            <View style={styles.featureGrid}>
              <FeatureCard emoji="📷" title={t.aiFeatureTitle} body={t.aiFeatureBody} />
              <FeatureCard emoji="🌾" title={t.cropFeatureTitle} body={t.cropFeatureBody} />
              <FeatureCard emoji="⛅" title={t.weatherFeatureTitle} body={t.weatherFeatureBody} />
              <FeatureCard emoji="📈" title={t.priceFeatureTitle} body={t.priceFeatureBody} />
              <FeatureCard emoji="📰" title={t.newsFeatureTitle} body={t.newsFeatureBody} />
              <FeatureCard emoji="📘" title={t.guideFeatureTitle} body={t.guideFeatureBody} />
              <FeatureCard emoji="🤝" title={t.communityTitle} body={t.communityBody} />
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
              {signingUp && !phoneToVerify && <TextInput value={fullName} onChangeText={setFullName} placeholder={t.fullName} autoCapitalize="words" style={styles.input} />}
              <TextInput
                value={contact}
                onChangeText={(value) => { setContact(value); setNotice(''); }}
                placeholder={t.email}
                autoCapitalize="none"
                keyboardType="email-address"
                editable={!phoneToVerify}
                style={styles.input}
              />
              {!phoneToVerify && (
                <>
                  <TextInput value={password} onChangeText={(value) => { setPassword(value); setNotice(''); }} placeholder={t.password} secureTextEntry style={styles.input} />
                  {signingUp && <Text style={styles.fieldHint}>{t.passwordHint}</Text>}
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
              {notice ? <Text style={styles.notice}>{notice}</Text> : null}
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
            {notice ? <Text style={styles.notice}>{notice}</Text> : null}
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
                  <Tile emoji="🌾" title={t.cropsTitle} caption={t.cropList} onPress={() => navigate('crops')} />
                  <Tile emoji="📈" title={t.marketTitle} caption={t.pricesBody} onPress={() => navigate('prices')} />
                  <Tile emoji="📘" title={t.guideTitle} caption={t.guideBody} onPress={() => navigate('guide')} />
                </View>
              </>
            )}
            {section === 'crops' && <View style={styles.card}><Text style={styles.cardTitle}>{t.cropList}</Text><Text style={styles.bodyText}>{t.cropBody}</Text><View style={styles.divider} /><Text style={styles.cardTitle}>{t.crop2}</Text><Text style={styles.bodyText}>{t.crop2Body}</Text></View>}
            {section === 'weather' && <View style={styles.card}><Text style={styles.weatherTemp}>{weather ? `${weather.temperature}°C` : '—'}</Text><Text style={styles.cardTitle}>{t.location}</Text><Text style={styles.bodyText}>{weather?.description ?? t.weatherDescription}</Text><Text style={styles.muted}>Live conditions · Open-Meteo</Text></View>}
            {section === 'prices' && <View style={styles.card}><Text style={styles.bodyText}>{marketPrices.length ? 'Latest administrator-submitted rates · BDT / kg.' : t.pricesBody}</Text>{marketPrices.length ? marketPrices.map((item) => <View key={item.id} style={styles.priceRow}><View style={styles.flex}><Text style={styles.cardTitle}>{item.crop_name}</Text><Text style={styles.muted}>{item.market_name} · {new Date(item.recorded_at).toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-BD')}</Text></View><Text style={styles.price}>৳ {item.price} / {item.unit}</Text></View>) : samplePrices.map(([name, value]) => <View key={name} style={styles.priceRow}><Text style={styles.bodyText}>{name}</Text><Text style={styles.price}>{value}</Text></View>)}</View>}
            {section === 'news' && <View style={styles.card}><Text style={styles.bodyText}>{t.newsBody}</Text>{news.length === 0 ? <Text style={styles.muted}>{t.emptyNews}</Text> : news.map((item) => <View key={item.id} style={styles.newsItem}><Text style={styles.cardTitle}>{item.title}</Text><Text style={styles.bodyText}>{item.body}</Text><Text style={styles.muted}>{item.category}</Text></View>)}</View>}
            {section === 'guide' && <View style={styles.card}><Text style={styles.cardTitle}>🌱 Soil and seed</Text><Text style={styles.bodyText}>{t.guideBody}</Text><Text style={styles.cardTitle}>💧 Water wisely</Text><Text style={styles.bodyText}>Check field moisture regularly and avoid unnecessary irrigation after rainfall. Follow local extension guidance for crop-specific schedules.</Text><Text style={styles.cardTitle}>🛡️ Integrated pest management</Text><Text style={styles.bodyText}>Inspect crops often, identify pests before treatment, protect beneficial insects, and follow product labels and local safety guidance.</Text></View>}
            {section === 'scan' && <View style={styles.card}><Text style={styles.bodyText}>{t.scanIntro}</Text><Pressable onPress={selectPhoto} style={styles.secondaryButton}><Text style={styles.secondaryText}>{t.choose}</Text></Pressable>{photo && <Image source={{ uri: photo }} style={styles.preview} resizeMode="cover" />}<Button label={busy ? t.analyzing : t.analyze} onPress={analyzePhoto} disabled={busy || !photoBase64} />{busy && <ActivityIndicator color="#20764b" style={styles.spinner} />}{assessment ? <Text style={styles.result}>{assessment}</Text> : <Text style={styles.muted}>{t.noResult}</Text>}<Text style={styles.disclaimer}>{t.disclaimer}</Text></View>}
            {section === 'profile' && <View style={styles.card}><Text style={styles.cardTitle}>{t.profile}</Text><Text style={styles.bodyText}>{session.user.email}</Text><Text style={styles.muted}>{role}</Text><Pressable onPress={logout} style={styles.profileSignOut}><Text style={styles.signInButtonText}>{t.signOut}</Text></Pressable></View>}
            {section === 'admin' && isAdmin && (
              <View style={[styles.adminLayout, isMobile && styles.adminLayoutMobile]}>
                <View style={[styles.adminSidebar, isMobile && styles.adminSidebarMobile]}>
                  <Text style={styles.adminBrand}>🌱 KRISHIBONDHU</Text>
                  <View style={styles.adminMenuActive}><Text style={styles.adminMenuText}>▦  {t.adminOverview}</Text></View>
                  <View style={styles.adminMenuItem}><Text style={styles.adminMenuText}>♙  {t.userManagement}</Text></View>
                  <View style={styles.adminMenuItem}><Text style={styles.adminMenuText}>◉  {t.newsTitle}</Text></View>
                  <View style={styles.adminMenuItem}><Text style={styles.adminMenuText}>▤  {t.marketTitle}</Text></View>
                  <Text style={styles.adminSidebarFooter}>ADMIN WORKSPACE</Text>
                </View>
                <View style={styles.adminMain}>
                  <Text style={styles.adminWelcome}>{t.adminWelcome}</Text>
                  <View style={styles.adminStats}>
                    <AdminStat label={t.activeFarmers} value={String(users.length)} icon="♙" />
                    <AdminStat label={t.publishedUpdates} value={String(news.length)} icon="▤" />
                    <AdminStat label={t.marketListings} value={String(marketPrices.length)} icon="↗" />
                  </View>
                  <View style={styles.adminGrid}>
              <View style={styles.card}>
                <Text style={styles.cardTitle}>{t.users} ({users.length})</Text>
                <View style={styles.inline}><TextInput value={newUserEmail} onChangeText={setNewUserEmail} placeholder={t.newUserEmail} autoCapitalize="none" style={[styles.input, styles.flex]} /><TextInput value={newUserPassword} onChangeText={setNewUserPassword} placeholder={t.newUserPassword} secureTextEntry style={[styles.input, styles.flex]} /></View>
                <Button label={t.addUser} onPress={addUser} disabled={busy || !newUserEmail || newUserPassword.length < 8} />
                {users.map((user) => <View style={styles.userRow} key={user.id}><View style={styles.flex}>{user.fullName ? <Text style={styles.bodyText}>{user.fullName}</Text> : null}<Text style={styles.muted}>{[user.email, user.phone, user.role].filter(Boolean).join(' · ') || t.contactUnavailable}</Text></View><Pressable onPress={() => deleteUser(user.id)}><Text style={styles.deleteText}>{t.deleteUser}</Text></Pressable></View>)}
              </View>
              <View style={styles.card}>
                <Text style={styles.cardTitle}>{t.addNews}</Text>
                <TextInput value={newTitle} onChangeText={setNewTitle} placeholder={t.newsTitlePlaceholder} style={styles.input} />
                <TextInput value={newBody} onChangeText={setNewBody} placeholder={t.newsBodyPlaceholder} multiline style={[styles.input, styles.multiline]} />
                <Button label={t.save} onPress={publishNews} disabled={busy || !newTitle.trim() || !newBody.trim()} />
                {news.map((item) => <View key={item.id} style={styles.newsItem}><Text style={styles.cardTitle}>{item.title}</Text><Text style={styles.bodyText}>{item.body}</Text><Pressable disabled={busy} onPress={() => deleteNews(item.id)}><Text style={styles.deleteText}>{t.deleteNews}</Text></Pressable></View>)}
              </View>
              <View style={styles.card}>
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
    <View style={styles.featureCard}>
      <Text style={styles.featureEmoji}>{emoji}</Text>
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.bodyText}>{body}</Text>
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

function Button({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  return <Pressable onPress={onPress} disabled={disabled} style={[styles.primaryButton, disabled && styles.buttonDisabled]}><Text style={styles.primaryText}>{label}</Text></Pressable>;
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

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f5f4ea' },
  content: { flex: 1 },
  header: { minHeight: 76, paddingHorizontal: 24, paddingVertical: 12, backgroundColor: '#fbfaf4', borderBottomWidth: 1, borderColor: '#e8e6dc', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 },
  headerMain: { flex: 1, flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 20 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logo: { fontSize: 32 },
  brandName: { fontSize: 21, fontWeight: '800', color: '#155b38' },
  tagline: { fontSize: 12, color: '#718075' },
  headerLinks: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  signInButton: { paddingHorizontal: 15, paddingVertical: 10, borderRadius: 10, backgroundColor: '#e8f2e8' },
  signInButtonText: { color: '#155b38', fontWeight: '700' },
  headerDownloadButton: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10, backgroundColor: '#20764b' },
  headerDownloadText: { color: '#fff', fontWeight: '700' },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  languageToggle: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: 5, borderWidth: 1, borderColor: '#e2eae1', borderRadius: 22, backgroundColor: '#fff' },
  languageLabel: { color: '#78857b', fontSize: 11, fontWeight: '700', minWidth: 23, textAlign: 'center' },
  languageLabelActive: { color: '#155b38' },
  toggleTrack: { width: 35, height: 20, borderRadius: 12, backgroundColor: '#dcebdd', justifyContent: 'center', paddingHorizontal: 2 },
  toggleThumb: { width: 16, height: 16, borderRadius: 9, backgroundColor: '#20764b' },
  toggleThumbRight: { alignSelf: 'flex-end' },
  outlineButton: { borderWidth: 1, borderColor: '#cdd9ce', borderRadius: 18, paddingHorizontal: 14, paddingVertical: 8 },
  buttonText: { color: '#315840', fontWeight: '600' },
  nav: { paddingHorizontal: 18, paddingVertical: 10, gap: 7, backgroundColor: '#fbfaf4', borderBottomWidth: 1, borderColor: '#e8e6dc' },
  navItem: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 22 },
  navSelected: { backgroundColor: '#e7f2e8' },
  navText: { color: '#65736a', fontWeight: '600', fontSize: 13 },
  navTextSelected: { color: '#155b38' },
  page: { width: '100%', maxWidth: 1120, alignSelf: 'center', padding: 24, paddingBottom: 52 },
  landingHero: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 22, padding: 32, borderRadius: 24, backgroundColor: '#eeeedf', marginTop: 16 },
  landingCopy: { flex: 1, flexBasis: 360, paddingVertical: 12 },
  landingButtons: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 20 },
  primaryCta: { backgroundColor: '#20764b', paddingVertical: 13, paddingHorizontal: 18, borderRadius: 10 },
  secondaryCta: { borderWidth: 1, borderColor: '#315840', paddingVertical: 12, paddingHorizontal: 18, borderRadius: 10 },
  secondaryCtaText: { color: '#20764b', fontSize: 15, fontWeight: '700' },
  landingArt: { flex: 1, flexBasis: 260, minHeight: 250, borderRadius: 20, backgroundColor: '#dce7c9', alignItems: 'center', justifyContent: 'center', padding: 20, overflow: 'hidden' },
  landingArtEmoji: { fontSize: 120 },
  landingArtCaption: { color: '#315840', fontSize: 16, fontWeight: '700', marginTop: 4, textAlign: 'center' },
  artBadge: { backgroundColor: '#f8f5e9', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 9, marginTop: 18 },
  artBadgeText: { fontSize: 17 },
  publicOverview: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: -4 },
  overviewCard: { flex: 1, flexBasis: 330, minWidth: 260, backgroundColor: '#fff', borderRadius: 16, borderWidth: 1, borderColor: '#e7e5dc', padding: 18, shadowColor: '#384631', shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
  overviewHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  overviewTitle: { color: '#293b2f', fontSize: 17, fontWeight: '700' },
  overviewLink: { color: '#627265', fontSize: 12, fontWeight: '600' },
  marketPreviewRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 9, borderBottomWidth: 1, borderColor: '#f0f0ea' },
  marketPreviewName: { flex: 1, color: '#36433a', fontSize: 13 },
  marketPreviewValue: { color: '#25372c', fontSize: 13, fontWeight: '700' },
  trendBadge: { width: 34, height: 25, borderRadius: 7, backgroundColor: '#e8f4e8', color: '#408159', textAlign: 'center', overflow: 'hidden', paddingTop: 3 },
  trendBadgeWarm: { backgroundColor: '#fbf0e2', color: '#b57642' },
  featuresHeading: { marginTop: 54, marginBottom: 20 },
  featureGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  featureCard: { flex: 1, flexBasis: 300, minWidth: 250, backgroundColor: '#fff', borderWidth: 1, borderColor: '#e4ebe2', borderRadius: 16, padding: 20 },
  featureEmoji: { fontSize: 28, marginBottom: 12 },
  languageBanner: { flexDirection: 'row', alignItems: 'center', gap: 18, backgroundColor: '#e7f2e5', borderRadius: 16, padding: 22, marginTop: 20 },
  languageBannerIcon: { color: '#20764b', fontSize: 21, fontWeight: '800' },
  backButton: { alignSelf: 'flex-start', paddingVertical: 8, paddingRight: 12 },
  backButtonText: { color: '#287348', fontWeight: '700', fontSize: 14 },
  downloadPage: { marginTop: 16 },
  authWrap: { alignItems: 'center', justifyContent: 'center', paddingVertical: 48 },
  authCard: { width: '100%', maxWidth: 430, padding: 26 },
  hero: { flex: 1, minWidth: 260, maxWidth: 520, justifyContent: 'center', padding: 28, borderRadius: 24, backgroundColor: '#e6ecdc' },
  heroEyebrow: { fontSize: 12, letterSpacing: 1.5, color: '#337750', fontWeight: '800' },
  heroTitle: { fontSize: 34, fontWeight: '800', color: '#174d32', marginTop: 16, lineHeight: 42 },
  heroText: { fontSize: 16, color: '#53675a', lineHeight: 25, marginTop: 12 },
  heroLeaves: { fontSize: 30, marginTop: 25 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 22, borderWidth: 1, borderColor: '#e8e6dc', marginBottom: 18, shadowColor: '#193d24', shadowOpacity: 0.04, shadowRadius: 8, maxWidth: 1000 },
  cardTitle: { fontSize: 18, fontWeight: '700', color: '#234c34', marginBottom: 10 },
  input: { borderWidth: 1, borderColor: '#dce5dc', borderRadius: 10, paddingHorizontal: 13, paddingVertical: 12, fontSize: 15, backgroundColor: '#fff', marginVertical: 6, color: '#24352a' },
  fieldHint: { color: '#79857c', fontSize: 12, marginBottom: 6 },
  multiline: { minHeight: 112, textAlignVertical: 'top' },
  primaryButton: { backgroundColor: '#20764b', paddingVertical: 13, paddingHorizontal: 18, borderRadius: 10, alignItems: 'center', marginTop: 8 },
  primaryText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  buttonDisabled: { opacity: 0.48 },
  switchText: { textAlign: 'center', color: '#287348', fontWeight: '600', marginTop: 16 },
  muted: { color: '#87938a', fontSize: 13, marginTop: 12, lineHeight: 19 },
  pageHeading: { marginTop: 12, marginBottom: 22 },
  eyebrow: { color: '#398057', fontWeight: '800', fontSize: 12, letterSpacing: 1.2, marginBottom: 7 },
  pageTitle: { fontSize: 30, lineHeight: 38, fontWeight: '800', color: '#1e422c' },
  bodyText: { color: '#526057', fontSize: 15, lineHeight: 23, marginBottom: 8 },
  tileGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  tile: { flexGrow: 1, flexBasis: 240, minHeight: 165, backgroundColor: '#fff', borderWidth: 1, borderColor: '#e4ebe2', borderRadius: 16, padding: 18 },
  tileEmoji: { fontSize: 26, marginBottom: 10 },
  tileTitle: { color: '#244c34', fontSize: 16, fontWeight: '700', marginBottom: 6 },
  tileCaption: { color: '#79857c', fontSize: 13, lineHeight: 19, flex: 1 },
  tileArrow: { color: '#26734a', fontSize: 13, fontWeight: '700', marginTop: 14 },
  weatherTemp: { fontSize: 48, color: '#20764b', fontWeight: '800' },
  dashboardWelcome: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 14, marginBottom: 16 },
  dashboardGreeting: { color: '#203c2c', fontSize: 25, lineHeight: 32, fontWeight: '800', marginBottom: 8 },
  weatherPill: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 16, backgroundColor: '#fff', borderWidth: 1, borderColor: '#e6e5dc' },
  weatherPillIcon: { color: '#eca82f', fontSize: 32 },
  weatherPillTemp: { color: '#293b2f', fontSize: 19, fontWeight: '800' },
  weatherPillCaption: { color: '#718075', fontSize: 12 },
  scanPanel: { flexDirection: 'row', alignItems: 'center', gap: 18, padding: 20, minHeight: 170, borderRadius: 19, backgroundColor: '#19724d', marginBottom: 16, overflow: 'hidden' },
  scanIllustration: { width: 92, height: 92, borderWidth: 3, borderColor: '#a8d7b3', borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  scanIllustrationText: { color: '#e5f2e5', fontSize: 52, position: 'absolute' },
  scanIllustrationLeaf: { fontSize: 33 },
  scanPanelTitle: { color: '#fff', fontSize: 22, fontWeight: '800', marginBottom: 7 },
  scanPanelBody: { color: '#e4f0e5', fontSize: 14, lineHeight: 21, marginBottom: 12 },
  scanPanelAction: { color: '#35573c', backgroundColor: '#f5f1e4', alignSelf: 'flex-start', borderRadius: 9, paddingHorizontal: 13, paddingVertical: 9, fontWeight: '700', overflow: 'hidden' },
  scanPanelArrow: { color: '#b9dbbd', fontSize: 26 },
  dashboardSplit: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginBottom: 16 },
  dashboardCard: { flex: 1, flexBasis: 300, minWidth: 250, borderRadius: 16, padding: 20, borderWidth: 1, borderColor: '#e8e6dc' },
  healthCard: { backgroundColor: '#dcebdd' },
  soilCard: { backgroundColor: '#f6f1e4' },
  dashboardCardEyebrow: { color: '#244c34', fontSize: 17, fontWeight: '800', marginBottom: 13 },
  healthStatusRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  healthStatusIcon: { color: '#fff', fontSize: 22, fontWeight: '800', textAlign: 'center', textAlignVertical: 'center', width: 40, height: 40, borderRadius: 24, backgroundColor: '#27784d', overflow: 'hidden' },
  healthStatusText: { flex: 1, color: '#234c34', fontSize: 17, fontWeight: '700', lineHeight: 23 },
  dashboardCardBody: { color: '#55645a', fontSize: 14, lineHeight: 21, marginBottom: 12 },
  soilIllustration: { fontSize: 30, marginVertical: 8 },
  cardLink: { color: '#246b43', fontSize: 13, fontWeight: '800', marginTop: 7 },
  activityCard: { padding: 18, borderWidth: 1, borderColor: '#e8e6dc', borderRadius: 16, backgroundColor: '#fff', marginBottom: 16 },
  activityRow: { flexDirection: 'row', alignItems: 'center', gap: 12, borderTopWidth: 1, borderColor: '#f0f0ea', paddingVertical: 11 },
  activityIcon: { fontSize: 25, width: 40, height: 40, textAlign: 'center', textAlignVertical: 'center', backgroundColor: '#f1f3e7', borderRadius: 22, overflow: 'hidden' },
  activityTitle: { color: '#2c3c31', fontSize: 14, fontWeight: '700' },
  activityArrow: { color: '#78857b', fontSize: 23 },
  priceRow: { paddingVertical: 12, borderBottomWidth: 1, borderColor: '#eff2ee', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  price: { color: '#20764b', fontSize: 17, fontWeight: '800' },
  divider: { height: 1, backgroundColor: '#edf1ec', marginVertical: 18 },
  newsItem: { borderTopWidth: 1, borderColor: '#edf1ec', paddingTop: 14, marginTop: 12 },
  secondaryButton: { borderWidth: 1, borderColor: '#20764b', borderRadius: 10, padding: 12, alignItems: 'center', marginVertical: 12 },
  secondaryText: { color: '#20764b', fontWeight: '700' },
  preview: { width: '100%', height: 250, borderRadius: 12, marginBottom: 10, backgroundColor: '#e5ece3', overflow: 'hidden' } as ImageStyle,
  spinner: { marginTop: 14 },
  result: { color: '#344a3a', fontSize: 15, lineHeight: 24, padding: 14, backgroundColor: '#f1f7f0', borderRadius: 10, marginTop: 14 },
  disclaimer: { color: '#7d6953', fontSize: 12, lineHeight: 18, marginTop: 18 },
  adminGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 18, alignItems: 'flex-start' },
  inline: { flexDirection: 'row', gap: 8 },
  flex: { flex: 1 },
  userRow: { flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderColor: '#edf1ec', paddingVertical: 11 },
  profileSignOut: { alignSelf: 'flex-start', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 9, backgroundColor: '#e8f2e8', marginTop: 18 },
  deleteText: { color: '#bd4646', fontWeight: '700', padding: 8 },
  notice: { backgroundColor: '#fff6db', color: '#6f5822', padding: 12, borderRadius: 9, marginBottom: 14 },
  setupHint: { color: '#9a7630', textAlign: 'center', marginTop: 18, lineHeight: 21 },
  downloadOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 8 },
  downloadOption: { flex: 1, flexBasis: 250, minWidth: 220, padding: 16, borderRadius: 14, backgroundColor: '#fff', borderWidth: 1, borderColor: '#e1e9df' },
  downloadOptionTitle: { fontSize: 16, fontWeight: '700', color: '#244c34', marginBottom: 8 },
  downloadButton: { backgroundColor: '#20764b', paddingVertical: 11, paddingHorizontal: 14, borderRadius: 9, alignItems: 'center', marginTop: 14 },
  downloadButtonDisabled: { opacity: 0.58 },
  downloadButtonText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  downloadUnavailable: { color: '#8a6e31', fontSize: 12, lineHeight: 18, marginTop: 14 },
  bottomNav: { minHeight: 66, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', backgroundColor: '#fff', borderTopWidth: 1, borderColor: '#e5e6db', paddingBottom: 5, paddingTop: 4 },
  bottomNavItem: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2, minHeight: 55 },
  bottomNavIcon: { color: '#788078', fontSize: 22, lineHeight: 25 },
  bottomNavIconActive: { color: '#20764b' },
  bottomNavText: { color: '#727b73', fontSize: 11, fontWeight: '600' },
  bottomNavTextActive: { color: '#20764b', fontWeight: '800' },
  adminLayout: { flexDirection: 'row', alignItems: 'flex-start', gap: 18, marginTop: 8 },
  adminLayoutMobile: { flexDirection: 'column' },
  adminSidebar: { width: 195, minHeight: 550, padding: 16, borderRadius: 15, backgroundColor: '#263846' },
  adminSidebarMobile: { width: '100%', minHeight: 0 },
  adminBrand: { color: '#fff', fontSize: 13, fontWeight: '800', marginBottom: 25 },
  adminMenuActive: { backgroundColor: '#3e5360', borderRadius: 9, padding: 11, marginBottom: 7 },
  adminMenuItem: { padding: 11, marginBottom: 5 },
  adminMenuText: { color: '#e5ecee', fontSize: 12, fontWeight: '600' },
  adminSidebarFooter: { color: '#a5b3b8', fontSize: 9, letterSpacing: 1.2, marginTop: 24, paddingHorizontal: 10 },
  adminMain: { flex: 1, minWidth: 0 },
  adminWelcome: { color: '#64716b', fontSize: 14, marginBottom: 14 },
  adminStats: { flexDirection: 'row', flexWrap: 'wrap', gap: 11, marginBottom: 16 },
  adminStat: { flex: 1, flexBasis: 150, minWidth: 125, padding: 15, borderRadius: 13, backgroundColor: '#fff', borderWidth: 1, borderColor: '#e8e6dc' },
  adminStatIcon: { width: 30, height: 30, borderRadius: 9, backgroundColor: '#e8f2e8', alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  adminStatIconText: { color: '#2c784e', fontSize: 16, fontWeight: '800' },
  adminStatLabel: { color: '#69766d', fontSize: 11, lineHeight: 16 },
  adminStatValue: { color: '#263a2d', fontSize: 23, fontWeight: '800', marginTop: 4 },
  footer: { color: '#94a097', fontSize: 12, textAlign: 'center', marginTop: 36 },
});
