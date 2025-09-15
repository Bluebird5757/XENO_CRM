(async () => {
  const { faker } = await import('@faker-js/faker');
  const mongoose = require('mongoose');
  require('dotenv').config();

  const Customer = require('./models/Customer');
  const connectDB = require('./config/db');

  async function seed() {
    await connectDB(process.env.MONGO_URI);
    await Customer.deleteMany({});

    const arr = [];
    for (let i = 0; i < 80; i++) {
      const total = Math.floor(Math.random() * 50000);
      const lastPurchase = Math.random() > 0.2 ? faker.date.recent({ days: 120 }) : null;

      arr.push({
        name: faker.person.fullName(),
        email: faker.internet.email(),
        phone: faker.phone.number('9#########'),
        joinedAt: faker.date.past({ years: 1 }),
        lastPurchase,
        totalSpent: total,
        purchases: lastPurchase
          ? [{ date: lastPurchase, amount: total, items: ['item1', 'item2'] }]
          : [],
      });
    }

    await Customer.insertMany(arr);
    console.log('✅ Seeded customers');
    process.exit(0);
  }

  seed().catch(err => {
    console.error('❌ Seeding error:', err);
    process.exit(1);
  });
})();
