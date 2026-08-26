import 'dotenv/config';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import bcrypt from 'bcrypt';

async function run() {
  const email = process.argv[2] || 'dev+user@example.com';
  const password = process.argv[3] || 'DevPass123';
  const name = process.argv[4] || 'Dev User';

  await connectDB();

  const existing = await User.findOne({ email });
  if (existing) {
    console.log('User already exists:', email, 'id=', existing._id.toString());
    process.exit(0);
  }

  const hash = await bcrypt.hash(password, 10);
  const user = new User({ name, email, password: hash });
  await user.save();
  console.log('Created user:', email);
  console.log('Password:', password);
  console.log('UserId:', user._id.toString());
  process.exit(0);
}

run().catch(err => { console.error(err); process.exit(1); });
