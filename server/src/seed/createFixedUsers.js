import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../models/User.js";
import dotenv from "dotenv";

dotenv.config();

await mongoose.connect(process.env.MONGO_URI);

const createUser = async (name, email, role) => {
  const password = await bcrypt.hash("123456", 10);

  await User.updateOne(
    { email },
    { name, email, password, role },
    { upsert: true }
  );
};

await createUser("Admin", "admin@test.com", "admin");
await createUser("Authority", "authority@test.com", "authority");

console.log("Fixed users created");
process.exit();
