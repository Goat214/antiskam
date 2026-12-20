import { normalizeText, extractUrls, quoteAround } from '../utils/text';

/* ---------- Matn (SMS / shartnoma) qoidalari ---------- */
const TEXT_RULES = [
  {
    title: "Oldindan to'lov talabi",
    re: /oldindan\s+to'?lov|avans|predoplat|oldindan\s+pul|buyurtma\s+uchun\s+to'?lov\s+qiling/i,
    weight: 25,
    types: ['sms', 'contract'],
    explanation: "Firibgarlarda pulni oldindan so'rash keng tarqalgan. Tovar yoki xizmat olmasdan turib pul o'tkazish xavfli.",
  },
  {
    title: "Karta yoki maxfiy kod so'ralmoqda",
    re: /karta\s+(?:raqam|ma'lumot|rekvizit)\w*|\bcvv\b|\bcvc\b|sms\s*kod|tasdiqlash\s+kod\w*|pin[-\s]?kod|amal\s+qilish\s+muddati|parolingiz/i,
    weight: 35,
    types: ['sms'],
    explanation: "Haqiqiy bank yoki xizmat hech qachon SMS-kod, PIN yoki CVV so'ramaydi. Bu karta orqali pul o'g'irlash belgisi.",
  },
  {
    title: "Yutuq / bonus / sovg'a va'dasi",
    re: /yutuq|yutib\s+oldingiz|sovg'a|bonus|tabriklaymiz|g'olib\s+bo'ldingiz|mukofot/i,
    weight: 20,
    types: ['sms'],
    explanation: "Qatnashmagan tanlovdan yutuq yoki kutilmagan bonus — odatda havolaga bosdirish yoki pul olish uchun ishlatiladigan qopqon.",
  },
  {
    title: "Haddan tashqari kafolat va'dasi",
    re: /100\s*%\s*(?:kafolat|foyda|natija|daromad)|kafolatlangan\s+(?:daromad|foyda)|risk(?:siz|\s+yo'q)|zarar\s+ko'rmaysiz/i,
    weight: 25,
    types: ['sms', 'contract'],
    explanation: "Hech bir investitsiya yoki daromad 100% kafolatlanmaydi. Bunday va'da — ishonch qozonish uchun ishlatiladigan odatiy usul.",
  },
  {
    title: "Shoshirish va bosim",
    re: /shoshiling|bugun\s+oxirgi|faqat\s+\d+\s*(?:soat|daqiqa|kun)|zudlik\s+bilan|darhol|oxirgi\s+imkoniyat|muddati\s+tugaydi|hoziroq/i,
    weight: 15,
    types: ['sms'],
    explanation: "Qaror qabul qilishga vaqt bermaslik — firibgarlikda ishlatiladigan psixologik bosim usuli.",
  },
  {
    title: "Rasmiy tashkilot nomidan murojaat",
    re: /bank\s+(?:xodimi|xavfsizlik)|karta(?:ngiz)?\s+bloklan\w*|hisobingiz\s+bloklan\w*|markaziy\s+bank|soliq\s+qo'mitasi|politsiya|prokuratura/i,
    weight: 22,
    types: ['sms'],
    explanation: "Firibgarlar ko'pincha bank yoki davlat organi nomidan qo'rqitib, shaxsiy ma'lumot so'raydi. Rasmiy raqamga o'zingiz qo'ng'iroq qilib tekshiring.",
  },
  {
    title: "Oson daromad taklifi",
    re: /uydan\s+turib|kuniga\s+\$?\s*\d+|oson\s+daromad|tajribasiz|oyiga\s+\d+\s*(?:\$|dollar|mln|million)|pul\s+ishlang/i,
    weight: 20,
    types: ['sms'],
    explanation: "Kam mehnat evaziga yuqori daromad va'dasi ko'pincha piramida, 'ish' yoki investitsiya firibgarligiga olib boradi.",
  },
  {
    title: "Kripto / forex / investitsiya taklifi",
    re: /kripto|forex|usdt|bitcoin|investitsiya\s+qiling|treyding/i,
    weight: 12,
    types: ['sms'],
    explanation: "Notanish manbadan kelgan kripto yoki forex takliflari ko'p hollarda firibgarlik bilan bog'liq.",
  },
  {
    title: "Telegram orqali bog'lanish talabi",
    re: /telegram\s+orqali|t\.me\/\S+|bog'laning\s*:?\s*@\w+/i,
    weight: 8,
    types: ['sms'],
    explanation: "Muloqotni nazorat qilinmaydigan messenjerga ko'chirish — firibgarlarda tez-tez uchraydi.",
  },

  /* ----- Shartnoma ----- */
  {
    title: "Kunlik foizli jarima (penya)",
    re: /kuniga\s+\d+(?:[.,]\d+)?\s*%/i,
    weight: 25,
    types: ['contract'],
    explanation: "Kunlik foiz yil hisobida juda katta summaga aylanadi. Jarima chegarasi (maksimal summa) belgilanganmi — tekshiring.",
  },
  {
    title: "Penya / jarima bandi",
    re: /penya|jarima|neustoyka/i,
    weight: 14,
    types: ['contract'],
    explanation: "Jarima miqdori, hisoblash tartibi va yuqori chegarasi aniq yozilganiga e'tibor bering. Bir tomonlama jarimalar xavfli.",
  },
  {
    title: "Avtomatik uzaytirish",
    re: /avtomatik\s+(?:ravishda\s+)?(?:uzaytir|yangilan)\w*|prolongatsiya/i,
    weight: 20,
    types: ['contract'],
    explanation: "Shartnoma siz xabardor bo'lmasdan uzayib, qo'shimcha to'lovlarga olib kelishi mumkin. Bekor qilish muddatini aniqlang.",
  },
  {
    title: "Bir tomonlama o'zgartirish huquqi",
    re: /bir\s+tomonlama|o'z\s+xohishiga\s+ko'ra|oldindan\s+xabar\s+bermasdan|shartlarni\s+o'zgartirish\s+huquqi/i,
    weight: 25,
    types: ['contract'],
    explanation: "Bir tomon shartlarni istalgan vaqtda o'zgartira olsa, ikkinchi tomon himoyasiz qoladi.",
  },
  {
    title: "Qo'shimcha / yashirin to'lovlar",
    re: /qo'shimcha\s+(?:to'lov|haq|komissiya)|xizmat\s+haqi|komissiya/i,
    weight: 12,
    types: ['contract'],
    explanation: "Asosiy narxdan tashqari qo'shimcha haqlar umumiy xarajatni oshiradi. Barcha to'lovlar ro'yxatini so'rang.",
  },
  {
    title: "Javobgarlikdan ozod bo'lish / pul qaytarilmasligi",
    re: /javobgar\s+emas|javobgarlikdan\s+ozod|da'vo\s+qabul\s+qilinmaydi|qaytarilmaydi/i,
    weight: 22,
    types: ['contract'],
    explanation: "Tomon barcha xatar va zararni sizga yuklayotgan bo'lishi mumkin. Pul qaytarish shartlarini aniqlang.",
  },
  {
    title: "Bekor qilish uchun jarima",
    re: /bekor\s+qil\w*[^.]{0,60}(?:jarima|to'lov|haq)/i,
    weight: 20,
    types: ['contract'],
    explanation: "Shartnomadan chiqish uchun to'lov talab qilinsa, chiqish qiyinlashadi. Miqdorni oldindan bilib oling.",
  },
  {
    title: "Depozit / garov / kafil talabi",
    re: /depozit|garov|kafil/i,
    weight: 10,
    types: ['contract'],
    explanation: "Depozit qachon va qanday sharoitda qaytarilishi aniq yozilganmi — tekshiring.",
  },
];

/* ---------- Havola qoidalari ---------- */
const BAD_TLDS = ['xyz', 'top', 'click', 'icu', 'buzz', 'cfd', 'vip', 'work', 'loan', 'site', 'online', 'shop', 'live', 'monster', 'rest', 'gq', 'tk', 'ml', 'cf'];
const SHORTENERS = ['bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'cutt.ly', 'is.gd', 'rb.gy', 'shorturl.at', 'ow.ly'];
const BRANDS = [
  ['payme', 'payme.uz'], ['click', 'click.uz'], ['uzum', 'uzum.uz'], ['paynet', 'paynet.uz'],
  ['uzcard', 'uzcard.uz'], ['humo', 'humocard.uz'], ['olx', 'olx.uz'], ['gov', 'gov.uz'],
];
const BAIT_WORDS = /login|verify|secure|bonus|gift|free|prize|yutuq|sovga|promo|claim/i;

function analyzeUrl(raw) {
  const flags = [];
  let u;
  try {
    u = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : 'https://' + raw);
  } catch {
    return [{ title: "Havola shakli noto'g'ri", quote: raw, weight: 15, explanation: "Havola to'g'ri formatda emas. Bunday manzillarni ochmaslik tavsiya etiladi." }];
  }
  const host = u.hostname.toLowerCase();
  const tld = host.split('.').pop();

  if (u.protocol === 'http:')
    flags.push({ title: 'Himoyalanmagan ulanish (http)', quote: raw, weight: 12, explanation: "Havola shifrlanmagan (https emas). Bunday saytda karta yoki parol kiritish xavfli." });
  if (BAD_TLDS.includes(tld))
    flags.push({ title: `Shubhali domen zonasi (.${tld})`, quote: host, weight: 25, explanation: "Bu arzon zonalar firibgar saytlarda ko'p ishlatiladi. Rasmiy xizmatlar odatda .uz, .com kabi zonalardan foydalanadi." });
  if (SHORTENERS.includes(host))
    flags.push({ title: 'Qisqartirilgan havola', quote: raw, weight: 20, explanation: "Qisqa havola haqiqiy manzilni yashiradi. Qayerga olib borishini oldindan bilib bo'lmaydi." });
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host))
    flags.push({ title: 'Domen o\'rniga IP manzil', quote: host, weight: 30, explanation: "Rasmiy xizmatlar domen nomidan foydalanadi. IP manzil bilan berilgan havola odatda shubhali." });
  if (host.includes('xn--'))
    flags.push({ title: 'Taqlid qiluvchi (punycode) domen', quote: host, weight: 30, explanation: "Maxsus belgilar yordamida mashhur sayt nomiga o'xshatib yasalgan domen bo'lishi mumkin." });
  if (raw.includes('@'))
    flags.push({ title: "Havola ichida '@' belgisi", quote: raw, weight: 25, explanation: "'@' belgisi havolaning haqiqiy manzilini yashirish uchun ishlatilishi mumkin." });

  const labels = host.split(/[.-]/);
  for (const [token, official] of BRANDS) {
    const isOfficial = host === official || host.endsWith('.' + official);
    if (labels.includes(token) && !isOfficial) {
      flags.push({ title: `"${token}" nomiga taqlid ehtimoli`, quote: host, weight: 35, explanation: `Domen "${token}" so'zini o'z ichiga oladi, lekin rasmiy manzil (${official}) emas. Bu soxta sayt belgisi bo'lishi mumkin.` });
      break;
    }
  }
  if ((host.match(/-/g) || []).length >= 2 || host.split('.').length >= 5)
    flags.push({ title: "G'alati uzun yoki murakkab domen", quote: host, weight: 12, explanation: "Ko'p chiziqcha yoki ko'p pastki domenlar soxta saytlarda tez-tez uchraydi." });
  if (BAIT_WORDS.test(host + u.pathname))
    flags.push({ title: "Jalb qiluvchi so'zlar (login, bonus, gift...)", quote: host + u.pathname, weight: 12, explanation: "Havolada 'bonus', 'free', 'verify' kabi so'zlar bor — bu ko'pincha ma'lumot yig'uvchi sahifalarda uchraydi." });
  return flags;
}

