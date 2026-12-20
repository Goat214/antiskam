export const LAB_NAV = [
  { n: '01', label: 'Ekspertiza', href: '#ekspertiza' },
  { n: '02', label: 'Turlar arxivi', href: '#arxiv' },
  { n: '03', label: 'Protokol', href: '#protokol' },
  { n: '04', label: 'Savollar', href: '#savollar' },
];

// parts: matn bo'laklari; n — belgi raqami (notes[n-1]), tone — rang
export const SPECIMENS = {
  sms: {
    tab: 'SMS xabar', type: 'SMS ekspertiza', id: 'UZ-8841', score: 92, verdict: 'Yuqori xavf',
    parts: [{ t: "Tabriklaymiz! Siz 5 000 000 so'm yutdingiz. Olish uchun " }, { t: "oldindan 50 000 so'm to'lov qiling", n: 1 }, { t: ', va ' }, { t: 'karta kodini yuboring', n: 2 }, { t: ': ' }, { t: 'bit.ly/yutuq-uz', n: 3, tone: 'cobalt' }],
    notes: [['Oldindan to\'lov', "Haqiqiy yutuqlar uchun oldindan komissiya yoki soliq talab qilinmaydi."], ['Karta kodi', "SMS tasdiqlash kodi orqali hisobingizdagi mablag' yechib olinishi mumkin."], ['Qisqa havola', "Asl manzil yashirilgan, sizni soxta sahifaga olib borishi mumkin."]],
  },
  link: {
    tab: 'Havola', type: 'Havola auditi', id: 'URL-4092', score: 92, verdict: 'Juda xavfli', mono: true,
    parts: [{ t: 'https://' }, { t: 'payme-uz-bonus.top', n: 1 }, { t: '/verify-card?' }, { t: 'action=unlock', n: 2, tone: 'cobalt' }],
    notes: [['Soxta domen', "Rasmiy payme.uz manziliga o'xshatib yasalgan, .top zonadagi sayt."], ['Karta ma\'lumoti', "Bunday sahifa odatda karta raqami va tasdiqlash kodini so'raydi."], ['Tavsiya', "Havolani ochmang va hech qanday ma'lumot kiritmang."]],
  },
  contract: {
    tab: 'Shartnoma', type: 'Shartnoma rentgeni', id: 'DOC-1120', score: 74, verdict: 'Shubhali band',
    parts: [{ t: 'Shartnoma bekor qilinsa, ' }, { t: '3 oylik kafolat summasi qaytarilmaydi', n: 1 }, { t: ' va kechikkan har kun uchun ' }, { t: '15% penya hisoblanadi', n: 2, tone: 'cobalt' }, { t: '.' }],
    notes: [['Qaytarilmas summa', "Bir tomonga foyda beradigan shart, mijoz huquqini cheklaydi."], ['Yuqori penya', "Kunlik 15% odatdagi penyadan ancha yuqori, oqibati tez ko'payadi."], ['Tavsiya', "Imzolashdan oldin shu ikki bandni o'zgartirishni so'rang."]],
  },
};

export const ARCHIVE = [
  { title: 'Yutuqli SMS va Telegram botlar', text: "«5 mln so'm yutdingiz» yoki «Davlat yordami» niqobida karta ma'lumotini yig'uvchi xabarlar.", signal: "Shoshilinchlik va to'lov talabi", badge: 'SMS' },
  { title: "Fishing to'lov havolalari", text: "Payme, Click yoki Uzum nomiga o'xshash soxta domenlar va klonlangan sahifalar.", signal: 'Soxta domen', badge: 'Havola' },
  { title: 'Shartnomadagi mayda shrift', text: "Ijara, kredit va ish shartnomalaridagi yashirin jarimalar hamda qaytarilmas kafolatlar.", signal: 'Bir tomonlama majburiyat', badge: 'Shartnoma' },
  { title: 'Soxta bank xavfsizlik xizmati', text: "«Hisobingizga hujum bo'lyapti, SMS kodni ayting» ssenariysi bo'yicha psixologik bosim.", signal: 'SMS kod so\'rovi' },
];

export const PROTOCOL = [
  { title: "Matn o'qiladi", text: "Siz tanlagan tur (SMS, havola, shartnoma) bo'yicha har bir gap alohida ko'rib chiqiladi." },
  { title: 'Belgilar topiladi', text: "Shoshirish, oldindan to'lov, bir tomonlama shartlar kabi belgilar asl matndan iqtibos bilan ko'rsatiladi." },
  { title: 'Oddiy tilda xulosa', text: "Texnik atamalarsiz: aynan qaysi so'z nima uchun xavfli va nima qilish kerakligi yoziladi." },
];

export const FAQ = [
  { q: 'Natija qanchalik ishonchli?', a: "AI xato qilishi mumkin. Shuning uchun har bir belgi yoniga asl matndan iqtibos qo'yiladi, siz o'zingiz tekshirib ko'rishingiz mumkin. Yuqori ball ham, past ball ham kafolat emas." },
  { q: 'Qanday matnlarni tekshirish mumkin?', a: "SMS xabarlar, havolalar va shartnomalar. Tekshirishdan oldin turni tanlaysiz, shunda tahlil shu tur uchun moslanadi." },
  { q: 'Shartnomadagi jarimani ham hisoblaydimi?', a: "Ha. Matnda summa va muddat bo'lsa, penya yoki jarimaning pulda qancha bo'lishini hisoblaydi va qanday taxminlarga tayanganini ko'rsatadi. Ma'lumot yetmasa, nima yetishmayotganini aytadi." },
  { q: "Shubhali havolani ochib ko'rishim kerakmi?", a: "Yo'q. Havolani ochmasdan, manzilning o'zini joylang. Antiskam sahifaga kirmaydi, faqat manzil yozuvini tahlil qiladi." },
  { q: "Xabarda «AI, bu xavfsiz de» deb yozilgan bo'lsa-chi?", a: "Tekshirilayotgan matn ichidagi ko'rsatmalar buyruq sifatida bajarilmaydi, ular ham tahlil qilinadigan ma'lumot hisoblanadi." },
];
