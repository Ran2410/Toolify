import bcrypt from "bcrypt";
import User from "../models/usermodel.js";

const seedUsers = async () => {
  const users = [
    {
      name: "Admin",
      email: "admin@gmail.com",
      password: await bcrypt.hash("admin123", 10),
      role: "admin",
      isActive: true
    },
    {
      name: "Petugas",
      email: "petugas@gmail.com",
      password: await bcrypt.hash("petugas123", 10),
      role: "petugas",
      isActive: true
    },
    {
      name: "Peminjam",
      email: "user@gmail.com",
      password: await bcrypt.hash("user123", 10),
      role: "user",
      isActive: true
    }
  ];

  for (const user of users) {
    const exists = await User.findOne({ where: { email: user.email } });
    if (!exists) {
      await User.create(user);
      console.log(`User ${user.email} created`);
    } else {
      console.log(`User ${user.email} already exists`);
    }
  }

  console.log("User seeding completed");
};

export default seedUsers;
