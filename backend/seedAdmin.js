const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

require('./models/User');
require('./models/Service');
require('./models/Request');
require('./models/Review');
require('./models/Payment');

const { connectDB, sequelize } = require('./config/db');
const User = require('./models/User');

async function main() {
  await connectDB();

  const email = 'admin@example.com';
  const existing = await User.findOne({ email });

  if (existing) {
    console.log('Admin already exists:', email);
  } else {
    await User.create({
      name: 'Admin',
      email,
      password: 'password123',
      role: 'admin',
      location: 'Admin HQ',
    });
    console.log('Admin user created:', email);
  }

  await sequelize.close();
  process.exit(0);
}

main().catch(async (err) => {
  console.error(err.message);
  await sequelize.close();
  process.exit(1);
});
