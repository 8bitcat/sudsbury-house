// Speldata för Sudsbury House: rummen (möbler, saker att plocka, smuts, trasigt), stilarna att inreda med,
// dagens gåva och «Fler spel». All text är par [engelska, svenska].
// Rummets koordinater: 216 × 196. Väggen går till y 118, golvet därunder.
import { ART } from './rooms/index.js';

// ---------- ställena där sakerna ska (korgarna under rummet) ----------
export const BINS = {
  trash: { name: ['Rubbish', 'Soppåse'] },
  laundry: { name: ['Laundry', 'Tvätt'] },
  box: { name: ['Keep box', 'Spara'] },
  sink: { name: ['Sink', 'Disken'] },
  shelf: { name: ['Shelf', 'Hyllan'] },
  cabinet: { name: ['Cabinet', 'Skåpet'] },
  chest: { name: ['Old chest', 'Kistan'] },
  compost: { name: ['Compost', 'Kompost'] },
};

// ---------- sakerna (ritas i items.js) och vart de hör ----------
export const ITEMS = {
  paper: ['Old newspaper', 'Gammal tidning'], banana: ['Banana peel', 'Bananskal'], can: ['Empty can', 'Tom burk'],
  core: ['Apple core', 'Skrutt'], wrap: ['Crumpled paper', 'Skrynkligt papper'], bottle: ['Empty bottle', 'Tom flaska'],
  sock: ['Sock', 'Strumpa'], shirt: ['Shirt', 'Skjorta'], towel: ['Towel', 'Handduk'], scarf: ['Scarf', 'Halsduk'],
  book: ['Book', 'Bok'], cup: ['Cup', 'Kopp'], plate: ['Plate', 'Tallrik'], pan: ['Frying pan', 'Stekpanna'],
  duck: ['Rubber duck', 'Badanka'], shoe: ['Boot', 'Känga'], umbrella: ['Umbrella', 'Paraply'], letter: ['Letter', 'Brev'],
  teddy: ['Teddy bear', 'Nalle'], cushion: ['Cushion', 'Kudde'], yarn: ['Ball of yarn', 'Garnnystan'], boat: ['Toy boat', 'Leksaksbåt'],
  map: ['Sea chart', 'Sjökort'], candle: ['Candle', 'Ljus'], hat: ['Sun hat', 'Solhatt'], leaf: ['Dry leaves', 'Torra löv'],
  pot: ['Flower pot', 'Blomkruka'], shell: ['Seashell', 'Snäcka'], brush: ['Hairbrush', 'Hårborste'], jar: ['Jam jar', 'Syltburk'],
  // fler saker (stökigare rum, december 2026)
  takeaway: ['Paper cup', 'Pappmugg'], crisps: ['Crisp packet', 'Chipspåse'], tissue: ['Used tissue', 'Använd näsduk'], pizza: ['Pizza box', 'Pizzakartong'],
  carton: ['Milk carton', 'Mjölkpaket'], jeans: ['Jeans', 'Jeans'], sweater: ['Jumper', 'Tröja'], blanket: ['Blanket', 'Filt'], mittens: ['Mittens', 'Vantar'],
  dress: ['Dress', 'Klänning'], slipper: ['Slipper', 'Toffel'], ball: ['Ball', 'Boll'], blocks: ['Toy blocks', 'Byggklossar'], car: ['Toy car', 'Leksaksbil'],
  comic: ['Comic', 'Serietidning'], glasses: ['Glasses', 'Glasögon'], cards: ['Playing cards', 'Kortlek'], remote: ['Remote control', 'Fjärrkontroll'],
  keys: ['Keys', 'Nycklar'], mug: ['Mug', 'Mugg'], bowl: ['Bowl', 'Skål'], glass: ['Glass', 'Glas'], saucepan: ['Saucepan', 'Kastrull'],
  cutlery: ['Knife and fork', 'Bestick'], teapot: ['Teapot', 'Tekanna'], spice: ['Spice jar', 'Kryddburk'], tin: ['Biscuit tin', 'Kakburk'],
  vase: ['Vase', 'Vas'], shampoo: ['Shampoo', 'Schampo'], toothbrush: ['Toothbrush', 'Tandborste'], soap: ['Soap', 'Tvål'],
  toiletroll: ['Toilet roll', 'Toarulle'], flower: ['Wilted flowers', 'Vissna blommor'], trowel: ['Trowel', 'Planteringsspade'],
  seeds: ['Seed packet', 'Fröpåse'], lantern: ['Lantern', 'Lykta'],
};

