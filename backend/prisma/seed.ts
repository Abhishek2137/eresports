import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create default admin user
  const hashedPassword = await bcrypt.hash('admin123', 10);
  
  const admin = await prisma.adminUser.upsert({
    where: { email: 'admin@esports.com' },
    update: {},
    create: {
      email: 'admin@esports.com',
      passwordHash: hashedPassword,
      name: 'Admin User',
    },
  });

  console.log('✅ Created admin user:', admin.email);

  // Create sample tournament
  const tournament = await prisma.tournament.create({
    data: {
      name: 'BGMI Championship 2024',
      date: new Date('2024-12-25'),
      time: '10:00:00',
      location: 'Online',
      prizePool: '₹50,000',
      registrationFee: 249,
      maxTeams: 64,
      status: 'Registration Open',
      description: 'Join the biggest BGMI tournament of the season! Compete with the best teams across India.',
      rules: '1. Squad Format (4 players)\n2. TPP Mode Only\n3. Erangel & Miramar Maps\n4. Best of 6 Matches',
    },
  });

  console.log('✅ Created sample tournament:', tournament.name);

  // Create sample team members
  const teamMembers = [
    {
      name: 'Arjun Kumar',
      role: 'Founder & Tournament Director',
      email: 'arjun@esports.com',
      contact: '+91 9876543210',
    },
    {
      name: 'Priya Sharma',
      role: 'Event Manager',
      email: 'priya@esports.com',
      contact: '+91 9876543211',
    },
    {
      name: 'Rohit Singh',
      role: 'Technical Lead',
      email: 'rohit@esports.com',
      contact: '+91 9876543212',
    },
  ];

  for (const member of teamMembers) {
    await prisma.teamMember.upsert({
      where: { email: member.email },
      update: {},
      create: member,
    });
  }

  console.log('✅ Created team members');

  console.log('🎉 Seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

