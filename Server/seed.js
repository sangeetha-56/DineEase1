// Run:  npm run seed   → replaces all foods and tables with sample data
require('dotenv').config();
const mongoose = require('mongoose');
const Food = require('./models/Food');
const Table = require('./models/Table');

const img = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&q=70`;

const foods = [
  // Starters
  { name: 'Paneer Tikka', description: 'Char-grilled cottage cheese marinated in yoghurt, ginger and smoked spices.', price: 280, category: 'Starters', image: img('photo-1567188040759-fb8a883dc6d8'), isFeatured: true },
  { name: 'Crispy Calamari', description: 'Lightly battered squid rings with lemon aioli and chilli flakes.', price: 340, category: 'Starters', image: img('photo-1604909052743-94e838986d24') },
  { name: 'Bruschetta Trio', description: 'Toasted sourdough with tomato basil, mushroom and olive tapenade.', price: 240, category: 'Starters', image: img('photo-1572695157366-5e585ab2b69f') },
  { name: 'Chicken Satay', description: 'Skewered chicken with a warm peanut dipping sauce and pickled cucumber.', price: 320, category: 'Starters', image: img('photo-1555939594-58d7cb561ad1'), isFeatured: true },
  // Main Course
  { name: 'Butter Chicken', description: 'Tender chicken in a velvety tomato and butter gravy, served with naan.', price: 420, category: 'Main Course', image: img('photo-1603894584373-5ac82b2ae398'), isFeatured: true },
  { name: 'Hyderabadi Biryani', description: 'Fragrant basmati layered with slow-cooked spiced meat, saffron and fried onions.', price: 460, category: 'Main Course', image: img('photo-1563379091339-03b21ab4a4f8'), isFeatured: true },
  { name: 'Truffle Mushroom Pasta', description: 'Fresh tagliatelle in a creamy mushroom and truffle oil sauce.', price: 390, category: 'Main Course', image: img('photo-1473093295043-cdd812d0e601') },
  { name: 'Grilled Salmon', description: 'Pan-seared salmon fillet with lemon butter, asparagus and baby potatoes.', price: 640, category: 'Main Course', image: img('photo-1467003909585-2f8a72700288') },
  { name: 'Wood-fired Margherita', description: 'Stone-baked pizza with San Marzano tomato, mozzarella and fresh basil.', price: 350, category: 'Main Course', image: img('photo-1565299624946-b28f40a0ae38') },
  { name: 'Signature Beef Burger', description: 'Juicy beef patty, aged cheddar, caramelised onion and house sauce in a brioche bun.', price: 380, category: 'Main Course', image: img('photo-1568901346375-23c9450c58cd') },
  // Desserts
  { name: 'Molten Chocolate Cake', description: 'Warm dark chocolate cake with a gooey centre and vanilla ice cream.', price: 220, category: 'Desserts', image: img('photo-1578985545062-69928b1d9587'), isFeatured: true },
  { name: 'Classic Tiramisu', description: 'Espresso-soaked sponge layered with mascarpone cream and cocoa.', price: 240, category: 'Desserts', image: img('photo-1571877227200-a0d98ea607e9') },
  { name: 'Gulab Jamun Duo', description: 'Two warm milk dumplings in cardamom rose syrup with pistachio.', price: 150, category: 'Desserts', image: img('photo-1666190092159-3171cf0fbb12') },
  // Beverages
  { name: 'Fresh Lime Soda', description: 'Hand-pressed lime, mint and soda – sweet, salted or mixed.', price: 120, category: 'Beverages', image: img('photo-1513558161293-cdaf765ed2fd') },
  { name: 'Cold Coffee', description: 'Slow-brewed coffee blended with milk and a scoop of vanilla ice cream.', price: 160, category: 'Beverages', image: img('photo-1461023058943-07fcbe16d735') },
  { name: 'Masala Chai', description: 'Assam tea simmered with ginger, cardamom and fresh milk.', price: 90, category: 'Beverages', image: img('photo-1571934811356-5cc061b6821f') },
];

const tables = [
  { number: 1, capacity: 2, location: 'Window' }, { number: 2, capacity: 2, location: 'Window' },
  { number: 3, capacity: 4, location: 'Indoor' }, { number: 4, capacity: 4, location: 'Indoor' },
  { number: 5, capacity: 4, location: 'Garden' }, { number: 6, capacity: 6, location: 'Indoor' },
  { number: 7, capacity: 8, location: 'Private Room' }, { number: 8, capacity: 10, location: 'Private Room' },
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Food.deleteMany({});
  await Table.deleteMany({});
  await Food.insertMany(foods);
  await Table.insertMany(tables);
  console.log(`Seeded ${foods.length} food items and ${tables.length} tables`);
  await mongoose.disconnect();
})();
