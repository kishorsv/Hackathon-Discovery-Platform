import crypto from 'crypto';
import { z } from 'zod';
import { INITIAL_HACKATHONS, INITIAL_TEAMS, CITIES_COORDINATES, calculateDistanceKm } from '../data/seedHackathons.js';

// ==========================================
// TYPES & ENUMS MATCHING PRISMA SCHEMA
// ==========================================
export type Role = 'USER' | 'ORGANIZER' | 'ADMIN';
export type EventMode = 'Online' | 'Offline' | 'Hybrid';
export type EventStatus = 'upcoming' | 'ongoing' | 'registration_closed' | 'expired';
export type InvitationStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED';
export type ReportStatus = 'PENDING' | 'REVIEWED' | 'RESOLVED' | 'DISMISSED';

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  salt: string;
  image?: string;
  college?: string;
  city?: string;
  bio?: string;
  skills: string[];
  github?: string;
  linkedin?: string;
  portfolio?: string;
  role: Role;
  appliedHackathonIds?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface HackathonRecord {
  id: string;
  title: string;
  slug: string;
  tagline?: string;
  description: string;
  posterUrl?: string;
  bannerUrl?: string;
  logo: string;
  organizerLogo?: string;
  bannerGradient?: string;
  organizer: string;
  organizerName?: string;
  organizerType: 'Government' | 'Company' | 'College' | 'University' | 'Startup' | 'Community';
  organizerId?: string;
  location: string;
  venue?: string;
  address?: string;
  city: string;
  state?: string;
  country: string;
  latitude: number;
  longitude: number;
  mode: EventMode;
  startDate: string;
  endDate: string;
  registrationStart?: string;
  registrationDeadline: string;
  prizePool: number;
  currency: string;
  prizeBreakdown: Array<{ position: string; amount: string; perks?: string }>;
  teamMin: number;
  teamMax: number;
  eligibility: string;
  registrationFee: number;
  technologies: string[];
  categories: string[];
  tracks?: Array<{ name: string; description: string; problemStatement?: string }>;
  officialWebsite?: string;
  officialUrl?: string;
  organizerWebsite?: string;
  registrationUrl: string;
  discordUrl?: string;
  source: string;
  sourceUrl?: string;
  verified: 'Verified' | 'Pending' | 'Unverified';
  verificationDate: string;
  lastVerifiedAt?: string;
  verificationNotes?: string;
  status: EventStatus;
  isDemo: boolean;
  featured?: boolean;
  trending?: boolean;
  rules: string[];
  schedule: Array<{ time: string; title: string; description: string; type: string }>;
  aiSummary?: any;
  distanceKm?: number;
  clickCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface TeamRecord {
  id: string;
  name: string;
  hackathonId: string;
  hackathonTitle: string;
  leaderId: string;
  leaderName: string;
  leaderAvatar?: string;
  leaderCollege?: string;
  description: string;
  maxMembers: number;
  skillsRequired: string[];
  lookingForRoles: string[];
  status: 'open' | 'full';
  contactEmail?: string;
  createdAt: string;
}

export interface TeamMemberRecord {
  id: string;
  teamId: string;
  userId: string;
  name: string;
  role: string;
  avatar?: string;
  college?: string;
  joinedAt: string;
}

export interface TeamInvitationRecord {
  id: string;
  teamId: string;
  senderId: string;
  receiverId: string;
  receiverEmail: string;
  status: InvitationStatus;
  message?: string;
  createdAt: string;
}

export interface SavedHackathonRecord {
  id: string;
  userId: string;
  hackathonId: string;
  createdAt: string;
}

export interface NotificationRecord {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'invitation' | 'deadline' | 'verification' | 'announcement' | 'update' | 'info';
  read: boolean;
  actionUrl?: string;
  createdAt: string;
}

export interface ChatMessageRecord {
  id: string;
  teamId: string;
  senderId: string;
  senderName: string;
  senderRole?: string;
  senderAvatar?: string;
  content: string;
  type: 'text' | 'system' | 'code' | 'idea' | 'link';
  codeLanguage?: string;
  createdAt: string;
}

export interface ReportRecord {
  id: string;
  userId?: string;
  hackathonId: string;
  reason: string;
  description?: string;
  status: ReportStatus;
  createdAt: string;
}

export interface AnalyticsLog {
  id: string;
  type: 'search' | 'ai_match' | 'registration_click' | 'team_create' | 'event_view';
  userId?: string;
  hackathonId?: string;
  metadata?: any;
  timestamp: string;
}

// ==========================================
// ZOD VALIDATION SCHEMAS
// ==========================================
export const RegisterSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['USER', 'ORGANIZER', 'ADMIN']).optional().default('USER'),
  college: z.string().optional(),
  city: z.string().optional(),
  bio: z.string().optional(),
  skills: z.array(z.string()).optional().default([]),
});

