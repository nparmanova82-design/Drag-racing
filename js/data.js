/* O'yin ma'lumotlari: mashinalar, detallar, tashqi tuning, karyera, iqtisod */
(function () {
  'use strict';
  const DR = window.DR;

  DR.ECON = {
    startMoney: 6000,
    startGems: 20,
    streetBase: [550, 1300, 3000, 6800, 14500],     // mashina klassiga qarab
    careerBase: [800, 1900, 4400, 9500, 21000],
    tourFee: [600, 1500, 3500, 8000, 17000],
    visMult: [1, 1.8, 3.2, 5.5, 9],
    sellCar: 0.5, sellParts: 0.3,
    xpWin: 45, xpLose: 15
  };
  DR.xpNeed = lvl => 100 + (lvl - 1) * 80;

  DR.TIERS = ['D', 'C', 'B', 'A', 'S'];
  DR.TIER_COLOR = ['#aeb4bf', '#35e07a', '#4cc9ff', '#b98cff', '#ffb31a'];

  /* Hamma nomlar o'ylab topilgan (haqiqiy markalar emas) */
  DR.CARS = [
    { id: 'kometa', name: 'Kometa 1.4', tier: 0, body: 'hatch', hp: 115, kg: 1050, drive: 'FWD', gears: 5, redline: 6800, price: 8000, lvl: 1, color: '#e9eaec', desc: "Boshlang'ich xetchbek. Yengil va arzon." },
    { id: 'bulut', isNew: true, name: 'Bulut Universal', tier: 0, body: 'wagon', hp: 150, kg: 1280, drive: 'FWD', gears: 5, redline: 6400, price: 11000, lvl: 1, color: '#c0c6cf', desc: "Katta bagajli oilaviy universal — kutilmaganda chaqqon." },
    { id: 'sahro', name: 'Sahro 1600', tier: 0, body: 'sedan', hp: 140, kg: 1180, drive: 'RWD', gears: 5, redline: 6500, price: 15000, lvl: 2, color: '#2f6fdc', desc: 'Orqa privodli klassik sedan.' },
    { id: 'turon', name: 'Turon GTi', tier: 1, body: 'hotHatch', hp: 220, kg: 1250, drive: 'FWD', gears: 6, redline: 7000, price: 32000, lvl: 4, color: '#e01e2b', desc: 'Shahar uchun "issiq" xetchbek.' },
    { id: 'boron', name: "Bo'ron V8", tier: 1, body: 'muscle', hp: 340, kg: 1620, drive: 'RWD', gears: 5, redline: 6200, price: 48000, lvl: 6, color: '#ffb31a', desc: 'Katta V8, uzun kapot, kuchli moment.' },
    { id: 'arslon', isNew: true, name: 'Arslon Pikap V8', tier: 1, body: 'pickup', hp: 400, kg: 2150, drive: 'RWD', gears: 6, redline: 5800, price: 42000, lvl: 5, color: '#0b3d2e', desc: "Og'ir pikap, lekin V8 momenti ulkan. Startda ehtiyot bo'ling." },
    { id: 'chaqmoq', isNew: true, name: 'Chaqmoq Roadster', tier: 1, body: 'roadster', hp: 280, kg: 1080, drive: 'RWD', gears: 6, redline: 7800, price: 60000, lvl: 7, color: '#ffe14d', desc: 'Ochiq tomli yengil rodster — har kilogramm hisobda.' },
    { id: 'shamol', name: 'Shamol RS', tier: 2, body: 'coupe', hp: 420, kg: 1420, drive: 'AWD', gears: 6, redline: 7400, price: 85000, lvl: 9, color: '#1fb5a8', desc: "To'liq privodli kupe — startda tutilishi zo'r." },
    { id: 'lochin', name: 'Lochin Turbo', tier: 2, body: 'jdm', hp: 540, kg: 1460, drive: 'RWD', gears: 6, redline: 8000, price: 120000, lvl: 12, color: '#f2f2f2', desc: 'Yuqori aylanishli turbo kupe.' },
    { id: 'yolbars', isNew: true, name: "Yo'lbars 69", tier: 2, body: 'classic', hp: 500, kg: 1560, drive: 'RWD', gears: 4, redline: 6400, price: 76000, lvl: 8, color: '#e01e2b', desc: "60-yillar ruhidagi fastbek: 4 pog'ona va ulkan moment." },
    { id: 'burgut', isNew: true, name: 'Burgut Rally', tier: 2, body: 'rally', hp: 430, kg: 1320, drive: 'AWD', gears: 6, redline: 7600, price: 140000, lvl: 13, color: '#2f6fdc', desc: "Ralli uchun qurilgan to'liq privodli xetchbek. Startda tengsiz." },
    { id: 'qoplon', name: 'Qoplon GT', tier: 3, body: 'gt', hp: 620, kg: 1560, drive: 'RWD', gears: 7, redline: 7800, price: 220000, lvl: 15, color: '#16181d', desc: 'Old dvigatelli gran-turizmo.' },
    { id: 'zulfiqor', name: 'Zulfiqor S8', tier: 3, body: 'sport_sedan', hp: 720, kg: 1820, drive: 'AWD', gears: 8, redline: 7200, price: 300000, lvl: 18, color: '#5a6270', desc: "4 eshikli, 8 pog'onali raketa." },
    { id: 'ajdar', isNew: true, name: 'Ajdar RS', tier: 3, body: 'wedge', hp: 860, kg: 1380, drive: 'RWD', gears: 6, redline: 8200, price: 360000, lvl: 20, color: '#35e07a', desc: "80-yillar uslubidagi pona shaklli superkar." },
    { id: 'afsona', name: 'Afsona X', tier: 4, body: 'super', hp: 880, kg: 1450, drive: 'AWD', gears: 7, redline: 8500, price: 600000, lvl: 22, color: '#ff6a00', desc: "O'rtada dvigatelli superkar." },
    { id: 'humo', isNew: true, name: 'Humo GT1', tier: 4, body: 'proto', hp: 980, kg: 1240, drive: 'AWD', gears: 7, redline: 9000, price: 950000, lvl: 24, color: '#4cc9ff', desc: "Gibrid to'liq privodli poyga prototipi." },
    { id: 'samum', name: 'Samum Hyper', tier: 4, body: 'hyper', hp: 1250, kg: 1500, drive: 'AWD', gears: 7, redline: 8800, price: 0, gems: 750, lvl: 26, color: '#7a2cff', desc: 'Giperkar. Faqat almazga sotiladi.' }
  ];
  DR.carById = id => DR.CARS.find(c => c.id === id) || DR.CARS[0];
  DR.carValue = c => c.price || (c.gems || 0) * 900;

  /* ---------- Ichki tuning (detallar) ---------- */
  DR.PARTS = [
    { id: 'engine', name: 'Dvigatel', ic: 'engine', k: 1.0, desc: "Porshen, taqsimlash vali, ECU — quvvat +7% har stage" },
    { id: 'turbo', name: 'Turbo', ic: 'turbo', k: 0.9, desc: "Turbina va intercooler — quvvat +6% har stage" },
    { id: 'trans', name: 'Transmissiya', ic: 'gearbox', k: 0.6, desc: "Uzatma tezroq almashadi (−0.05 s har stage)" },
    { id: 'tires', name: 'Shinalar', ic: 'tire', k: 0.5, desc: "Tutilish +8%, start zonasi kengroq" },
    { id: 'weight', name: 'Yengillashtirish', ic: 'feather', k: 0.7, desc: "Karbon detallar — vazn −3% har stage" },
    { id: 'nitro', name: 'Zakis azot (NOS)', ic: 'nos', k: 0.65, desc: "Ballon kattaroq, zarba kuchliroq" }
  ];
  DR.STAGE_MULT = [0, 0.045, 0.08, 0.13, 0.2, 0.32];
  DR.NOS_TABLE = [ // [soniya, quvvat qo'shimchasi]
    [1.6, 0.20], [2.2, 0.26], [2.7, 0.32], [3.2, 0.38], [3.8, 0.44], [4.6, 0.52]
  ];
  DR.partCost = function (car, partId, stage) {
    const part = DR.PARTS.find(p => p.id === partId);
    const money = Math.round(DR.carValue(car) * DR.STAGE_MULT[stage] * part.k / 50) * 50;
    const gems = stage === 5 ? 5 + car.tier * 5 : 0;
    return { money, gems };
  };

  /* ---------- Tashqi tuning ---------- */
  DR.PAINTS = ['#f2f2f2', '#16181d', '#e01e2b', '#ff6a00', '#ffb31a', '#ffe14d', '#35e07a', '#1fb5a8',
    '#2f6fdc', '#4cc9ff', '#7a2cff', '#ff4fa0', '#ffc2dc', '#8b5a2b', '#5a6270', '#c0c6cf', '#0b3d2e', '#5b0f1a'];
  DR.PAINT_PRICE = 400;
  DR.FINISHES = [
    { id: 'gloss', name: 'Yaltiroq', price: 0 },
    { id: 'matte', name: 'Mat', price: 700 },
    { id: 'metal', name: 'Metallik', price: 1000 },
    { id: 'pearl', name: 'Sadaf', price: 1500 },
    { id: 'chrome', name: 'Xrom', gems: 25 }
  ];
  DR.VINYLS = [
    { id: 'none', name: "Yo'q", price: 0 },
    { id: 'stripes', name: 'Poyga chiziqlari', price: 800 },
    { id: 'side', name: 'Yon chiziq', price: 600 },
    { id: 'flames', name: 'Olov', price: 1500 },
    { id: 'bolt', name: 'Chaqmoq', price: 1200 },
    { id: 'checker', name: 'Shaxmat', price: 1000 },
    { id: 'tribal', name: 'Tikanlar', price: 1700 },
    { id: 'camo', name: 'Kamuflyaj', price: 1600 },
    { id: 'num', name: 'Poyga raqami', price: 700 },
    { id: 'hearts', name: 'Yuraklar', price: 900 },
    { id: 'sakura', name: 'Gullar', price: 1300 },
    { id: 'carbon', name: 'Karbon kapot', price: 1100 },
    { id: 'atlas', name: 'Atlas naqsh', gems: 15 }
  ];
  DR.VINYL_COLORS = ['#ffffff', '#16181d', '#e01e2b', '#ffb31a', '#ffe14d', '#35e07a', '#4cc9ff', '#2f6fdc', '#7a2cff', '#ff4fa0', '#ff6a00', '#c0c6cf'];
  DR.RIMS = [
    { id: 'std', name: 'Standart', price: 0 },
    { id: 'five', name: '5 parrak', price: 700 },
    { id: 'mesh', name: "To'r", price: 1200 },
    { id: 'turbine', name: 'Turbina', price: 1500 },
    { id: 'deep', name: 'Chuqur kosa', price: 1800 },
    { id: 'y', name: 'Y-parrak', price: 1300 },
    { id: 'carbon', name: 'Karbon', gems: 20 }
  ];
  DR.RIM_COLORS = ['#c9ced6', '#2a2d33', '#ffb31a', '#e01e2b', '#ffffff', '#4cc9ff', '#ff4fa0', '#35e07a', '#b98cff', '#d4a64a'];
  DR.SPOILERS = [
    { id: 'none', name: "Yo'q", price: 0 },
    { id: 'lip', name: 'Lab', price: 500 },
    { id: 'duck', name: "O'rdak dumi", price: 900 },
    { id: 'gt', name: 'GT qanot', price: 1800 },
    { id: 'drag', name: 'Drag qanot', gems: 15 }
  ];
  DR.TINTS = [
    { id: 0, name: 'Shaffof', price: 0 }, { id: 1, name: 'Yengil', price: 0 },
    { id: 2, name: "O'rta", price: 300 }, { id: 3, name: 'Limuzin', price: 500 }
  ];
  DR.NEONS = [
    { id: 'none', name: "Yo'q", price: 0 },
    { id: '#4cc9ff', name: 'Havorang', price: 2000 }, { id: '#ff3b30', name: 'Qizil', price: 2000 },
    { id: '#35e07a', name: 'Yashil', price: 2000 }, { id: '#ff4fa0', name: 'Pushti', price: 2000 },
    { id: '#9b5cff', name: 'Binafsha', price: 2000 }, { id: '#ffb31a', name: 'Oltin', gems: 10 }
  ];
  DR.SMOKES = [
    { id: '#ffffff', name: 'Oq', price: 0 }, { id: '#ff3b30', name: 'Qizil', price: 1000 },
    { id: '#4cc9ff', name: 'Havorang', price: 1000 }, { id: '#35e07a', name: 'Yashil', price: 1000 },
    { id: '#ffb31a', name: 'Sariq', price: 1000 }, { id: '#ff4fa0', name: 'Pushti', price: 1000 },
    { id: '#9b5cff', name: 'Binafsha', price: 1000 }, { id: '#2a2d33', name: 'Qora', gems: 8 }
  ];
  DR.visPrice = function (car, item) {
    if (!item) return { money: 0, gems: 0 };
    if (item.gems) return { money: 0, gems: item.gems };
    return { money: Math.round((item.price || 0) * DR.ECON.visMult[car.tier] / 50) * 50, gems: 0 };
  };

  DR.makeOwnedCar = function (id, gender) {
    const c = DR.carById(id);
    const o = {
      uid: DR.uid(), id,
      up: { engine: 0, turbo: 0, trans: 0, tires: 0, weight: 0, nitro: 0 },
      look: {
        paint: gender === 'f' && id === 'kometa' ? '#ff4fa0' : c.color, finish: 'gloss',
        vinyl: 'none', vinylColor: '#ffffff', rims: 'std', rimColor: '#c9ced6',
        spoiler: 'none', tint: 1, neon: 'none', smoke: '#ffffff'
      },
      owned: {}, spent: 0
    };
    return DR.fixOwnedCar(o);
  };
  DR.fixOwnedCar = function (o) {
    o.up = Object.assign({ engine: 0, turbo: 0, trans: 0, tires: 0, weight: 0, nitro: 0 }, o.up || {});
    o.owned = Object.assign({ vinyl: ['none'], rims: ['std'], spoiler: ['none'], finish: ['gloss'], neon: ['none'], smoke: ['#ffffff'], tint: [0, 1] }, o.owned || {});
    o.spent = o.spent || 0;
    return o;
  };

  /* ---------- Karyera: 5 bob x 8 bosqich ---------- */
  DR.CHAPTERS = [
    { name: "Mahalla ko'chalari", boss: "Qora Bo'ri" },
    { name: 'Shahar chekkasi', boss: 'Kumush Ilon' },
    { name: 'Tungi magistral', boss: 'Tungi Arslon' },
    { name: 'Sanoat zonasi', boss: 'Temir Burgut' },
    { name: 'Afsonalar ligasi', boss: 'Afsona Shoh' }
  ];
  DR.DRIVERS = ['Jasur', 'Dilnoza', 'Sardor', 'Malika', 'Bekzod', 'Kamola', 'Rustam', 'Nigora', 'Timur', 'Zarina',
    'Otabek', 'Shahzoda', 'Aziz', 'Madina', 'Sherzod', 'Lola', 'Javlon', 'Feruza', 'Doniyor', 'Sevara', 'Bobur', 'Gulnoza', 'Islom', 'Yulduz'];
  DR.CAREER = [];
  (function buildCareer() {
    const stages = [0, 0, 1, 1, 1, 2, 2, 3];
    for (let c = 0; c < 5; c++) {
      // karyera muvozanati shu mashinalar bo'yicha sozlangan
      const cars = [['kometa', 'sahro'], ['turon', 'boron'], ['shamol', 'lochin'], ['qoplon', 'zulfiqor'], ['afsona', 'samum']][c].map(DR.carById);
      for (let l = 0; l < 8; l++) {
        const boss = l === 7;
        const car = cars[l < 4 ? 0 : 1] || cars[0];
        const money = Math.round(DR.ECON.careerBase[c] * (1 + l * 0.18) * (boss ? 2.5 : 1) / 50) * 50;
        DR.CAREER.push({
          idx: c * 8 + l, ch: c, n: l + 1, boss, carId: car.id, stage: stages[l],
          skill: Math.min(1, 0.25 + l * 0.08 + c * 0.1),
          name: boss ? DR.CHAPTERS[c].boss : DR.DRIVERS[(c * 8 + l * 5) % DR.DRIVERS.length],
          dist: boss || l % 3 === 2 ? 804 : 402,
          money, gems: boss ? [10, 15, 25, 40, 60][c] : (l === 3 ? 3 : 0),
          lvl: c === 0 ? 1 : [1, 4, 8, 14, 20][c]
        });
      }
    }
  })();
})();
