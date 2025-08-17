import User from "../models/User.js";
import { Ward, Bed } from "../models/Bed.js";

(async () => {
  const users = await User.countDocuments();
  if (users === 0) {
    await User.create([
      {
        name: "Admin",
        email: "admin@hms.local",
        password: "Passw0rd!",
        role: "admin",
      },
      {
        name: "Dr. Smith",
        email: "dr@hms.local",
        password: "Passw0rd!",
        role: "doctor",
        department: "Cardiology",
      },
      {
        name: "Nurse Joy",
        email: "nurse@hms.local",
        password: "Passw0rd!",
        role: "nurse",
      },
      {
        name: "Reception",
        email: "reception@hms.local",
        password: "Passw0rd!",
        role: "reception",
      },
      {
        name: "Billing",
        email: "billing@hms.local",
        password: "Passw0rd!",
        role: "billing",
      },
    ]);
    console.log("Seeded users");
  }
  const wards = await Ward.countDocuments();
  if (wards === 0) {
    const w1 = await Ward.create({
      name: "General Ward",
      type: "general",
      floor: 2,
    });
    await Bed.create([
      { code: "G-201", ward: w1._id },
      { code: "G-202", ward: w1._id },
    ]);
    console.log("Seeded wards/beds");
  }
})();