// ---------- rummen ----------
// bins: de tre ställena under rummet. items: [sak, ställe]. fixes: trasiga saker [typ, x, y].
// dirt: { dust: täckning 0–1, stains: antal fläckar, webs: antal spindelnät }. cost: mynt för att öppna rummet.
// look: väggens och golvets grundfärger innan rummet har inretts.
export const ROOMS = [
  {
    id: 'hall', name: ['The Hall', 'Hallen'], cost: 0,
    about: ['Where every guest says hello. A coat rack, a mirror and the stairs.', 'Där varje gäst säger hej. En klädhängare, en spegel och trappan.'],
    bins: ['trash', 'laundry', 'box'],
    items: [['paper', 'trash'], ['banana', 'trash'], ['sock', 'laundry'], ['scarf', 'laundry'], ['shoe', 'box'], ['umbrella', 'box'], ['letter', 'box']],
    fixes: [['frame', 66, 40], ['bulb', 108, 6]],
    dirt: { dust: 0.55, stains: 3, webs: 2 },
  },
  {
    id: 'kitchen', name: ['The Kitchen', 'Köket'], cost: 120,
    about: ['A big stove, a deep sink and a table for breakfast by the sea.', 'En stor spis, en djup diskho och ett frukostbord vid havet.'],
    bins: ['trash', 'sink', 'shelf'],
    items: [['can', 'trash'], ['core', 'trash'], ['wrap', 'trash'], ['cup', 'sink'], ['plate', 'sink'], ['pan', 'sink'], ['book', 'shelf'], ['jar', 'shelf']],
    fixes: [['drawer', 40, 98], ['clock', 100, 30]],
    dirt: { dust: 0.5, stains: 5, webs: 2 },
  },
  {
    id: 'bath', name: ['The Bathroom', 'Badrummet'], cost: 250,
    about: ['A claw-foot tub, a round mirror and tiles like the sea.', 'Ett badkar på tassar, en rund spegel och kakel som havet.'],
    bins: ['trash', 'laundry', 'cabinet'],
    items: [['bottle', 'trash'], ['wrap', 'trash'], ['towel', 'laundry'], ['sock', 'laundry'], ['shirt', 'laundry'], ['duck', 'cabinet'], ['brush', 'cabinet']],
    fixes: [['mirror', 150, 44], ['tap', 150, 84]],
    dirt: { dust: 0.35, stains: 6, webs: 3 },
  },
  {
    id: 'guest', name: ['The Guest Room', 'Gästrummet'], cost: 400,
    about: ['A soft bed, a wardrobe and a window that looks out on the harbour.', 'En mjuk säng, en garderob och ett fönster mot hamnen.'],
    bins: ['trash', 'laundry', 'box'],
    items: [['paper', 'trash'], ['core', 'trash'], ['shirt', 'laundry'], ['sock', 'laundry'], ['towel', 'laundry'], ['teddy', 'box'], ['book', 'box'], ['letter', 'box']],
    fixes: [['frame', 160, 42], ['curtain', 43, 30], ['bulb', 108, 6]],
    dirt: { dust: 0.6, stains: 4, webs: 3 },
  },
  {
    id: 'living', name: ['The Living Room', 'Vardagsrummet'], cost: 600,
    about: ['A fireplace, a sofa and the old clock that ticks for everyone.', 'En öppen spis, en soffa och den gamla klockan som tickar för alla.'],
    bins: ['trash', 'laundry', 'box'],
    items: [['can', 'trash'], ['wrap', 'trash'], ['banana', 'trash'], ['cushion', 'laundry'], ['scarf', 'laundry'], ['yarn', 'box'], ['boat', 'box'], ['book', 'box']],
    fixes: [['clock', 192, 44], ['plant', 14, 98], ['frame', 108, 34]],
    dirt: { dust: 0.65, stains: 5, webs: 3 },
  },
  {
    id: 'library', name: ['The Library', 'Biblioteket'], cost: 850,
    about: ['Shelves to the ceiling, a globe and a chair that remembers every story.', 'Hyllor till taket, en jordglob och en fåtölj som minns alla historier.'],
    bins: ['trash', 'box', 'shelf'],
    items: [['wrap', 'trash'], ['paper', 'trash'], ['core', 'trash'], ['book', 'shelf'], ['book', 'shelf'], ['book', 'shelf'], ['map', 'box'], ['candle', 'box'], ['letter', 'box']],
    fixes: [['frame', 108, 38], ['bulb', 108, 6], ['drawer', 108, 104]],
    dirt: { dust: 0.75, stains: 4, webs: 4 },
  },
  {
    id: 'attic', name: ['The Attic', 'Vinden'], cost: 1150,
    about: ['Under the roof beams: an old sea chest, a rocking horse and a round window.', 'Under takbjälkarna: en gammal sjömanskista, en gunghäst och ett runt fönster.'],
    bins: ['trash', 'chest', 'box'],
    items: [['wrap', 'trash'], ['can', 'trash'], ['paper', 'trash'], ['shirt', 'chest'], ['scarf', 'chest'], ['hat', 'chest'], ['teddy', 'box'], ['boat', 'box'], ['yarn', 'box']],
    fixes: [['window', 56, 56], ['bulb', 108, 6]],
    dirt: { dust: 0.85, stains: 4, webs: 6 },
  },
  {
    id: 'garden', name: ['The Conservatory', 'Vinterträdgården'], cost: 1500,
    about: ['Glass walls, lemon trees and the best view of the sea in the house.', 'Väggar av glas, citronträd och husets bästa utsikt mot havet.'],
    bins: ['trash', 'compost', 'shelf'],
    items: [['can', 'trash'], ['wrap', 'trash'], ['bottle', 'trash'], ['leaf', 'compost'], ['leaf', 'compost'], ['core', 'compost'], ['banana', 'compost'], ['pot', 'shelf'], ['shell', 'shelf'], ['hat', 'shelf']],
    fixes: [['plant', 24, 96], ['plant', 192, 96], ['window', 108, 44]],
    dirt: { dust: 0.6, stains: 6, webs: 4 },
  },
  // två rum utanför huset vid havet (s7), efter de åtta i huset
  {
    id: 'beach', name: ['The Beach Hut', 'Strandboden'], cost: 2000, outside: true,
    about: ['A blue hut on the sand with a surfboard, a life ring and sea-smelling towels.', 'En blå bod på stranden med surfbräda, livboj och handdukar som luktar hav.'],
    bins: ['trash', 'laundry', 'box'], items: [], fixes: [],
    dirt: { dust: 0.62, stains: 6, webs: 3 },
  },
  {
    id: 'lighthouse', name: ['The Lighthouse', 'Fyren'], cost: 2600, outside: true,
    about: ['The round room under the lamp, with a great brass lens and a spiral stair.', 'Det runda rummet under lampan, med en stor lins av mässing och en spiraltrappa.'],
    bins: ['trash', 'chest', 'box'], items: [], fixes: [],
    dirt: { dust: 0.65, stains: 6, webs: 5 },
  },
];
export const ROOM_IDX = Object.fromEntries(ROOMS.map((r, i) => [r.id, i]));
// rum som har målats om (js/rooms/<id>.js) har sina egna saker, trasiga saker och ytor att lägga saker på
for (const r of ROOMS) { const a = ART[r.id]; if (a?.paint) { r.items = a.items; r.fixes = a.fixes; r.spots = a.spots || []; } }

