import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function main() {
  console.log("Seeding admin + demo accounts...");

  // 1. Admin user
  const adminPass = await bcrypt.hash("Payswap123456", 12);
  const admin = await db.user.upsert({
    where: { email: "ekontetevi@gmail.com" },
    update: {},
    create: {
      email: "ekontetevi@gmail.com",
      name: "Tetevi (Admin)",
      handle: "@admin",
      passwordHash: adminPass,
      isAdmin: true,
      isDemo: false,
      userType: "admin",
      role: "Platform Admin",
      bio: "Eks Connect platform administrator.",
      trustScore: 100,
    },
  });
  console.log("Admin created:", admin.email);

  // 2. Demo accounts — one per user type
  const demos = [
    {
      email: "member@demo.eksconnect.app",
      name: "Demo Member",
      handle: "@demo_member",
      userType: "member",
      role: "Everyday user",
      bio: "Exploring interests and making friends.",
      city: "Accra",
      country: "Ghana",
    },
    {
      email: "founder@demo.eksconnect.app",
      name: "Demo Founder",
      handle: "@demo_founder",
      userType: "founder",
      role: "Founder · DemoCo",
      bio: "Building an AI SaaS. Looking for a cofounder and investors.",
      city: "Accra",
      country: "Ghana",
    },
    {
      email: "investor@demo.eksconnect.app",
      name: "Demo Investor",
      handle: "@demo_investor",
      userType: "investor",
      role: "Angel Investor",
      bio: "Backing pre-seed founders across Africa. Climate + AI infra focus.",
      city: "Accra",
      country: "Ghana",
    },
    {
      email: "creator@demo.eksconnect.app",
      name: "Demo Creator",
      handle: "@demo_creator",
      userType: "creator",
      role: "Streamer & Educator",
      bio: "Live-streaming research and coding sessions.",
      city: "Lagos",
      country: "Nigeria",
    },
  ];

  for (const d of demos) {
    const pass = await bcrypt.hash("demo1234", 12);
    const user = await db.user.upsert({
      where: { email: d.email },
      update: {},
      create: {
        ...d,
        passwordHash: pass,
        isDemo: true,
        trustScore: 80,
      },
    });
    console.log("Demo created:", user.email, "(" + user.userType + ")");
  }

  console.log("Seed complete.");
  console.log("");
  console.log("=== LOGIN CREDENTIALS ===");
  console.log("Admin:     ekontetevi@gmail.com / Payswap123456");
  console.log("Member:    member@demo.eksconnect.app / demo1234");
  console.log("Founder:   founder@demo.eksconnect.app / demo1234");
  console.log("Investor:  investor@demo.eksconnect.app / demo1234");
  console.log("Creator:   creator@demo.eksconnect.app / demo1234");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