/* ---------- Javob matnlari ---------- */
function buildSummary(type, level, count) {
  if (level === 'high')
    return type === 'contract'
      ? `Shartnomada ${count} ta jiddiy xavfli band topildi. Imzolashdan oldin bu bandlarni albatta aniqlashtiring yoki yurist bilan maslahatlashing.`
      : `Matnda ${count} ta kuchli firibgarlik belgisi aniqlandi. Ehtiyot bo'ling: pul o'tkazmang va shaxsiy ma'lumot bermang.`;
  if (level === 'medium')
    return `Topilgan ${count} ta belgi ehtiyotkorlikni talab qiladi. Bu firibgarlik degani emas, lekin ishonishdan oldin qo'shimcha tekshirish kerak.`;
  return type === 'url'
    ? "Havola manzilida aniq xavfli belgilar topilmadi. Lekin sahifa ichi tekshirilmadi — baribir ehtiyot bo'ling."
    : "Matnda aniq xavfli belgilar topilmadi. Baribir, pul yoki shaxsiy ma'lumot so'ralsa, manbani mustaqil tekshiring.";
}

const ADVICE = {
  high: {
    sms: "Havolani bosmang, pul o'tkazmang, kod yoki karta ma'lumotini aytmang. Rasmiy tashkilotga o'zingiz topgan telefon raqami orqali murojaat qiling.",
    url: "Havolani ochmang va u yerda hech qanday ma'lumot kiritmang. Rasmiy saytni qidiruv orqali o'zingiz toping.",
    contract: "Hozircha imzolamang. Xavfli bandlarni yozma ravishda o'zgartirishni talab qiling va imkon bo'lsa yurist ko'rigidan o'tkazing.",
  },
  medium: {
    sms: "Shoshilmang. Jo'natuvchini boshqa kanal (rasmiy sayt, ishonchli telefon) orqali tekshiring, so'ng qaror qiling.",
    url: "Rasmiy manba ekanligiga ishonch hosil qilmaguncha shaxsiy ma'lumot kiritmang.",
    contract: "Belgilangan bandlarni aniqlashtiring va o'zgartirishni so'rang. Barcha kelishuvlar yozma bo'lsin.",
  },
  low: {
    sms: "Aniq xavf ko'rinmayapti, lekin noma'lum manbaga pul yoki maxfiy ma'lumot bermang.",
    url: "Manzil shubhasiz ko'rinadi, ammo sahifada karta yoki parol kiritishdan oldin brauzerdagi qulf (https) belgisini tekshiring.",
    contract: "Katta xavf ko'rinmayapti. Baribir muddatlar, to'lovlar va bekor qilish shartlarini diqqat bilan o'qib chiqing.",
  },
};

