const Piatto = require('../models/Piatto');
const Tavolo = require('../models/Tavolo');

const menuSeed = [
  {
    seedKey: 'signature-midnight',
    legacyNames: ['Inferno Royale'],
    name: 'La Belva di Mezzanotte',
    category: 'Burger',
    tag: 'Signature burger',
    heat: 'Cult burger 10/10',
    price: 22,
    description: 'Doppio smash dry aged, cheddar colato, bacon laccato, salsa nera e cipolla fondente.',
    image: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?auto=format&fit=crop&w=1200&q=90',
  },
  {
    name: 'Black Truffle Crush',
    category: 'Burger',
    tag: 'Tartufo nero',
    heat: 'Umami profondo',
    price: 22,
    description: 'Patty succoso, provolone affumicato, crema al tartufo, funghi arrostiti, bun al carbone.',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1200&q=90',
  },
  {
    name: 'Bacon Cathedral',
    category: 'Burger',
    tag: 'Bacon croccante',
    heat: 'Crunch estremo',
    price: 19,
    description: 'Tre strati di bacon, salsa BBQ scura, cheddar fuso, lattuga iceberg e pickles.',
    image: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&w=1200&q=90',
  },
  {
    name: 'Acid Pickle Club',
    category: 'Burger',
    tag: 'Fresco brutale',
    heat: 'Acido brillante',
    price: 16,
    description: 'Smash burger, cetriolini acid, lattuga croccante, senape antica e salsa della casa.',
    image: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&w=1200&q=90',
  },
  {
    name: 'Golden Drip',
    category: 'Chicken',
    tag: 'Formaggio fuso',
    heat: 'Filante totale',
    price: 17,
    description: 'Chicken croccante, colata di gouda, mayo al lime, jalapeno canditi e insalata fresca.',
    image: 'https://images.unsplash.com/photo-1551782450-a2132b4ba21d?auto=format&fit=crop&w=1200&q=90',
  },
  {
    name: 'Crispy Smoke Club',
    category: 'Chicken',
    tag: 'Pollo croccante',
    heat: 'Crunch affumicato',
    price: 15,
    description: 'Pollo impanato, bacon sbriciolato, iceberg, salsa affumicata e pane tostato.',
    image: 'https://images.unsplash.com/photo-1550507992-eb63ffee0847?auto=format&fit=crop&w=1200&q=90',
  },
  {
    name: 'Smoked Beast',
    category: 'Special',
    tag: 'Affumicato vivo',
    heat: 'Fumo e sale',
    price: 21,
    description: 'Pulled beef, salsa affumicata, cipolla crispy, cheddar rosso e pane tostato al burro.',
    image: 'https://images.unsplash.com/photo-1520072959219-c595dc870360?auto=format&fit=crop&w=1200&q=90',
  },
  {
    name: 'Pulled Pork Noir',
    category: 'Special',
    tag: 'Maiale sfilacciato',
    heat: 'BBQ scuro',
    price: 18,
    description: 'Pulled pork glassato, coleslaw acido, salsa BBQ al caffè e chips di cipolla.',
    image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=1200&q=90',
  },
  {
    name: 'Neon Veggie Melt',
    category: 'Veggie',
    tag: 'Plant based',
    heat: 'Verde elettrico',
    price: 14,
    description: 'Burger vegetale, avocado lime, cheddar vegan, lattuga croccante e salsa verde.',
    image: 'https://images.unsplash.com/photo-1520072959219-c595dc870360?auto=format&fit=crop&w=1200&q=90',
  },
  {
    name: 'Mushroom Ritual',
    category: 'Veggie',
    tag: 'Funghi arrostiti',
    heat: 'Umami vegetale',
    price: 15,
    description: 'Portobello arrosto, crema al pepe nero, cipolla caramellata e provola affumicata.',
    image: 'https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=1200&q=90',
  },
  {
    name: 'Truffle Loaded Fries',
    category: 'Fritti',
    tag: 'Patate premium',
    heat: 'Tartufo caldo',
    price: 8,
    description: 'Patate croccanti, fonduta al tartufo, parmigiano e pepe nero.',
    image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=1200&q=90',
  },
  {
    name: 'Cheddar Bacon Fries',
    category: 'Fritti',
    tag: 'Cheddar drip',
    heat: 'Filante salato',
    price: 7,
    description: 'Patatine, cheddar fuso, bacon croccante, cipollotto e salsa ranch.',
    image: 'https://images.unsplash.com/photo-1585109649139-366815a0d713?auto=format&fit=crop&w=1200&q=90',
  },
  {
    name: 'Onion Halo',
    category: 'Fritti',
    tag: 'Anelli dorati',
    heat: 'Crunch secco',
    price: 6,
    description: 'Onion rings spessi, panatura speziata e mayo affumicata.',
    image: 'https://images.unsplash.com/photo-1639024471283-03518883512d?auto=format&fit=crop&w=1200&q=90',
  },
  {
    name: 'Magma Sauce',
    category: 'Salse',
    tag: 'Fuoco',
    heat: 'Piccantezza 10/10',
    price: 2,
    description: 'Salsa rossa con peperoncino fermentato, lime e paprika affumicata.',
    image: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=1200&q=90',
  },
  {
    name: 'Black Garlic Mayo',
    category: 'Salse',
    tag: 'Aglio nero',
    heat: 'Cremosa intensa',
    price: 2,
    description: 'Maionese densa, aglio nero, aceto di mele e pepe tostato.',
    image: 'https://images.unsplash.com/photo-1472476443507-c7a5948772fc?auto=format&fit=crop&w=1200&q=90',
  },
  {
    name: 'Smoked BBQ',
    category: 'Salse',
    tag: 'Affumicata',
    heat: 'Dolce scuro',
    price: 2,
    description: 'BBQ artigianale con melassa, caffè, chipotle e fumo naturale.',
    image: 'https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=1200&q=90',
  },
  {
    name: 'Blood Orange Soda',
    category: 'Bevande',
    tag: 'Arancia rossa',
    heat: 'Frizzante acid',
    price: 5,
    description: 'Soda artigianale all arancia rossa, pepe rosa e scorza bruciata.',
    image: 'https://images.unsplash.com/photo-1624517452488-04869289c4ca?auto=format&fit=crop&w=1200&q=90',
  },
  {
    name: 'Craft Cola',
    category: 'Bevande',
    tag: 'Cola speziata',
    heat: 'Ghiaccio e spezie',
    price: 5,
    description: 'Cola botanica con vaniglia, cannella, agrumi scuri e bollicina fine.',
    image: 'https://images.unsplash.com/photo-1554866585-cd94860890b7?auto=format&fit=crop&w=1200&q=90',
  },
  {
    name: 'Smoked Lager',
    category: 'Bevande',
    tag: 'Birra artigianale',
    heat: 'Malto tostato',
    price: 7,
    description: 'Lager ambrata con finale affumicato, perfetta con bacon e BBQ.',
    image: 'https://images.unsplash.com/photo-1608270586620-248524c67de9?auto=format&fit=crop&w=1200&q=90',
  },
  {
    name: 'Molten Brownie',
    category: 'Dolci',
    tag: 'Cioccolato caldo',
    heat: 'Fondente lava',
    price: 8,
    description: 'Brownie morbido, cuore fondente, sale Maldon e crema alla vaniglia.',
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1200&q=90',
  },
  {
    name: 'Burnt Cheesecake',
    category: 'Dolci',
    tag: 'Basque style',
    heat: 'Caramello bruciato',
    price: 8,
    description: 'Cheesecake bruciata, salsa ai frutti rossi e crumble al burro.',
    image: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=1200&q=90',
  },
  {
    name: 'Vanilla Black Shake',
    category: 'Dolci',
    tag: 'Milkshake',
    heat: 'Freddo cremoso',
    price: 7,
    description: 'Milkshake vaniglia bourbon, crumble cacao e panna bruciata.',
    image: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=1200&q=90',
  },
];

