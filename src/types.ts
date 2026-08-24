export type OrganizerType = 'Government' | 'Company' | 'College' | 'University' | 'Startup' | 'Community';
export type EventMode = 'Online' | 'Offline' | 'Hybrid';
export type VerificationStatus = 'Verified' | 'Pending' | 'Unverified';
export type EligibilityType = 'Students' | 'College students' | 'Developers' | 'Beginners' | 'Professionals' | 'Open to all';
export type EventStatus = 'upcoming' | 'ongoing' | 'registration_closed' | 'expired';

export interface PrizeItem {
  position: string;
  amount: string;
  perks?: string;
}

export interface ScheduleItem {
  time: string;
  title: string;
  description: string;
  type: string;
}

export interface AISummary {
  whatYouBuild: string;
  whoCanParticipate: string;
  skillsNeeded: string[];
  keyRules: string[];
  highlightPrize: string;
  quickTips: string;
}

export interface Hackathon {
  id: string;
  title: string;
  slug?: string;
  tagline?: string;
  description: string;
  organizer: string;
  organizerType: OrganizerType;
  logo: string;
  bannerGradient?: string;
  location: string;
  city: string;
  state?: string;
  country?: string;
  latitude: number;
  longitude: number;
  mode: EventMode;
  startDate: string;
  endDate: string;
  registrationStart?: string;
  registrationDeadline: string;
  prizePool: number;
  currency?: string;
  prizeBreakdown: PrizeItem[];
  teamMin: number;
  teamMax: number;
  eligibility: EligibilityType | string;
  technologies: string[];
  categories: string[];
  registrationUrl: string;
  officialUrl?: string;
  discordUrl?: string;
  source: string;
  sourceUrl?: string;
  verified: VerificationStatus;
  verificationDate: string;
  verificationNotes?: string;
  status?: EventStatus;
  featured?: boolean;
  trending?: boolean;
  rules: string[];
  schedule: ScheduleItem[];
  aiSummary?: AISummary;
  distanceKm?: number;
}

export interface TeamMember {
  id?: string;
  userId?: string;
  name: string;
  role: string;
  avatar?: string;
  college?: string;
  joinedAt?: string;
}

export interface TeamListing {
  id: string;
  hackathonId: string;
  hackathonTitle: string;
  teamName: string;
  leadName?: string;
  leaderName?: string;
  leaderId?: string;
  leadEmail?: string;
  leaderAvatar?: string;
  leaderCollege?: string;
  description?: string;
  teamDescription?: string;
  currentMembers: (string | TeamMember)[];
  maxMembers?: number;
  lookingForRoles?: string[];
  lookingFor?: string[];
  skillsRequired?: string[];
  requiredSkills?: string[];
  status?: 'open' | 'full';
  contactEmail?: string;
  createdAt?: string;
}

export interface UserProfile {
  id?: string;
  name: string;
  email: string;
  college?: string;
  city: string;
  role?: string;
  experienceLevel?: string;
  skills: string[];
  eligibility?: string;
  preferredLocations?: string[];
  preferredModes?: EventMode[];
  savedHackathons?: string[];
  registeredHackathons?: string[];
  savedHackathonIds?: string[];
  appliedHackathonIds?: string[];
  notificationsEnabled?: boolean;
  emailAlerts?: boolean;
  notificationPrefs?: {
    emailAlerts: boolean;
    browserAlerts: boolean;
    savedEventReminders: boolean;
    sixHourUrgent: boolean;
    aiWeeklyDigest: boolean;
  };
}

export interface SearchFilters {
  query?: string;
  city: string;
  state?: string;
  radiusKm: number | null;
  modes: EventMode[];
  organizerTypes: OrganizerType[];
  technologies: string[];
  eligibility: EligibilityType[];
  minPrize: number;
  dateRange: 'all' | 'today' | 'this_week' | 'this_month' | 'next_month';
  verifiedOnly: boolean;
  sortBy: 'recommended' | 'deadline_asc' | 'prize_desc' | 'date_asc' | 'trending';
}

export interface MatchResult {
  hackathon: Hackathon;
  matchScore: number;
  reasons: string[];
  suggestedProjectIdea: string;
}

export interface IngestionSource {
  id: string;
  name: string;
  type: string;
  url: string;
  lastSynced: string;
  status: 'active' | 'syncing' | 'idle' | 'error';
  eventsCount?: number;
  itemsSynced?: number;
  frequency?: string;
}

export interface NotificationItem {
  id: string;
  type: 'urgent' | 'deadline' | 'match' | 'team';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  hackathonId?: string;
}

export interface ChatMessage {
  id: string;
  teamId: string;
  senderId: string;
  senderName: string;
  senderRole?: string;
  senderAvatar?: string;
  content: string;
  timestamp: string;
  type?: 'text' | 'system' | 'code' | 'idea' | 'link';
  codeLanguage?: string;
}

export interface TeamOnlineUser {
  id: string;
  name: string;
  role?: string;
  avatar?: string;
}
