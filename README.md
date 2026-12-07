# MotoOlam — mototsikl, skuter va samokatlar internet-do'koni

HTML + CSS + JavaScript (frontend), Node.js + Vercel Serverless Function (backend), buyurtmalar Telegram botga keladi.

```
index.html · style.css · script.js · products.js · translations.js
api/order.js          ← Telegram botga yuboruvchi backend
api/_catalog.json     ← serverda narxlarni tekshirish uchun katalog
assets/images/        ← 75 ta mahsulot rasmi (photo_1.jpg … photo_75.jpg)
vercel.json · package.json · .env.example · .gitignore
```

Rasmlar: `photo_1–17` samokat, `photo_18–33` skuter/moped, `photo_34–75` mototsikl. Narxlar **namunaviy** va saytda shunday belgilangan.

## 1. Kompyuterda ishga tushirish
Frontend'ni ko'rish uchun `index.html` ni brauzerda oching. Buyurtma yuborish `/api/order` talab qiladi, shuning uchun to'liq sinov:
```bash
npm i -g vercel
cp .env.example .env     # .env ichiga o'z BOT_TOKEN va CHAT_ID ni yozing (GitHub'ga ketmaydi)
vercel dev
```
`http://localhost:3000` ochiladi. (Faqat `index.html` ochilsa, buyurtma yuborilmaydi va sayt *"yuborilmadi"* deb to'g'ri xabar beradi.)

## 2. Telegram bot yaratish, BOT_TOKEN va CHAT_ID olish
1. Telegram'da **@BotFather** → `/newbot` → nom va username bering → u sizga **BOT_TOKEN** beradi (`123456:AA...`).
2. O'z botingizga kirib **Start** bosing (shart, aks holda bot sizga yoza olmaydi).
3. **CHAT_ID**: Telegram'da **@userinfobot** ga `/start` yozing — u sizning ID raqamingizni beradi. Yoki botingizga xabar yozib, brauzerda `https://api.telegram.org/bot<TOKEN>/getUpdates` ni oching va `"chat":{"id":...}` ni toping.
   Guruhga yuborish uchun botni guruhga qo'shing; guruh ID si `-100...` bilan boshlanadi.
4. Tokenni hech kimga bermang va GitHub'ga yuklamang.

## 3. GitHub'ga yuklash
```bash
git init && git add . && git commit -m "MotoOlam"
git branch -M main
git remote add origin https://github.com/<login>/motoolam.git
git push -u origin main
```
`.gitignore` `.env` faylini yuklashdan himoya qiladi. `.env.example` da faqat namuna qiymatlar bor.

## 4. Vercel'ga ulash va deploy
1. [vercel.com](https://vercel.com) → **Add New → Project** → GitHub repozitoriyangizni tanlang → **Import**.
2. Framework: **Other**, Build Command va Output Directory bo'sh qoladi → **Deploy**.

## 5. Environment Variables (eng muhim qadam)
Vercel: **Project → Settings → Environment Variables**
| Name | Value |
|---|---|
| `BOT_TOKEN` | @BotFather bergan token |
| `CHAT_ID` | sizning chat ID raqamingiz |

Environment: Production (xohlasangiz Preview va Development ham). **Save** qiling.
**Muhim:** o'zgaruvchilar faqat yangi deploy'da kuchga kiradi → **Deployments → oxirgi deploy → ⋯ → Redeploy**.

## 6. Tekshirish
Saytni oching → mahsulotni savatchaga qo'shing → **Buyurtma berish** → formani to'ldirib yuboring. Bir necha soniyada botda "🛵 YANGI BUYURTMA — MotoOlam" xabari paydo bo'ladi. Xabar kelmasa: Vercel → Logs ni ko'ring (token tekshiring, botda Start bosilganmi, CHAT_ID to'g'rimi).

## Xavfsizlik
- Token faqat `process.env.BOT_TOKEN` orqali serverda; frontend kodida yo'q.
- Backend: faqat POST, ma'lumotlar tekshiriladi, narxlar `api/_catalog.json` dan qayta hisoblanadi, honeypot, IP bo'yicha limit (3/daqiqa), takroriy buyurtmaga qarshi himoya. Telegram xato bersa, foydalanuvchiga "yuborildi" deyilmaydi.
- Limit va takroriy himoya instansiya xotirasida ishlaydi; jiddiy trafik uchun Vercel KV/Upstash Redis ulang.

## Ro'yxatdan o'tish haqida
Hozirgi forma **demo**: validatsiya bor, lekin haqiqiy akkaunt yaratmaydi; parol saqlanmaydi. LocalStorage xavfsiz autentifikatsiya emas. Haqiqiy kirish uchun **Supabase Auth** yoki **Firebase Authentication** ulang (`script.js` ichidagi `#fReg` handler'ini `supabase.auth.signUp(...)` bilan almashtiring).

## Tahrirlash
- Mahsulot, narx, subkategoriya: `products.js` (narxni `api/_catalog.json` da ham yangilang!).
- Matnlar va tarjimalar: `translations.js` (uz, uzc, en, tr, ru).
- Telefon, Telegram va Instagram havolalari: `index.html` (`+998000000000`, `t.me/motoolam`, `instagram.com/motoolam`).