// ---------- trasigt: ett tryck lagar ----------
export const FIXES = {
  frame: { name: ['Crooked painting', 'Sned tavla'], done: ['Straight!', 'Rak!'] },
  bulb: { name: ['Dead light bulb', 'Trasig glödlampa'], done: ['Let there be light!', 'Det blev ljus!'] },
  drawer: { name: ['Stuck drawer', 'Låda som fastnat'], done: ['Shut tight.', 'Stängd.'] },
  clock: { name: ['Stopped clock', 'Klockan har stannat'], done: ['Tick, tock!', 'Tick, tack!'] },
  plant: { name: ['Thirsty plant', 'Törstig växt'], done: ['Green again!', 'Grön igen!'] },
  mirror: { name: ['Foggy mirror', 'Immig spegel'], done: ['Sparkling!', 'Skinande!'] },
  tap: { name: ['Dripping tap', 'Droppande kran'], done: ['No more drips.', 'Inga fler droppar.'] },
  curtain: { name: ['Fallen curtain', 'Nedfallen gardin'], done: ['Hung up again.', 'Uppe igen.'] },
  window: { name: ['Cracked window', 'Spräckt ruta'], done: ['New glass!', 'Nytt glas!'] },
};

// ---------- verktygen i skrubbsteget ----------
// works: vilken smuts verktyget tar. cloth = damm, sponge = fläckar, duster = spindelnät.
export const TOOLS = [
  { id: 'cloth', icon: 'cloth', name: ['Cloth', 'Trasa'], works: 1 },
  { id: 'sponge', icon: 'sponge', name: ['Sponge', 'Svamp'], works: 2 },
  { id: 'duster', icon: 'duster', name: ['Duster', 'Dammvippa'], works: 3 },
];
export const DIRT_NAME = { 1: ['dust', 'damm'], 2: ['stains', 'fläckar'], 3: ['cobwebs', 'spindelnät'] };

