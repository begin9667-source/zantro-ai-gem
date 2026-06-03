import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "my" | "en";

const dict = {
  my: {
    appName: "Zantro",
    tagline: "မြန်မာ Digital Marketplace ပရီမီယံ",
    home: "ပင်မ",
    explore: "ရှာဖွေ",
    favorites: "နှစ်သက်ရာ",
    orders: "Order များ",
    profile: "ပရိုဖိုင်",
    search: "ထုတ်ကုန်များ ရှာဖွေပါ...",
    categories: "အမျိုးအစားများ",
    featured: "Featured ထုတ်ကုန်များ",
    trending: "လူကြိုက်များနေသော",
    newArrivals: "အသစ်ရောက်ရှိ",
    viewAll: "အားလုံးကြည့်ရန်",
    addToFavorites: "Favorites သို့ထည့်ရန်",
    removeFavorite: "Favorites မှဖယ်ရှား",
    buyNow: "ယခုဝယ်ယူရန်",
    price: "ဈေးနှုန်း",
    description: "ဖော်ပြချက်",
    reviews: "သုံးသပ်ချက်များ",
    rating: "အဆင့်သတ်မှတ်ချက်",
    sales: "ဝယ်ယူမှု",
    checkout: "ငွေပေးချေရန်",
    paymentMethod: "ငွေပေးချေနည်း",
    uploadScreenshot: "ငွေပေးချေပြီးကြောင်း ဓာတ်ပုံတင်ပါ",
    senderName: "ပေးပို့သူအမည်",
    senderPhone: "ပေးပို့သူဖုန်း",
    transactionId: "Transaction ID",
    submit: "တင်သွင်းရန်",
    cancel: "ပယ်ဖျက်ရန်",
    verifying: "AI က စစ်ဆေးနေပါသည်...",
    orderApproved: "Order အတည်ပြုပြီးပါပြီ",
    orderPending: "စစ်ဆေးနေဆဲ",
    orderRejected: "ပယ်ချခံရသည်",
    download: "Download လုပ်ရန်",
    signIn: "Sign In",
    signUp: "Sign Up",
    signOut: "Sign Out",
    email: "အီးမေးလ်",
    password: "လျှို့ဝှက်နံပါတ်",
    continueWithGoogle: "Google ဖြင့်ဆက်လုပ်ရန်",
    continueAsTelegram: "Telegram ဖြင့်ဆက်လုပ်ရန်",
    language: "ဘာသာစကား",
    theme: "Theme",
    light: "Light",
    dark: "Dark",
    system: "System",
    empty: "ဘာမှမရှိသေးပါ",
    loading: "ဖွင့်နေသည်...",
    free: "အခမဲ့",
    save: "သိမ်းရန်",
    notifications: "အသိပေးချက်များ",
    settings: "Settings",
    referral: "ဖိတ်ခေါ်ခြင်း",
    vip: "VIP",
    points: "Points",
    discount: "လျှော့စျေး",
    sortNewest: "အသစ်ဆုံး",
    sortBestSelling: "ရောင်းအားအများဆုံး",
    sortPriceLow: "ဈေးနည်းမှများ",
    sortPriceHigh: "ဈေးများမှနည်း",
    sortTopRated: "Rating အမြင့်ဆုံး",
    backToHome: "ပင်မစာမျက်နှာ",
    orderNumber: "Order နံပါတ်",
    total: "စုစုပေါင်း",
    paymentSentTo: "ငွေပေးပို့ရန် အကောင့်",
    accountName: "အကောင့်အမည်",
    accountNumber: "အကောင့်နံပါတ်",
    yourOrders: "သင်၏ Order များ",
    noOrders: "Order များ မရှိသေးပါ",
    pendingPayment: "ငွေပေးချေရန် စောင့်ဆိုင်းနေသည်",
    aiConfidence: "AI ယုံကြည်မှု",
    extractedInfo: "ထုတ်ယူရရှိသော အချက်အလက်",
  },
  en: {
    appName: "Zantro",
    tagline: "Premium digital marketplace for Myanmar",
    home: "Home",
    explore: "Explore",
    favorites: "Favorites",
    orders: "Orders",
    profile: "Profile",
    search: "Search products...",
    categories: "Categories",
    featured: "Featured",
    trending: "Trending Now",
    newArrivals: "New Arrivals",
    viewAll: "View all",
    addToFavorites: "Add to favorites",
    removeFavorite: "Remove favorite",
    buyNow: "Buy Now",
    price: "Price",
    description: "Description",
    reviews: "Reviews",
    rating: "Rating",
    sales: "sales",
    checkout: "Checkout",
    paymentMethod: "Payment Method",
    uploadScreenshot: "Upload payment screenshot",
    senderName: "Sender Name",
    senderPhone: "Sender Phone",
    transactionId: "Transaction ID",
    submit: "Submit",
    cancel: "Cancel",
    verifying: "AI is verifying...",
    orderApproved: "Order approved",
    orderPending: "Pending review",
    orderRejected: "Order rejected",
    download: "Download",
    signIn: "Sign In",
    signUp: "Sign Up",
    signOut: "Sign Out",
    email: "Email",
    password: "Password",
    continueWithGoogle: "Continue with Google",
    continueAsTelegram: "Continue with Telegram",
    language: "Language",
    theme: "Theme",
    light: "Light",
    dark: "Dark",
    system: "System",
    empty: "Nothing here yet",
    loading: "Loading...",
    free: "Free",
    save: "Save",
    notifications: "Notifications",
    settings: "Settings",
    referral: "Referrals",
    vip: "VIP",
    points: "Points",
    discount: "Discount",
    sortNewest: "Newest",
    sortBestSelling: "Best selling",
    sortPriceLow: "Price: low to high",
    sortPriceHigh: "Price: high to low",
    sortTopRated: "Top rated",
    backToHome: "Back to home",
    orderNumber: "Order #",
    total: "Total",
    paymentSentTo: "Send payment to",
    accountName: "Account name",
    accountNumber: "Account number",
    yourOrders: "Your Orders",
    noOrders: "No orders yet",
    pendingPayment: "Awaiting payment",
    aiConfidence: "AI confidence",
    extractedInfo: "Extracted info",
  },
};

export type Dict = Record<keyof typeof dict.my, string>;
const dicts: Record<Lang, Dict> = dict;
type Ctx = { lang: Lang; t: Dict; setLang: (l: Lang) => void };
const I18nContext = createContext<Ctx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("my");
  useEffect(() => {
    const saved = (typeof window !== "undefined" && localStorage.getItem("zantro:lang")) as Lang | null;
    if (saved === "my" || saved === "en") setLangState(saved);
  }, []);
  const setLang = (l: Lang) => {
    setLangState(l);
    if (typeof window !== "undefined") localStorage.setItem("zantro:lang", l);
  };
  return (
    <I18nContext.Provider value={{ lang, t: dict[lang], setLang }}>{children}</I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n outside provider");
  return ctx;
}

export function pickLocalized<T extends Record<string, unknown>>(row: T, key: string, lang: Lang): string {
  const v = (row as Record<string, unknown>)[`${key}_${lang}`] ?? (row as Record<string, unknown>)[`${key}_en`] ?? (row as Record<string, unknown>)[key];
  return typeof v === "string" ? v : "";
}