const tavoliSeed = [
  { id_tavolo: 1, numero_posti: 2, sala: 'Main Room' },
  { id_tavolo: 2, numero_posti: 2, sala: 'Main Room' },
  { id_tavolo: 3, numero_posti: 4, sala: 'Main Room' },
  { id_tavolo: 4, numero_posti: 4, sala: 'Main Room' },
  { id_tavolo: 5, numero_posti: 6, sala: 'Fire Room' },
  { id_tavolo: 6, numero_posti: 8, sala: 'Fire Room' },
  { id_tavolo: 7, numero_posti: 2, sala: 'Neon Bar' },
  { id_tavolo: 8, numero_posti: 4, sala: 'Neon Bar' },
  { id_tavolo: 9, numero_posti: 6, sala: 'Private Heat' },
];

async function seedDatabase() {
  await Promise.all(
    menuSeed.map((piatto) =>
      Piatto.findOneAndUpdate(
        { name: piatto.name },
        { ...piatto, active: true },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      )
    )
  );

  await Promise.all(
    tavoliSeed.map((tavolo) =>
      Tavolo.findOneAndUpdate(
        { id_tavolo: tavolo.id_tavolo },
        { ...tavolo },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      )
    )
  );

  console.log(`Seed sincronizzato: ${menuSeed.length} piatti, ${tavoliSeed.length} tavoli.`);
}

module.exports = { seedDatabase, menuSeed, tavoliSeed };