const QUESTIONS = {
  sms: ["Siz kim ekaningizni qanday tasdiqlay olasiz (rasmiy aloqa kanali)?", "Nega aynan menga yozyapsiz va mening ma'lumotlarimni qayerdan oldingiz?", "Bu taklif rasmiy saytda ko'rsatilganmi?", "Pul/ma'lumot nima uchun kerak va u bilan nima qilinadi?"],
  url: ["Bu havolani sizga kim va nima uchun yubordi?", "Rasmiy sayt manzili aynan shumi?", "Bu sahifa nima uchun mening ma'lumotlarimni so'rayapti?"],
  contract: ["Barcha to'lovlar (asosiy va qo'shimcha) umumiy summasi qancha?", "Shartnomani muddatidan oldin bekor qilsam, nima to'layman?", "Jarima/penyaning maksimal chegarasi bormi?", "Shartlar o'zgarsa, menga qanday va qachon xabar beriladi?", "Nizo chiqsa, qaysi sud yoki tartib qo'llaniladi?"],
};

/* ---------- Asosiy funksiya ---------- */
export function mockAnalyze(type, rawText) {
  const original = String(rawText);
  const text = normalizeText(original);
  let flags = [];

  if (type === 'url') {
    flags = analyzeUrl(text.trim().split(/\s+/)[0]);
  } else {
    for (const rule of TEXT_RULES) {
      if (!rule.types.includes(type)) continue;
      const m = rule.re.exec(text);
      if (m) {
        flags.push({
          title: rule.title,
          quote: quoteAround(original, m.index, m[0].length),
          explanation: rule.explanation,
          weight: rule.weight,
        });
      }
    }
    if (type === 'sms') {
      extractUrls(text).slice(0, 2).forEach((url) => {
        analyzeUrl(url).forEach((f) => flags.push({ ...f, title: `Xabardagi havola: ${f.title}`, weight: Math.round(f.weight * 0.8) }));
      });
    }
  }

  flags.sort((a, b) => b.weight - a.weight);
  const total = flags.reduce((s, f) => s + f.weight, 0);
  const score = flags.length ? Math.min(98, Math.max(total, 12)) : 8;
  const level = score <= 30 ? 'low' : score < 70 ? 'medium' : 'high';
  const top = flags.slice(0, 7);

  return {
    risk_score: score,
    summary: buildSummary(type, level, top.length),
    red_flags: top.map(({ title, quote, explanation }) => ({ title, quote, explanation })),
    advice: ADVICE[level][type],
    questions_to_ask: QUESTIONS[type],
  };
}