// ---------- inredningen: tre platser, fyra stilar var (två gratis, en för mynt, en i Stilsamlingen) ----------
export const SLOTS = [
  { id: 'wall', name: ['Wallpaper', 'Tapet'] },
  { id: 'rug', name: ['Rug', 'Matta'] },
  { id: 'lamp', name: ['Lamp', 'Lampa'] },
  { id: 'plant', name: ['Plant', 'Växt'], optional: true },   // den fjärde platsen (s6), inte krav för att bli klar
];
// event: 'vinter' = julstilarna under Vinterstädningen (s3), gratis medan händelsen pågår och kvar i rummet efteråt
export const STYLES = {
  wall: [
    { id: 'cream', name: ['Seashell cream', 'Snäckvit'], cost: 0 },
    { id: 'stripe', name: ['Harbour stripes', 'Hamnränder'], cost: 0 },
    { id: 'rose', name: ['Rose garden', 'Rosenträdgård'], cost: 120 },
    { id: 'damask', name: ['Golden damask', 'Gulddamast'], premium: true },
    { id: 'checks', name: ['Sea gingham', 'Havsrutig'], cost: 200 },
    { id: 'stars', name: ['Starry night', 'Stjärnnatt'], cost: 280 },
    { id: 'holly', name: ['Christmas stripes', 'Julränder'], cost: 0, event: 'vinter' },
  ],
  rug: [
    { id: 'rag', name: ['Rag rug', 'Trasmatta'], cost: 0 },
    { id: 'runner', name: ['Blue runner', 'Blå löpare'], cost: 0 },
    { id: 'patch', name: ['Patchwork', 'Lapptäcke'], cost: 160 },
    { id: 'shell', name: ['Shell carpet', 'Snäckmatta'], premium: true },
    { id: 'braid', name: ['Braided rug', 'Flätad matta'], cost: 220 },
    { id: 'sea', name: ['Ocean rug', 'Havsmatta'], cost: 300 },
    { id: 'xmasrug', name: ['Christmas rug', 'Julmatta'], cost: 0, event: 'vinter' },
  ],
  lamp: [
    { id: 'shade', name: ['Linen shade', 'Linneskärm'], cost: 0 },
    { id: 'lantern', name: ['Paper lantern', 'Papperslykta'], cost: 0 },
    { id: 'tulip', name: ['Tulip lamp', 'Tulpanlampa'], cost: 160 },
    { id: 'chandelier', name: ['Crystal chandelier', 'Kristallkrona'], premium: true },
    { id: 'globe', name: ['Opal globe', 'Opalglob'], cost: 240 },
    { id: 'pearl', name: ['Shell lamp', 'Snäcklampa'], cost: 320 },
    { id: 'starlamp', name: ['Christmas star', 'Julstjärna'], cost: 0, event: 'vinter' },
  ],
  plant: [
    { id: 'fern', name: ['Fern', 'Ormbunke'], cost: 0 },
    { id: 'cactus', name: ['Cactus', 'Kaktus'], cost: 0 },
    { id: 'lemon', name: ['Lemon tree', 'Citronträd'], cost: 180 },
    { id: 'palm', name: ['Palm', 'Palm'], cost: 260 },
    { id: 'xmastree', name: ['Christmas tree', 'Julgran'], cost: 0, event: 'vinter' },
  ],
};

