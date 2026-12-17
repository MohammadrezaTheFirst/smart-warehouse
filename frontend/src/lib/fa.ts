/** Persian labels and display helpers for the ops console */

export const CITY_PRESETS = [
  { name: 'تهران', latitude: 35.6892, longitude: 51.389 },
  { name: 'مشهد', latitude: 36.2605, longitude: 59.6168 },
  { name: 'اصفهان', latitude: 32.6546, longitude: 51.668 },
  { name: 'شیراز', latitude: 29.5918, longitude: 52.5837 },
  { name: 'تبریز', latitude: 38.0962, longitude: 46.2738 },
  { name: 'کرج', latitude: 35.84, longitude: 50.9391 },
  { name: 'اهواز', latitude: 31.3183, longitude: 48.6706 },
  { name: 'رشت', latitude: 37.2808, longitude: 49.5832 },
  { name: 'کرمان', latitude: 30.2839, longitude: 57.0834 },
  { name: 'یزد', latitude: 31.8974, longitude: 54.3569 },
] as const

const WAREHOUSE_FA: Record<string, string> = {
  Tehran: 'تهران',
  Karaj: 'کرج',
  Qom: 'قم',
  Mashhad: 'مشهد',
  Isfahan: 'اصفهان',
  Shiraz: 'شیراز',
  Tabriz: 'تبریز',
  Ahvaz: 'اهواز',
  Rasht: 'رشت',
  Sari: 'ساری',
  Kerman: 'کرمان',
  Yazd: 'یزد',
  'Bandar Abbas': 'بندرعباس',
  Arak: 'اراک',
  Hamadan: 'همدان',
  Qazvin: 'قزوین',
  Zanjan: 'زنجان',
  Urmia: 'ارومیه',
  Sanandaj: 'سنندج',
  Kermanshah: 'کرمانشاه',
  Bushehr: 'بوشهر',
  Gorgan: 'گرگان',
  Birjand: 'بیرجند',
  Zahedan: 'زاهدان',
  Bojnurd: 'بجنورد',
  Khorramabad: 'خرم‌آباد',
  Ilam: 'ایلام',
  Semnan: 'سمنان',
  Kashan: 'کاشان',
  Qeshm: 'قشم',
  Kish: 'کیش',
  Abadan: 'آبادان',
  Saveh: 'ساوه',
}

const PRODUCT_FA: Record<string, string> = {
  PS5: 'پلی‌استیشن ۵',
  IP15: 'آیفون ۱۵',
  S24: 'سامسونگ گلکسی S24',
  XBX: 'ایکس‌باکس سریز X',
  NSW: 'نینتندو سوییچ',
  LTP1: 'لپ‌تاپ گیمینگ',
  MON1: 'مانیتور ۲۷ اینچ',
  KB01: 'کیبورد مکانیکی',
  MS01: 'ماوس گیمینگ',
  HD01: 'اس‌اس‌دی ۱ ترابایت',
  TV55: 'تلویزیون ۵۵ اینچ',
  CAM1: 'دوربین مداربسته',
  VAC1: 'جاروبرقی رباتیک',
  REF1: 'یخچال',
  WM01: 'ماشین لباسشویی',
  MW01: 'مایکروویو',
  AC01: 'کولر گازی',
  TB01: 'تبلت',
  SP01: 'اسپیکر بلوتوث',
  HP01: 'هدفون بی‌سیم',
}

const STATUS_FA: Record<string, string> = {
  Pending: 'در انتظار',
  Completed: 'تکمیل‌شده',
}

export function warehouseFa(name: string): string {
  return WAREHOUSE_FA[name] ?? name
}

export function productFa(sku: string, fallbackName?: string): string {
  return PRODUCT_FA[sku] ?? fallbackName ?? sku
}

export function statusFa(status: string): string {
  return STATUS_FA[status] ?? status
}

export function formatNumber(value: number, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat('fa-IR', options).format(value)
}

export function formatRial(value: number): string {
  return `${formatNumber(Math.round(value))} ریال`
}

export function formatHours(value: number): string {
  if (value < 1) return `${formatNumber(Math.round(value * 60))} دقیقه`
  const hours = Math.floor(value)
  const minutes = Math.round((value - hours) * 60)
  if (minutes === 0) return `${formatNumber(hours)} ساعت`
  return `${formatNumber(hours)} ساعت و ${formatNumber(minutes)} دقیقه`
}

export function formatKm(value: number): string {
  return `${formatNumber(value, { maximumFractionDigits: 1, minimumFractionDigits: 1 })} کیلومتر`
}

export function translateApiError(message: string): string {
  if (
    message === 'Failed to fetch' ||
    message.includes('NetworkError') ||
    message.includes('ECONNREFUSED')
  ) {
    return 'ارتباط با API برقرار نشد. سرور پایتون را در ترمینال پروژه با دستور «uvicorn app.main:app --reload» اجرا کنید.'
  }
  if (message.includes('No warehouse can fulfill')) {
    return 'هیچ انباری نمی‌تواند این سفارش را تأمین کند.'
  }
  if (message.includes('One or more products were not found')) {
    return 'یک یا چند محصول پیدا نشد.'
  }
  if (message.includes('Insufficient stock')) {
    return 'موجودی کافی در انبار انتخاب‌شده وجود ندارد.'
  }
  if (message.includes('Request failed')) {
    return 'درخواست ناموفق بود. مطمئن شوید API پایتون روی پورت ۸۰۰۰ در حال اجراست.'
  }
  return message
}
