const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcrypt');

// Load env vars
dotenv.config();

// Connect to database
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

// User Model
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ['user', 'provider', 'admin'], default: 'user' },
    location: { type: String, required: true },
  },
  { timestamps: true }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

const User = mongoose.models.User || mongoose.model('User', userSchema);

const demoUsers = [
  {
    name: 'Admin User',
    email: 'admin@communityhelp.com',
    password: 'password123',
    role: 'admin',
    location: 'New York, NY'
  },
  {
    name: 'John Provider',
    email: 'john.provider@example.com',
    password: 'password123',
    role: 'provider',
    location: 'Brooklyn, NY'
  },
  {
    name: 'Jane Plumber',
    email: 'jane.plumber@example.com',
    password: 'password123',
    role: 'provider',
    location: 'Queens, NY'
  },
  {
    name: 'Alice Customer',
    email: 'alice.user@example.com',
    password: 'password123',
    role: 'user',
    location: 'Manhattan, NY'
  },
  {
    name: 'Bob Customer',
    email: 'bob.user@example.com',
    password: 'password123',
    role: 'user',
    location: 'Staten Island, NY'
  }
];

const seedUsers = async () => {
  try {
    await connectDB();
    
    // Clear existing users
    await User.deleteMany();
    console.log('Existing users cleared.');

    // Insert demo users
    for (const user of demoUsers) {
      await User.create(user);
    }
    
    console.log('Demo users inserted successfully!');
    process.exit(0);
  } catch (error) {
    console.error(`Error seeding users: ${error.message}`);
    process.exit(1);
  }
};

seedUsers();
