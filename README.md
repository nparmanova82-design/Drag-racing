# Nitro Drag — Ko'cha afsonalari

Brauzerda ishlaydigan drag-poyga o'yini (telefon va kompyuter). Hech qanday build kerak emas — oddiy HTML/CSS/JS.

## Imkoniyatlar
- Ro'yxatdan o'tish / kirish (akkaunt shu brauzerda saqlanadi), o'g'il bola / qiz bola tomoni va qiyofalar
- Pul va almaz iqtisodi, kunlik bonus, almazni pulga almashtirish
- Garaj, avtosalon (17 ta mashina, D…S klass: xetchbek, universal, pikap, rodster, klassik fastbek, ralli, superkar, prototip…), sotib olish va sotish
- Tuningga kirishda garaj videosi (animatsiya)
- Ichki tuning: dvigatel, turbo, transmissiya, shinalar, yengillashtirish, zakis azot (NOS) — Stage 1–5
- Tashqi tuning: bo'yoq va qoplama, vinillar, disklar, spoyler, tonirovka, neon, shina tutuni rangi
- Rejimlar: Karyera (40 bosqich, bosslar), Ko'cha poygasi (tikish), Turnir (3 raund), Vaqtga qarshi
- **Onlayn poyga (multiplayer):** xona ochiladi va 5 belgili kod beriladi; do'stingiz kodni yozib kiradi yoki ochiq xonalar ro'yxatidan tanlaydi. 1v1, revansh, 1/4 va 1/2 mil

## Boshqaruv
| Amal | Kompyuter | Telefon |
|---|---|---|
| Gaz (startdan oldin) | ↑ yoki W | GAZ |
| Start / uzatma | Probel | START / UZATMA |
| Nitro | N | NITRO |
| Pauza | Esc | ⏸ |

## Lokal ishga tushirish
```bash
python -m http.server 8080
# http://localhost:8080
```
Onlayn poyga uchun lokal server (o'yin `localhost` da ochilsa avtomatik `ws://localhost:8090/ws` ga ulanadi):
```bash
pip install -r server/requirements.txt
python server/server.py
```
Boshqa serverga ulanish: `index.html?mp=wss://manzil/ws`

## Render'ga joylash
Repozitoriyda `render.yaml` bor: Render → **New → Blueprint** → shu repozitoriyni tanlang. Ikkita servis yaratiladi:
- `nitro-drag` — o'yin (statik sayt)
- `nitro-drag-mp` — onlayn poyga serveri (Python web service, bepul). O'yin unga `wss://nitro-drag-mp.onrender.com/ws` orqali ulanadi.

Bepul web service 15 daqiqa ishlatilmasa uxlab qoladi; keyingi birinchi ulanish ~1 daqiqa olishi mumkin.
