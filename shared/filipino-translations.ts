/**
 * Filipino Language Translation Support
 * Contains common translations used in the application
 */

export const FilipinoTranslations = {
  // Common Terms
  dashboard: "Dashboard",
  dashboard_tagalog: "Dasbord",
  
  // User Roles
  owner: "May-ari",
  admin: "Tagapangasiwa",
  country_manager: "Tagapamahala ng Bansa",
  regional_manager: "Tagapamahala ng Rehiyon",
  city_manager: "Tagapamahala ng Lungsod",
  area_manager: "Tagapamahala ng Lugar",
  agent: "Ahente",
  player: "Manlalaro",
  
  // Transaction Terms
  deposit: "Deposito",
  withdrawal: "Pag-withdraw",
  transaction: "Transaksyon",
  transfer: "Paglipat",
  balance: "Balanse",
  commission: "Komisyon",
  rebate: "Rebate",
  
  // Status Terms
  pending: "Nakabinbin",
  completed: "Kumpleto",
  approved: "Inaprubahan",
  rejected: "Tinanggihan",
  processing: "Pinoproseso",
  failed: "Nabigo",
  active: "Aktibo",
  inactive: "Hindi aktibo",
  
  // Banking Terms
  account_number: "Numero ng Account",
  bank_name: "Pangalan ng Bangko",
  e_wallet: "E-Wallet",
  account_holder: "May-ari ng Account",
  
  // Time-related
  today: "Ngayon",
  yesterday: "Kahapon",
  this_week: "Ngayong Linggo",
  last_week: "Nakaraang Linggo",
  this_month: "Ngayong Buwan",
  last_month: "Nakaraang Buwan",
  
  // Report-related
  report: "Ulat",
  analytics: "Analytics",
  performance: "Pagganap",
  revenue: "Kita",
  expenses: "Gastos",
  profit: "Tubo",
  loss: "Lugi",
  
  // Actions
  login: "Mag-login",
  logout: "Mag-logout",
  register: "Magparehistro",
  submit: "Ipasa",
  cancel: "Kanselahin",
  approve: "Aprubahan",
  reject: "Tanggihan",
  edit: "I-edit",
  delete: "Burahin",
  save: "I-save",
  confirm: "Kumpirmahin",
  
  // Validation Messages
  required_field: "Kinakailangang field",
  invalid_input: "Hindi wastong input",
  success_message: "Matagumpay na operasyon",
  error_message: "May naganap na error",
  
  // Help Text
  help: "Tulong",
  faq: "Mga Madalas Itanong",
  contact_support: "Makipag-ugnay sa Suporta"
};

/**
 * Get a Filipino translation for a key
 * @param key The translation key
 * @param fallback Optional fallback if translation doesn't exist
 * @returns The translated text or fallback
 */
export function getFilipinoTranslation(key: string, fallback?: string): string {
  // @ts-ignore - index signature
  const translation = FilipinoTranslations[key];
  return translation || fallback || key;
}

/**
 * Shorthand function to get Filipino translation
 */
export const t = getFilipinoTranslation;