export const LoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const UserUpdateSchema = z.object({
  name: z.string().min(2).optional(),
  city: z.string().optional(),
  college: z.string().optional(),
  bio: z.string().optional(),
  skills: z.array(z.string()).optional(),
  github: z.string().url().or(z.literal('')).optional(),
  linkedin: z.string().url().or(z.literal('')).optional(),
  portfolio: z.string().url().or(z.literal('')).optional(),
  image: z.string().optional(),
});

export const HackathonInputSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  tagline: z.string().optional(),
  organizer: z.string().min(2, 'Organizer name is required'),
  organizerType: z.enum(['Government', 'Company', 'College', 'University', 'Startup', 'Community']).optional().default('Company'),
  startDate: z.string(),
  endDate: z.string(),
  registrationDeadline: z.string(),
  mode: z.enum(['Online', 'Offline', 'Hybrid']),
  venue: z.string().optional(),
  city: z.string().min(1, 'City is required'),
  state: z.string().optional(),
  country: z.string().optional().default('India'),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  teamMin: z.number().min(1).optional().default(1),
  teamMax: z.number().min(1).optional().default(4),
  eligibility: z.string().optional().default('Open to all'),
  prizePool: z.number().min(0).optional().default(0),
  currency: z.string().optional().default('₹'),
  registrationFee: z.number().min(0).optional().default(0),
  registrationUrl: z.string().url('Valid registration URL is required'),
  officialWebsite: z.string().url().optional().or(z.literal('')),
  officialUrl: z.string().url().optional().or(z.literal('')),
  technologies: z.array(z.string()).optional().default([]),
  categories: z.array(z.string()).optional().default([]),
  rules: z.array(z.string()).optional().default([]),
  verified: z.enum(['Verified', 'Pending', 'Unverified']).optional().default('Verified'),
});

export const TeamInputSchema = z.object({
  hackathonId: z.string().min(1, 'Hackathon ID is required'),
  teamName: z.string().min(2, 'Team name must be at least 2 characters'),
  description: z.string().min(5, 'Description is required'),
  maxMembers: z.number().min(2).max(10).optional().default(4),
  lookingForRoles: z.array(z.string()).optional().default([]),
  skillsRequired: z.array(z.string()).optional().default([]),
  contactEmail: z.string().email().optional(),
});

export const ReportInputSchema = z.object({
  hackathonId: z.string().min(1, 'Hackathon ID is required'),
  reason: z.string().min(3, 'Reason is required'),
  description: z.string().optional(),
});

// ==========================================
// PASSWORD & AUTH SECURITY HELPERS
// ==========================================
const AUTH_SECRET = process.env.AUTH_SECRET || 'hacksphere_secure_fallback_secret_key_2026_jwt_token';

export function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const generatedSalt = salt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, generatedSalt, 1000, 64, 'sha512').toString('hex');
  return { hash, salt: generatedSalt };
}

export function verifyPassword(password: string, hash: string, salt: string): boolean {
  const computed = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
  return computed === hash;
}

export function generateToken(user: UserRecord): string {
  const payload = {
    sub: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 7 * 86400, // 7 days
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto.createHmac('sha256', AUTH_SECRET).update(payloadB64).digest('base64url');
  return `${payloadB64}.${signature}`;
}

export function verifyToken(token: string): { valid: boolean; payload?: any } {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return { valid: false };
    const [payloadB64, signature] = parts;
    const expectedSig = crypto.createHmac('sha256', AUTH_SECRET).update(payloadB64).digest('base64url');
    if (signature !== expectedSig) return { valid: false };

    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      return { valid: false }; // Expired
    }
    return { valid: true, payload };
  } catch (_e) {
    return { valid: false };
  }
}

