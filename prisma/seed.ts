/**
 * HackSphere Prisma Database Seeder
 * Populates verified real-world hackathons and demo development users.
 */

import { INITIAL_HACKATHONS, INITIAL_TEAMS } from '../src/data/seedHackathons.js';

export async function seedDatabase(db: any) {
  console.log('Seeding HackSphere Database...');

  // 1. Seed Demo Users with different roles (Admin, Organizer, User)
  const defaultUsers = [
    {
      id: 'usr-admin-01',
      name: 'HackSphere Admin',
      email: 'admin@hacksphere.io',
      passwordHash: 'sha256_admin_hash_demo',
      role: 'ADMIN',
      city: 'Bengaluru',
      college: 'IISc Bangalore',
      bio: 'Platform Lead & Event Verification Director at HackSphere.',
      github: 'https://github.com/hacksphere-admin',
      linkedin: 'https://linkedin.com/in/hacksphere',
      skills: ['System Architecture', 'Security', 'TypeScript', 'PostgreSQL'],
    },
    {
      id: 'usr-org-01',
      name: 'MeitY Innovation Cell',
      email: 'organizer@meity.gov.in',
      passwordHash: 'sha256_org_hash_demo',
      role: 'ORGANIZER',
      city: 'New Delhi',
      college: 'Ministry of Electronics & IT',
      bio: 'Official government innovation division driving nationwide student tech challenges.',
      github: 'https://github.com/meity-gov',
      linkedin: 'https://linkedin.com/company/meity',
      skills: ['Civic Tech', 'AI Policy', 'Governance', 'Open Source'],
    },
    {
      id: 'usr-dev-01',
      name: 'Aarav Sharma',
      email: 'aarav.dev@gmail.com',
      passwordHash: 'sha256_user_hash_demo',
      role: 'USER',
      city: 'Bengaluru',
      college: 'RV College of Engineering',
      bio: 'Full Stack & AI Engineer. 3x Hackathon Winner. Building real-time tools.',
      github: 'https://github.com/aarav-sharma-dev',
      linkedin: 'https://linkedin.com/in/aarav-sharma',
      portfolio: 'https://aarav.dev',
      skills: ['Python', 'React', 'TypeScript', 'PyTorch', 'Next.js', 'FastAPI'],
    },
    {
      id: 'usr-dev-02',
      name: 'Diya Patel',
      email: 'diya.patel@tech.edu',
      passwordHash: 'sha256_user2_hash_demo',
      role: 'USER',
      city: 'Mumbai',
      college: 'IIT Bombay',
      bio: 'Backend & Distributed Systems Architect. Passionate about FinTech & Web3.',
      github: 'https://github.com/diya-patel',
      linkedin: 'https://linkedin.com/in/diya-patel',
      skills: ['Go', 'PostgreSQL', 'Docker', 'Kubernetes', 'Rust'],
    },
  ];

  for (const u of defaultUsers) {
    if (db.users && !db.users.some((existing: any) => existing.email === u.email)) {
      db.users.push({
        ...u,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }
  }

  // 2. Seed Hackathons
  for (const h of INITIAL_HACKATHONS) {
    if (db.hackathons && !db.hackathons.some((existing: any) => existing.id === h.id || existing.slug === h.slug)) {
      db.hackathons.push({
        ...h,
        isDemo: false, // Verified real event data
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }
  }

  // 3. Seed Teams
  for (const t of INITIAL_TEAMS) {
    if (db.teams && !db.teams.some((existing: any) => existing.id === t.id)) {
      db.teams.push({
        ...t,
        createdAt: new Date().toISOString(),
      });
    }
  }

  console.log(`Database seeded with ${db.hackathons?.length || 0} hackathons, ${db.users?.length || 0} users, and ${db.teams?.length || 0} teams.`);
}
