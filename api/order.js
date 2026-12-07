/**
 * MotoOlam — buyurtmalarni Telegram botga yuboruvchi Vercel Serverless Function.
 *
 * BOT_TOKEN va CHAT_ID KODGA YOZILMAYDI. Ular Vercel'da kiritiladi:
 *   Project → Settings → Environment Variables
 *     BOT_TOKEN = @BotFather bergan token
 *     CHAT_ID   = buyurtmalar keladigan chat ID (ID olish yo'li README.md'da)
 * O'zgaruvchilarni kiritgach loyihani QAYTA DEPLOY qiling (Deployments → Redeploy).
 */
const catalog = require('./_catalog.json'); // narxlar serverda qayta tekshiriladi (mijozga ishonilmaydi)

const RATE_LIMIT = 3, RATE_WINDOW = 60 * 1000;       // 1 daqiqada bitta IP'dan 3 ta so'rov
const DEDUPE_WINDOW = 10 * 60 * 1000;                // 10 daqiqa ichida bir xil buyurtma takrorlanmaydi
const buckets = new Map(), recent = new Map();       // eslatma: serverless'da xotira instansiyaga xos (qo'shimcha himoya)

const PAY = { cash: 'Naqd pul', card: 'Karta orqali', transfer: "Bank o'tkazmasi" };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const money = (n) => n.toLocaleString('en-US').replace(/,/g, ' ') + " so'm";
const clean = (s, max) => String(s ?? '').replace(/[\u0000-\u001F\u007F]+/g, ' ').trim().slice(0, max);

function rateLimited(ip) {
  const now = Date.now();
  const arr = (buckets.get(ip) || []).filter((t) => now - t < RATE_WINDOW);
  arr.push(now); buckets.set(ip, arr);
  if (buckets.size > 5000) buckets.clear();
  return arr.length > RATE_LIMIT;
}

function validate(b) {
  if (!b || typeof b !== 'object') return { error: "Noto'g'ri so'rov" };
  if (b.website) return { error: 'spam' };                                  // honeypot: botlar to'ldiradi
  const name = clean(b.name, 80), address = clean(b.address, 200), note = clean(b.note, 500);
  if (name.split(/\s+/).filter((w) => w.length > 1).length < 2) return { error: "Ism va familiya noto'g'ri" };
  const digits = String(b.phone || '').replace(/\D/g, '');
  const local = digits.length === 12 && digits.startsWith('998') ? digits.slice(3) : digits.length === 9 ? digits : null;
  if (!local) return { error: "Telefon raqami noto'g'ri" };
  if (address.length < 5) return { error: 'Manzil juda qisqa' };
  if (!PAY[b.payment]) return { error: "To'lov usuli noto'g'ri" };
  if (!Array.isArray(b.items) || !b.items.length || b.items.length > 20) return { error: "Savatcha bo'sh yoki noto'g'ri" };
  const items = [];
  for (const it of b.items) {
    const p = catalog[String(it && it.id)], qty = Number(it && it.qty);
    if (!p || !Number.isInteger(qty) || qty < 1 || qty > 99) return { error: "Mahsulot ma'lumoti noto'g'ri" };
    items.push({ name: p.name, price: p.price, qty });
  }
  const f = local;
  return { name, address, note, payment: PAY[b.payment], items,
    phone: `+998 ${f.slice(0, 2)} ${f.slice(2, 5)} ${f.slice(5, 7)} ${f.slice(7)}` };
}

function buildMessage(o) {
  const t = new Date(Date.now() + 5 * 3600 * 1000).toISOString();            // Toshkent vaqti (UTC+5)
  const when = `${t.slice(8, 10)}.${t.slice(5, 7)}.${t.slice(0, 4)} ${t.slice(11, 16)}`;
  const total = o.items.reduce((s, i) => s + i.price * i.qty, 0);
  const lines = o.items.map((i) => `🏍 Mahsulot: ${esc(i.name)}\n🔢 Miqdori: ${i.qty} dona\n💰 Narxi: ${money(i.price * i.qty)}`).join('\n\n');
  return `🛵 <b>YANGI BUYURTMA — MotoOlam</b>\n\n👤 Mijoz: ${esc(o.name)}\n📞 Telefon: ${o.phone}\n📍 Manzil: ${esc(o.address)}\n\n${lines}\n` +
    (o.items.length > 1 ? `\n🧾 Jami: <b>${money(total)}</b>\n` : '') +
    `\n💳 To'lov: ${o.payment}\n\n📝 Izoh: ${o.note ? esc(o.note) : '—'}\n\n🕒 Buyurtma vaqti: ${when}`;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ ok: false, error: "Faqat POST so'rovi qabul qilinadi" }); }

  const { BOT_TOKEN, CHAT_ID } = process.env;
  if (!BOT_TOKEN || !CHAT_ID) {
    console.error('BOT_TOKEN yoki CHAT_ID Vercel Environment Variables ichida topilmadi');
    return res.status(500).json({ ok: false, error: 'Server sozlanmagan' });
  }

  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
  if (rateLimited(ip)) return res.status(429).json({ ok: false, error: "Juda ko'p so'rov. Bir daqiqadan so'ng urinib ko'ring" });

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = null; } }
  const order = validate(body);
  if (order.error === 'spam') return res.status(200).json({ ok: true });     // botga jim javob, Telegramga yuborilmaydi
  if (order.error) return res.status(400).json({ ok: false, error: order.error });

  const key = JSON.stringify([order.phone, order.items, order.address]);
  const last = recent.get(key);
  if (last && Date.now() - last < DEDUPE_WINDOW) return res.status(409).json({ ok: false, error: 'Bu buyurtma allaqachon yuborilgan' });

  try {
    const r = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: CHAT_ID, text: buildMessage(order), parse_mode: 'HTML', disable_web_page_preview: true }),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok || !data.ok) {                                                  // token loglarga CHIQARILMAYDI
      console.error('Telegram xatosi:', r.status, data.description || '');
      return res.status(502).json({ ok: false, error: 'Buyurtma Telegramga yuborilmadi' });
    }
    recent.set(key, Date.now());
    if (recent.size > 2000) recent.clear();
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('Telegramga ulanishda xato:', e.message);
    return res.status(502).json({ ok: false, error: 'Buyurtma yuborilmadi' });
  }
};
