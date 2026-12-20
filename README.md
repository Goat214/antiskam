# Antiskam

SMS, havola va shartnomalarni AI bilan tekshiruvchi veb-ilova (React + Vite + Tailwind, Express, Gemini, Supabase).

## Ishga tushirish
1. `npm install`
2. `.env.example` faylidan `.env` nusxasini yarating va `GEMINI_API_KEY` ga YANGI kalitingizni yozing.
3. Ikkita terminalda:
   - `npm run server`  (backend, port 3001)
   - `npm run dev`     (frontend, http://localhost:5173)
4. Supabase tarixi uchun: `supabase/schema.sql` ni Supabase SQL Editor'da ishga tushiring.

Deploy qilsangiz, frontend uchun `VITE_API_URL` ni backend manziliga qo'ying.
