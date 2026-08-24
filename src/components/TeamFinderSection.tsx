import React, { useState } from 'react';
import { 
  Users, 
  Plus, 
  Search, 
  Filter, 
  Send, 
  Sparkles, 
  CheckCircle2, 
  MapPin, 
  Calendar, 
  Mail, 
  X,
  Code,
  UserCheck,
  MessageSquare,
  Flame,
  Radio,
  ExternalLink,
  Crown
} from 'lucide-react';
import { TeamListing, Hackathon, UserProfile } from '../types';
import { triggerConfetti } from '../utils/formatters';
import { TeamChatRoom } from './TeamChatRoom';

interface TeamFinderSectionProps {
  teams: TeamListing[];
  hackathons: Hackathon[];
  onCreateTeam: (newTeam: Partial<TeamListing>) => void;
  onJoinTeam: (teamId: string, applicant: { name: string; role: string; email: string }) => Promise<any> | void;
  preselectedHackathon?: Hackathon | null;
  currentUser?: any;
  userProfile?: UserProfile;
}

const ROLES_LIST = [
  'All Roles',
  'Frontend Developer',
  'Backend Developer',
  'AI/ML Engineer',
  'UI/UX Designer',
  'Blockchain Developer',
  'Mobile App Developer',
  'Pitch Lead / Product',
];

