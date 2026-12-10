# Nitro Drag — Ko'cha afsonalari

Brauzerda ishlaydigan drag-poyga o'yini (telefon va kompyuter). Hech qanday build kerak emas — oddiy HTML/CSS/JS.

## Imkoniyatlar
- Ro'yxatdan o'tish / kirish (akkaunt shu brauzerda saqlanadi), o'g'il bola / qiz bola tomoni va qiyofalar
- Pul va almaz iqtisodi, kunlik bonus, almazni pulga almashtirish
- Garaj, avtosalon (10 ta mashina, D…S klass), sotib olish va sotish
- Tuningga kirishda garaj videosi (animatsiya)
- Ichki tuning: dvigatel, turbo, transmissiya, shinalar, yengillashtirish, zakis azot (NOS) — Stage 1–5
- Tashqi tuning: bo'yoq va qoplama, vinillar, disklar, spoyler, tonirovka, neon, shina tutuni rangi
- Rejimlar: Karyera (40 bosqich, bosslar), Ko'cha poygasi (tikish), Turnir (3 raund), Vaqtga qarshi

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

## Render'ga joylash
Repozitoriyda `render.yaml` bor: Render → **New → Blueprint** → shu repozitoriyni tanlang.
Yoki **New → Static Site**: Build command bo'sh, Publish directory `.`