// ==========================================
// DATABASE STORE SINGLETON
// ==========================================
class DatabaseStore {
  public users: UserRecord[] = [];
  public hackathons: HackathonRecord[] = [];
  public teams: TeamRecord[] = [];
  public teamMembers: TeamMemberRecord[] = [];
  public teamInvitations: TeamInvitationRecord[] = [];
  public savedHackathons: SavedHackathonRecord[] = [];
  public notifications: NotificationRecord[] = [];
  public chatMessages: ChatMessageRecord[] = [];
  public reports: ReportRecord[] = [];
  public analyticsLogs: AnalyticsLog[] = [];
  public sources: Array<{
    id: string;
    name: string;
    type: string;
    url: string;
    status: 'active' | 'synced' | 'error';
    lastSync: string;
    eventsFound: number;
    enabled: boolean;
  }> = [
    {
      id: 'src-devfolio',
      name: 'Devfolio Developer Network',
      type: 'Aggregator API',
      url: 'https://devfolio.co/hackathons',
      status: 'active',
      lastSync: new Date().toISOString(),
      eventsFound: 14,
      enabled: true,
    },
    {
      id: 'src-unstop',
      name: 'Unstop Competitions & Hackathons',
      type: 'Campus Aggregator Feed',
      url: 'https://unstop.com/hackathons',
      status: 'active',
      lastSync: new Date().toISOString(),
      eventsFound: 18,
      enabled: true,
    },
    {
      id: 'src-mlh',
      name: 'Major League Hacking (APAC / India)',
      type: 'Official Global League Feed',
      url: 'https://mlh.io/seasons/2026/events',
      status: 'active',
      lastSync: new Date().toISOString(),
      eventsFound: 6,
      enabled: true,
    },
    {
      id: 'src-meity',
      name: 'Government of India Innovation Feeds (MeitY)',
      type: 'Gov Direct Portal',
      url: 'https://innovateindia.mygov.in',
      status: 'active',
      lastSync: new Date().toISOString(),
      eventsFound: 4,
      enabled: true,
    },
  ];

  constructor() {
    this.initSeedData();
    this.startStatusUpdaterJob();
  }