export const TeamFinderSection: React.FC<TeamFinderSectionProps> = ({
  teams,
  hackathons,
  onCreateTeam,
  onJoinTeam,
  preselectedHackathon,
  currentUser,
  userProfile,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'my-squads'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState('All Roles');
  const [createModalOpen, setCreateModalOpen] = useState(Boolean(preselectedHackathon));
  const [joinModalTeam, setJoinModalTeam] = useState<TeamListing | null>(null);
  const [activeChatTeam, setActiveChatTeam] = useState<TeamListing | null>(null);

  // Form states for creating a new team
  const [teamName, setTeamName] = useState('');
  const [selectedHackathonId, setSelectedHackathonId] = useState(preselectedHackathon?.id || (hackathons[0]?.id || ''));
  const [lookingForRoles, setLookingForRoles] = useState<string[]>(['Frontend Developer', 'AI/ML Engineer']);
  const [skillsRequired, setSkillsRequired] = useState('');
  const [teamDescription, setTeamDescription] = useState('');
  const [contactEmail, setContactEmail] = useState(currentUser?.email || userProfile?.email || 'aarav.dev@gmail.com');
  const [maxMembers, setMaxMembers] = useState(4);

  // Form states for joining a team
  const [applicantName, setApplicantName] = useState(currentUser?.name || userProfile?.name || 'Aarav Sharma');
  const [applicantRole, setApplicantRole] = useState('AI/ML Engineer');
  const [applicantEmail, setApplicantEmail] = useState(currentUser?.email || userProfile?.email || 'aarav.dev@gmail.com');
  const [joinSuccessMessage, setJoinSuccessMessage] = useState('');
  const [joinedTeamIds, setJoinedTeamIds] = useState<string[]>([]);
  const [isJoining, setIsJoining] = useState(false);

  const currentUserId = currentUser?.id || userProfile?.id || 'usr-dev-01';
  const currentUserName = currentUser?.name || userProfile?.name || 'Aarav Sharma';

  // Check if current user is member or leader of a team
  const isUserInTeam = (team: TeamListing) => {
    if (joinedTeamIds.includes(team.id)) return true;
    if (team.leaderId === currentUserId || team.leadName === currentUserName || team.leaderName === currentUserName) return true;
    if (team.currentMembers && Array.isArray(team.currentMembers)) {
      return team.currentMembers.some((m) => {
        if (typeof m === 'string') return m.toLowerCase() === currentUserName.toLowerCase();
        return m.userId === currentUserId || m.name?.toLowerCase() === currentUserName.toLowerCase();
      });
    }
    return false;
  };

  const filteredTeams = teams.filter((team) => {
    const skills = team.skillsRequired || team.requiredSkills || [];
    const roles = team.lookingForRoles || team.lookingFor || [];
    const matchesSearch =
      team.teamName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      team.hackathonTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      skills.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesRole =
      selectedRole === 'All Roles' ||
      roles.some((r) => r.toLowerCase().includes(selectedRole.toLowerCase()));

    const matchesTab = activeTab === 'all' ? true : isUserInTeam(team);

    return matchesSearch && matchesRole && matchesTab;
  });

  const myTeams = teams.filter((t) => isUserInTeam(t));

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamName.trim()) return;

    const chosenHack = hackathons.find((h) => h.id === selectedHackathonId) || hackathons[0];

    const newTeam: Partial<TeamListing> = {
      teamName: teamName.trim(),
      hackathonId: chosenHack ? chosenHack.id : 'hack-1',
      hackathonTitle: chosenHack ? chosenHack.title : 'Global AI Hackathon',
      leadName: currentUserName,
      contactEmail: contactEmail.trim(),
      lookingForRoles: lookingForRoles.length > 0 ? lookingForRoles : ['Developer'],
      skillsRequired: skillsRequired.split(',').map((s) => s.trim()).filter(Boolean),
      maxMembers,
      teamDescription: teamDescription.trim() || 'Excited to build something impactful together!',
      status: 'open',
    };

    onCreateTeam(newTeam);
    setCreateModalOpen(false);
    setTeamName('');
    setTeamDescription('');
    setSkillsRequired('');
  };

  const handleJoinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinModalTeam || !applicantName.trim()) return;

    setIsJoining(true);
    try {
      await onJoinTeam(joinModalTeam.id, {
        name: applicantName.trim(),
        role: applicantRole,
        email: applicantEmail.trim(),
      });

      setJoinedTeamIds((prev) => [...prev, joinModalTeam.id]);
      setJoinSuccessMessage(`🎉 Welcome to ${joinModalTeam.teamName}! You are now an active team member.`);
      triggerConfetti();
    } catch (err: any) {
      setJoinSuccessMessage(`Joined ${joinModalTeam.teamName}!`);
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-300">
      
      {/* HEADER & QUICK ACTIONS */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-white/10 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
              <Radio className="w-3.5 h-3.5 animate-pulse text-emerald-400" />
              <span>Real-Time Matchmaking & Live Team Chat</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Squad Finder & Teammate Network
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Find co-hackers, join open project squads, and brainstorm in real-time. Once joined, use the squad live chat to coordinate tech stacks, code snippets, and sync meetings.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0 flex-wrap">
            {myTeams.length > 0 && (
              <button
                id="view-my-squad-chats-btn"
                onClick={() => setActiveTab('my-squads')}
                className="px-4 py-2.5 rounded-2xl bg-indigo-600/30 hover:bg-indigo-600/50 border border-indigo-500/40 text-indigo-200 text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shadow-md"
              >
                <MessageSquare className="w-4 h-4 text-indigo-400" />
                <span>My Squad Chats ({myTeams.length})</span>
              </button>
            )}

            <button
              id="create-team-btn"
              onClick={() => setCreateModalOpen(true)}
              className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-extrabold text-xs uppercase tracking-wider transition-all shadow-lg shadow-emerald-500/25 flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Post Team Opening</span>
            </button>
          </div>
        </div>
      </div>

      {/* FILTER & TABS TOOLBAR */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-slate-900/60 p-4 rounded-2xl border border-white/5 backdrop-blur-md">
        {/* Tab switchers */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <button
            id="tab-all-squads"
            onClick={() => setActiveTab('all')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'all'
                ? 'bg-white/15 text-white shadow-inner'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>All Open Squads ({teams.length})</span>
          </button>

          <button
            id="tab-my-squads"
            onClick={() => setActiveTab('my-squads')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'my-squads'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
            <span>My Active Teams ({myTeams.length})</span>
          </button>
        </div>

        {/* Search & Role Filters */}
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search team, hackathon, tech..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-950 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition-all"
            />
          </div>

          <div className="relative w-full sm:w-48">
            <Filter className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="w-full pl-9 pr-8 py-2 rounded-xl bg-slate-950 border border-white/10 text-xs text-slate-200 focus:outline-none focus:border-cyan-400 transition-all appearance-none cursor-pointer"
            >
              {ROLES_LIST.map((role) => (
                <option key={role} value={role} className="bg-slate-900 text-white">
                  {role}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* TEAM CARDS GRID */}
      {filteredTeams.length === 0 ? (
        <div className="py-20 text-center rounded-3xl bg-slate-900/40 border border-white/5 space-y-3">
          <Users className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-white">
            {activeTab === 'my-squads' ? 'No Joined Squads Yet' : 'No Matching Squads Found'}
          </h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            {activeTab === 'my-squads'
              ? 'Join open teams from the "All Open Squads" tab or post your own opening to unlock live teammate chats!'
              : 'Try adjusting your search criteria or create a new team listing for your hackathon.'}
          </p>
          {activeTab === 'my-squads' ? (
            <button
              onClick={() => setActiveTab('all')}
              className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-all cursor-pointer"
            >
              Browse Open Squads
            </button>
          ) : (
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedRole('All Roles');
              }}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all cursor-pointer"
            >
              Clear Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTeams.map((team) => {
            const isMember = isUserInTeam(team);
            const skills = team.skillsRequired || team.requiredSkills || [];
            const roles = team.lookingForRoles || team.lookingFor || [];
            const members = team.currentMembers || [];
            const isFull = (members.length || 1) >= (team.maxMembers || 4);

            return (
              <div
                key={team.id}
                id={`team-card-${team.id}`}
                className={`p-6 rounded-3xl bg-slate-900/80 border transition-all duration-300 flex flex-col justify-between space-y-5 group hover:-translate-y-1 hover:shadow-xl ${
                  isMember
                    ? 'border-emerald-500/40 hover:border-emerald-400/80 shadow-emerald-500/5'
                    : 'border-white/10 hover:border-cyan-500/40 shadow-black/50'
                }`}
              >
                <div className="space-y-4">
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-base font-extrabold text-white group-hover:text-cyan-300 transition-colors truncate">
                          {team.teamName}
                        </h3>
                        {isMember && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold flex items-center gap-1">
                            <CheckCircle2 className="w-2.5 h-2.5" />
                            <span>Joined</span>
                          </span>
                        )}
                      </div>

                      <span className="inline-block text-[11px] font-semibold text-indigo-400 truncate">
                        🎯 {team.hackathonTitle}
                      </span>
                    </div>

                    <div className="shrink-0 px-2.5 py-1 rounded-xl bg-slate-950 border border-white/10 text-[11px] font-bold text-slate-300">
                      👥 {members.length || 1}/{team.maxMembers || 4}
                    </div>
                  </div>

                  {/* Team Description */}
                  <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                    {team.teamDescription || 'Passionate builders looking for teammates to collaborate, build, and pitch an winning project.'}
                  </p>

                  {/* Looking for Roles */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Looking for:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {roles.map((role, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-[11px] font-medium"
                        >
                          {role}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Required Tech Stack */}
                  {skills.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        Tech Stack:
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {skills.map((skill, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-slate-300 text-[10px]"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer Controls & Live Chat Trigger */}
                <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-6 h-6 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center text-[10px] font-bold text-white shrink-0">
                      👑
                    </div>
                    <span className="text-xs text-slate-400 truncate">
                      {team.leadName || team.leaderName || 'Squad Lead'}
                    </span>
                  </div>

                  {isMember ? (
                    <button
                      id={`open-team-chat-btn-${team.id}`}
                      onClick={() => setActiveChatTeam(team)}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-500/20 cursor-pointer transition-all"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Live Chat</span>
                    </button>
                  ) : (
                    <button
                      id={`join-team-btn-${team.id}`}
                      disabled={isFull}
                      onClick={() => {
                        setJoinModalTeam(team);
                        setJoinSuccessMessage('');
                      }}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        isFull
                          ? 'bg-slate-800 text-slate-500 border border-white/5 cursor-not-allowed'
                          : 'bg-emerald-600/30 hover:bg-emerald-600 text-emerald-200 hover:text-white border border-emerald-500/40 shadow-sm'
                      }`}
                    >
                      {isFull ? 'Squad Full' : 'Join Team'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ACTIVE REAL-TIME CHAT ROOM MODAL */}
      {activeChatTeam && (
        <TeamChatRoom
          team={activeChatTeam}
          currentUser={currentUser}
          userProfile={userProfile}
          onClose={() => setActiveChatTeam(null)}
        />
      )}

      {/* CREATE TEAM OPENING MODAL */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-lg rounded-3xl bg-slate-900 border border-white/15 shadow-2xl p-6 sm:p-7 space-y-4">
            <button
              onClick={() => setCreateModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Post Team Opening</h3>
                <p className="text-xs text-slate-400">Recruit builders and automatically unlock real-time team chat</p>
              </div>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-3.5 text-xs text-slate-200">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Select Hackathon</label>
                <select
                  value={selectedHackathonId}
                  onChange={(e) => setSelectedHackathonId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-white focus:outline-none focus:border-cyan-400"
                >
                  {hackathons.map((h) => (
                    <option key={h.id} value={h.id} className="bg-slate-900 text-white">
                      {h.title} ({h.city})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Team Name</label>
                <input
                  type="text"
                  required
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="e.g. NeuralVoyagers, ByteBenders"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Looking For Roles (Comma separated)</label>
                <input
                  type="text"
                  value={lookingForRoles.join(', ')}
                  onChange={(e) =>
                    setLookingForRoles(e.target.value.split(',').map((s) => s.trim()).filter(Boolean))
                  }
                  placeholder="Frontend Developer, AI/ML Researcher, UI Designer"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Required Tech Stack</label>
                <input
                  type="text"
                  value={skillsRequired}
                  onChange={(e) => setSkillsRequired(e.target.value)}
                  placeholder="React, PyTorch, Gemini API, Tailwind"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Short Project Vision</label>
                <textarea
                  rows={2}
                  value={teamDescription}
                  onChange={(e) => setTeamDescription(e.target.value)}
                  placeholder="We are building an autonomous telemetry analyzer for urban logistics..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-white focus:outline-none focus:border-cyan-400 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Max Team Size</label>
                  <input
                    type="number"
                    min={2}
                    max={6}
                    value={maxMembers}
                    onChange={(e) => setMaxMembers(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Contact Email</label>
                  <input
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-white focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                id="submit-create-team-btn"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all shadow-md shadow-emerald-500/25 cursor-pointer mt-2"
              >
                Publish Team Opening
              </button>
            </form>
          </div>
        </div>
      )}

      {/* JOIN TEAM MODAL */}
      {joinModalTeam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
          <div className="relative w-full max-w-md rounded-3xl bg-slate-900 border border-white/15 shadow-2xl p-6 space-y-4">
            <button
              onClick={() => {
                setJoinModalTeam(null);
                setJoinSuccessMessage('');
              }}
              className="absolute top-5 right-5 p-2 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-base font-bold text-white">
              Join <span className="text-emerald-300">{joinModalTeam.teamName}</span>
            </h3>
            <p className="text-xs text-slate-400">
              For {joinModalTeam.hackathonTitle} (Led by {joinModalTeam.leadName || joinModalTeam.leaderName || 'Team Lead'})
            </p>

            {joinSuccessMessage ? (
              <div className="space-y-4 pt-2">
                <div className="p-4 rounded-2xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span className="font-semibold">{joinSuccessMessage}</span>
                </div>
                <button
                  id="join-modal-open-chat-btn"
                  onClick={() => {
                    const joined = joinModalTeam;
                    setJoinModalTeam(null);
                    setJoinSuccessMessage('');
                    setActiveChatTeam(joined);
                  }}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Open Real-Time Squad Chat Now</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleJoinSubmit} className="space-y-3.5 text-xs text-slate-200">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Your Name</label>
                  <input
                    type="text"
                    required
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Your Role / Specialization</label>
                  <select
                    value={applicantRole}
                    onChange={(e) => setApplicantRole(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-white focus:outline-none"
                  >
                    {(joinModalTeam.lookingForRoles || joinModalTeam.lookingFor || ['Frontend Developer', 'AI/ML Engineer']).map((r, i) => (
                      <option key={i} value={r}>
                        {r}
                      </option>
                    ))}
                    <option value="Full-Stack Developer">Full-Stack Developer</option>
                    <option value="AI/ML Engineer">AI/ML Engineer</option>
                    <option value="Product / Pitch Lead">Product / Pitch Lead</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Your Email</label>
                  <input
                    type="email"
                    required
                    value={applicantEmail}
                    onChange={(e) => setApplicantEmail(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-white focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  id="submit-join-team-btn"
                  disabled={isJoining}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all shadow-md shadow-emerald-500/20 cursor-pointer flex items-center justify-center gap-2"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>{isJoining ? 'Joining Squad...' : 'Join Squad & Start Chatting'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