// ---------- belöningar ----------
// rummet: grundpris + per rum + per stjärna. Snabbstädning: mindre, och dagens första ger dubbelt.
export const ROOM_PAY = (i, stars) => 100 + 25 * i + 15 * stars;
export const QUICK_PAY = (i) => 30 + 6 * i;
// Gäster som checkar ut under dagen: när alla rum är städade kommer nästa efter en minut, sedan tio minuter, 45 minuter, två och
// sex timmar (högst fem per dag, högst DAY_MAX stökiga rum på en gång). Lite lägre lön än morgonens. Inget går förlorat om man låter bli.
export const STAYS = [60, 600, 2700, 7200, 21600];
export const DAY_MAX = 3;
export const DAY_PAY = (i) => 12 + 2 * i;
// Rummets standard och städförrådet: många små köp mellan rummen, från det fjärde klara rummet (de första fem minuterna är som förut).
// Standard: varje nivå ger STD_TIP mynt mer varje gång rummet snabbstädas och STD_RENT mynt mer i hyra om dagen.
export const LEVELS_FROM = 4, STD_MAX = 20, STD_TIP = 10, STD_RENT = 5;
export const STD_COST = (i, niva) => Math.round((60 + 4 * i) * (1 + 0.8 * niva) * (1 + 0.15 * Math.max(0, niva - 9)) / 5) * 5;
// Städförrådet: trasan, svampen och dammvippan tar en bredare yta för varje nivå (1 bildpunkt i radie), lödderbomben tar 4 % mer av smutsen.
export const GEAR = ['cloth', 'sponge', 'duster', 'soap'], GEAR_MAX = 5, SOAP_PART = 0.25, SOAP_STEP = 0.04;
export const GEAR_COST = (niva) => [80, 160, 260, 380, 520][niva];
export const RENT = 8;          // mynt per klart rum och dag (hämtas i husvyn, högst 3 dagar sparas)
export const SOAP_COST = 40;    // en lödderbomb i butiken (tar en fjärdedel av smutsen direkt)

// dagens gåva: sju kort, ett per dag man spelar. Dag 5 lödder, dag 7 störst.
export const GIFTS = [
  { coins: 50 }, { coins: 60 }, { coins: 70 }, { coins: 80 }, { soap: 2 }, { coins: 100 }, { coins: 250, soap: 3 },
];

// smeknamn till kompislistan (ingen fritext, så att inget olämpligt syns hos andra)
export const NICK_A = ['Sudsy', 'Sparkly', 'Tidy', 'Breezy', 'Shiny', 'Bubbly', 'Sunny', 'Cosy', 'Salty', 'Merry', 'Fluffy', 'Plucky'];
export const NICK_B = ['Mop', 'Sponge', 'Duster', 'Broom', 'Bucket', 'Gull', 'Otter', 'Seal', 'Puffin', 'Crab', 'Kitten', 'Teacup'];

// ---------- «Fler spel från 8bitcat» (App Store-ID, namn per språk; bara = bara på det språket) ----------
export const MORE = [
  { id: '6818844405', sv: 'Pixelcity: Familj & husdjur', en: 'Pixelcity: Life Sim' },
  { id: '6844266864', sv: 'Add & Conquer', en: 'Add & Conquer' },
  { id: '6845627013', sv: 'Kurvkungen', en: 'Kurvkungen' },
  { id: '6845551031', sv: 'Survive the Sea', en: 'Survive the Sea' },
  { id: '6843474604', sv: 'Moon Dust Inc', en: 'Moon Dust Inc' },
  { id: '6843512242', sv: 'Last Fire: Survive the Night', en: 'Last Fire: Survive the Night' },
  { id: '6839119728', sv: 'Mobilfabriken: Tycoon', en: 'Smartphone Empire: Tycoon' },
  { id: '6840295031', sv: 'Imperium: Lagar & Nationer', en: 'Imperium: Laws & Nations' },
  { id: '6843678986', sv: '2011 Jupiter Incident Lite', en: '2011 Jupiter Incident Lite' },
  { id: '6841989640', sv: 'Momiji: Lär dig japanska', en: 'Momiji: Learn Japanese' },
  { id: '6840662887', sv: 'Strength Stretching', en: 'Strength Stretching' },
  { id: '6821125548', sv: 'Pixelskolan: Matte & läxor', bara: 'sv' },
  { id: '6842198520', sv: 'Elprisprognos: Elpris idag', bara: 'sv' },
];