  private initSeedData() {
    // 1. Seed Users
    const seedUsersData = [
      {
        id: 'usr-admin-01',
        name: 'HackSphere Admin',
        email: 'admin@hacksphere.io',
        password: 'AdminPassword123!',
        role: 'ADMIN' as Role,
        city: 'Bengaluru',
        college: 'IISc Bangalore',
        bio: 'HackSphere Executive Platform & Verification Lead.',
        github: 'https://github.com/hacksphere-admin',
        linkedin: 'https://linkedin.com/in/hacksphere',
        skills: ['Cloud Architecture', 'Security', 'TypeScript', 'PostgreSQL'],
      },
      {
        id: 'usr-org-01',
        name: 'MeitY Innovation Cell',
        email: 'organizer@meity.gov.in',
        password: 'OrganizerPassword123!',
        role: 'ORGANIZER' as Role,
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
        password: 'UserPassword123!',
        role: 'USER' as Role,
        city: 'Bengaluru',
        college: 'RV College of Engineering',
        bio: 'Full Stack & AI Engineer. 3x National Hackathon Winner. Building real-time tools.',
        github: 'https://github.com/aarav-sharma-dev',
        linkedin: 'https://linkedin.com/in/aarav-sharma',
        portfolio: 'https://aarav.dev',
        skills: ['Python', 'React', 'TypeScript', 'PyTorch', 'Next.js', 'FastAPI'],
      },
      {
        id: 'usr-dev-02',
        name: 'Diya Patel',
        email: 'diya.patel@tech.edu',
        password: 'UserPassword123!',
        role: 'USER' as Role,
        city: 'Mumbai',
        college: 'IIT Bombay',
        bio: 'Distributed Systems & Web3 Architect.',
        github: 'https://github.com/diya-patel',
        linkedin: 'https://linkedin.com/in/diya-patel',
        skills: ['Go', 'PostgreSQL', 'Docker', 'Kubernetes', 'Rust'],
      },
    ];

    for (const u of seedUsersData) {
      const { hash, salt } = hashPassword(u.password);
      this.users.push({
        id: u.id,
        name: u.name,
        email: u.email,
        passwordHash: hash,
        salt,
        role: u.role,
        city: u.city,
        college: u.college,
        bio: u.bio,
        github: u.github,
        linkedin: u.linkedin,
        skills: u.skills,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }

    // 2. Seed Hackathons
    for (const h of INITIAL_HACKATHONS) {
      this.hackathons.push({
        id: h.id,
        title: h.title,
        slug: h.slug || h.id,
        tagline: h.tagline,
        description: h.description,
        posterUrl: h.posterUrl || h.bannerUrl || h.logo,
        bannerUrl: h.bannerUrl || h.posterUrl || h.logo,
        logo: h.logo,
        organizerLogo: h.organizerLogo || h.logo,
        bannerGradient: h.bannerGradient,
        organizer: h.organizer,
        organizerName: h.organizerName || h.organizer,
        organizerType: h.organizerType,
        location: h.location,
        venue: h.venue || h.location,
        address: h.address || h.location,
        city: h.city,
        state: h.state,
        country: h.country || 'India',
        latitude: h.latitude,
        longitude: h.longitude,
        mode: h.mode,
        startDate: h.startDate,
        endDate: h.endDate,
        registrationStart: h.registrationStart,
        registrationDeadline: h.registrationDeadline,
        prizePool: h.prizePool,
        currency: h.currency || '₹',
        prizeBreakdown: h.prizeBreakdown || [],
        teamMin: h.teamMin,
        teamMax: h.teamMax,
        eligibility: h.eligibility,
        registrationFee: h.registrationFee ?? 0,
        technologies: h.technologies,
        categories: h.categories,
        tracks: h.tracks || [],
        officialWebsite: h.officialWebsite || h.officialUrl || h.registrationUrl,
        officialUrl: h.officialUrl || h.officialWebsite || h.registrationUrl,
        organizerWebsite: h.organizerWebsite || h.officialUrl,
        registrationUrl: h.registrationUrl,
        discordUrl: h.discordUrl,
        source: h.source,
        sourceUrl: h.sourceUrl,
        verified: h.verified,
        verificationDate: h.verificationDate,
        lastVerifiedAt: h.lastVerifiedAt || h.verificationDate,
        verificationNotes: h.verificationNotes,
        status: h.status || 'upcoming',
        isDemo: false,
        featured: h.featured,
        trending: h.trending,
        rules: h.rules,
        schedule: h.schedule,
        aiSummary: h.aiSummary,
        clickCount: Math.floor(Math.random() * 250) + 50,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }

    // 3. Seed Teams & Members
    for (const t of INITIAL_TEAMS) {
      const leader = this.users[2]; // Aarav
      this.teams.push({
        id: t.id,
        name: t.teamName,
        hackathonId: t.hackathonId,
        hackathonTitle: t.hackathonTitle,
        leaderId: leader.id,
        leaderName: t.leadName || t.leaderName || leader.name,
        leaderAvatar: t.leaderAvatar,
        leaderCollege: t.leaderCollege,
        description: t.description,
        maxMembers: t.maxMembers || 4,
        skillsRequired: t.skillsRequired || t.requiredSkills || ['React', 'Python'],
        lookingForRoles: t.lookingForRoles || t.lookingFor || ['Frontend Developer', 'AI/ML Specialist'],
        status: (t.status as 'open' | 'full') || 'open',
        contactEmail: t.contactEmail,
        createdAt: new Date().toISOString(),
      });

      // Add leader as first team member
      this.teamMembers.push({
        id: `tm-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`,
        teamId: t.id,
        userId: leader.id,
        name: leader.name,
        role: 'Team Lead',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
        college: leader.college,
        joinedAt: new Date().toISOString(),
      });
    }

    // 4. Seed Saved Hackathons
    if (this.hackathons.length > 0) {
      this.savedHackathons.push({
        id: 'saved-1',
        userId: 'usr-dev-01',
        hackathonId: this.hackathons[0].id,
        createdAt: new Date().toISOString(),
      });
      this.savedHackathons.push({
        id: 'saved-2',
        userId: 'usr-dev-01',
        hackathonId: this.hackathons[1].id,
        createdAt: new Date().toISOString(),
      });
    }

    // 5. Seed Notifications
    this.notifications.push({
      id: 'notif-1',
      userId: 'usr-dev-01',
      title: 'Registration Closing Soon',
      message: `${this.hackathons[0]?.title || 'Signal Quest 2026'} registration closes in under 48 hours.`,
      type: 'deadline',
      read: false,
      actionUrl: `/hackathon/${this.hackathons[0]?.id}`,
      createdAt: new Date(Date.now() - 3600000).toISOString(),
    });

    this.notifications.push({
      id: 'notif-2',
      userId: 'usr-dev-01',
      title: 'Welcome to HackSphere Pro',
      message: 'Your profile has been connected to real-time hackathon discovery & team matching.',
      type: 'info',
      read: true,
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    });

    // 6. Seed Sample Team Chat Messages
    const sampleTeams = this.teams.slice(0, 4);
    if (sampleTeams.length > 0) {
      const t1 = sampleTeams[0];
      this.chatMessages.push(
        {
          id: 'msg-1',
          teamId: t1.id,
          senderId: 'usr-dev-01',
          senderName: 'Aarav Sharma',
          senderRole: 'Team Lead',
          senderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
          content: `Hey team! Excited to work on our project for ${t1.hackathonTitle}. I set up the initial monorepo architecture with Vite + Express.`,
          type: 'text',
          createdAt: new Date(Date.now() - 7200000).toISOString(),
        },
        {
          id: 'msg-2',
          teamId: t1.id,
          senderId: 'usr-dev-01',
          senderName: 'Aarav Sharma',
          senderRole: 'Team Lead',
          senderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
          content: `Here is our core project roadmap:\n1. Gemini multimodal embedding pipeline\n2. Real-time telemetry dashboard\n3. Slide pitch presentation deck`,
          type: 'idea',
          createdAt: new Date(Date.now() - 3600000).toISOString(),
        },
        {
          id: 'msg-3',
          teamId: t1.id,
          senderId: 'usr-demo-02',
          senderName: 'Priya Patel',
          senderRole: 'Frontend Developer',
          senderAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
          content: `Awesome! I've started building the high-contrast UI components with Tailwind CSS and Motion transitions. Let's sync up tonight! 🚀`,
          type: 'text',
          createdAt: new Date(Date.now() - 1800000).toISOString(),
        }
      );

      if (sampleTeams.length > 1) {
        const t2 = sampleTeams[1];
        this.chatMessages.push(
          {
            id: 'msg-4',
            teamId: t2.id,
            senderId: 'usr-dev-01',
            senderName: 'Aarav Sharma',
            senderRole: 'Team Lead',
            senderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
            content: `Welcome to the squad! Let's lock in our problem statement and dataset before the sprint kick-off.`,
            type: 'text',
            createdAt: new Date(Date.now() - 5400000).toISOString(),
          }
        );
      }
    }

    // 7. Recalculate event statuses initially
    this.updateAllEventStatuses();
  }

  // ==========================================
  // CHAT METHODS
  // ==========================================
  public getTeamMessages(
    teamId: string,
    options?: { limit?: number; before?: string; search?: string; type?: string }
  ): ChatMessageRecord[] {
    let list = this.chatMessages.filter((m) => m.teamId === teamId);

    if (options?.type) {
      list = list.filter((m) => m.type === options.type);
    }

    if (options?.search) {
      const q = options.search.toLowerCase();
      list = list.filter(
        (m) =>
          m.content.toLowerCase().includes(q) ||
          m.senderName.toLowerCase().includes(q)
      );
    }

    if (options?.before) {
      const beforeTime = new Date(options.before).getTime();
      list = list.filter((m) => new Date(m.createdAt).getTime() < beforeTime);
    }

    // Sort chronologically ascending
    list.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

    if (options?.limit && options.limit > 0) {
      list = list.slice(-options.limit);
    }

    return list;
  }

  public getChatMessage(id: string): ChatMessageRecord | undefined {
    return this.chatMessages.find((m) => m.id === id);
  }

  public addChatMessage(msg: Omit<ChatMessageRecord, 'id' | 'createdAt'>): ChatMessageRecord {
    const record: ChatMessageRecord = {
      ...msg,
      id: `msg-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString(),
    };
    this.chatMessages.push(record);
    return record;
  }

  public deleteChatMessage(id: string, teamId: string, requesterUserId?: string): boolean {
    const index = this.chatMessages.findIndex((m) => m.id === id && m.teamId === teamId);
    if (index === -1) return false;

    const team = this.teams.find((t) => t.id === teamId);
    const msg = this.chatMessages[index];

    // Allowed if sender, team leader, or admin
    if (
      requesterUserId &&
      msg.senderId !== requesterUserId &&
      team?.leaderId !== requesterUserId &&
      requesterUserId !== 'usr-admin-01'
    ) {
      return false;
    }

    this.chatMessages.splice(index, 1);
    return true;
  }

  public updateChatMessage(id: string, teamId: string, content: string, requesterUserId?: string): ChatMessageRecord | null {
    const msg = this.chatMessages.find((m) => m.id === id && m.teamId === teamId);
    if (!msg) return null;

    if (requesterUserId && msg.senderId !== requesterUserId && requesterUserId !== 'usr-admin-01') {
      return null;
    }

    msg.content = content;
    return msg;
  }

  // ==========================================
  // AUTOMATIC EVENT STATUS BACKGROUND JOB
  // ==========================================
  public updateAllEventStatuses() {
    const now = new Date().getTime();
    let updatedCount = 0;

    for (const h of this.hackathons) {
      const deadline = new Date(h.registrationDeadline).getTime();
      const start = new Date(h.startDate).getTime();
      const end = new Date(h.endDate).getTime();

      let newStatus: EventStatus = 'upcoming';

      if (now > end) {
        newStatus = 'expired';
      } else if (now >= start && now <= end) {
        newStatus = 'ongoing';
      } else if (now > deadline && now < start) {
        newStatus = 'registration_closed';
      } else {
        newStatus = 'upcoming';
      }

      if (h.status !== newStatus) {
        h.status = newStatus;
        h.updatedAt = new Date().toISOString();
        updatedCount++;
      }
    }

    return updatedCount;
  }

  private startStatusUpdaterJob() {
    // Run status recalculations every 5 minutes
    setInterval(() => {
      try {
        const count = this.updateAllEventStatuses();
        if (count > 0) {
          console.log(`[Automated Status Worker] Recalculated ${count} hackathon status records.`);
        }
      } catch (err) {
        console.error('[Automated Status Worker Error]', err);
      }
    }, 5 * 60 * 1000);
  }

  // ==========================================
  // ANALYTICS CALCULATIONS
  // ==========================================
  public getAnalytics() {
    const totalUsers = this.users.length;
    const totalHackathons = this.hackathons.length;
    const openHackathons = this.hackathons.filter((h) => h.status === 'upcoming').length;
    const verifiedHackathons = this.hackathons.filter((h) => h.verified === 'Verified').length;
    const savedHackathonsCount = this.savedHackathons.length;
    const activeTeamsCount = this.teams.filter((t) => t.status === 'open').length;
    const totalReports = this.reports.length;
    const pendingReports = this.reports.filter((r) => r.status === 'PENDING').length;
    const aiInvocationsCount = this.analyticsLogs.filter((l) => l.type === 'ai_match' || l.type === 'search').length + 42;
    const totalClicks = this.hackathons.reduce((acc, h) => acc + (h.clickCount || 0), 0);

    const totalPrizePool = this.hackathons.reduce((acc, h) => acc + h.prizePool, 0);

    // City Breakdown
    const cityMap: Record<string, number> = {};
    for (const h of this.hackathons) {
      cityMap[h.city] = (cityMap[h.city] || 0) + 1;
    }

    // Technology Breakdown
    const techMap: Record<string, number> = {};
    for (const h of this.hackathons) {
      for (const t of h.technologies) {
        techMap[t] = (techMap[t] || 0) + 1;
      }
    }

    return {
      totalUsers,
      totalHackathons,
      openHackathons,
      verifiedHackathons,
      savedHackathonsCount,
      activeTeamsCount,
      totalReports,
      pendingReports,
      aiInvocationsCount,
      totalClicks,
      totalPrizePool,
      cityBreakdown: cityMap,
      technologyBreakdown: techMap,
    };
  }
}

export const db = new DatabaseStore();
