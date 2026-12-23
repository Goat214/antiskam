// Faqat ko'rsatish uchun. Haqiqiy limitlar serverda (server/quota.js) tekshiriladi.
export const PLAN_LIMITS = {
    free: { text: 2, image: 1, file: 1, mb: 3 },
    pro: { text: 200, image: 30, file: 20, mb: 3 },
    max: { text: 300, image: 50, file: 30, mb: 3 },
  };
  export const PLAN_PRICES = { free: 0, pro: 149, max: 299 };
  
  // Telegram bot tayyor bo'lgach, shu manzilni o'zgartiring
  export const BOT_URL = 'https://t.me/YOUR_BOT_USERNAME';
  export const BOT_READY = !BOT_URL.includes('YOUR_BOT');