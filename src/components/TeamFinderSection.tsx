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
  UserCheck
} from 'lucide-react';
import { TeamListing, Hackathon } from '../types';
import { triggerConfetti } from '../utils/formatters';

interface TeamFinderSectionProps {
  teams: TeamListing[];
  hackathons: Hackathon[];
  onCreateTeam: (newTeam: Partial<TeamListing>) => void;
  onJoinTeam: (teamId: string, applicant: { name: string; role: string; email: string }) => void;
  preselectedHackathon?: Hackathon | null;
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
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState('All Roles');
  const [createModalOpen, setCreateModalOpen] = useState(Boolean(preselectedHackathon));
  const [joinModalTeam, setJoinModalTeam] = useState<TeamListing | null>(null);

  // Form states for creating a new team
  const [teamName, setTeamName] = useState('');
  const [selectedHackathonId, setSelectedHackathonId] = useState(preselectedHackathon?.id || (hackathons[0]?.id || ''));
  const [lookingForRoles, setLookingForRoles] = useState<string[]>(['Frontend Developer', 'AI/ML Engineer']);
  const [skillsRequired, setSkillsRequired] = useState('');
  const [teamDescription, setTeamDescription] = useState('');
  const [contactEmail, setContactEmail] = useState('kishu.dev@example.com');
  const [maxMembers, setMaxMembers] = useState(4);

  // Form states for joining a team
  const [applicantName, setApplicantName] = useState('Kishu');
  const [applicantRole, setApplicantRole] = useState('AI/ML Engineer');
  const [applicantEmail, setApplicantEmail] = useState('kishu.dev@example.com');
  const [joinSuccessMessage, setJoinSuccessMessage] = useState('');

  const filteredTeams = teams.filter((team) => {
    const skills = team.skillsRequired || team.requiredSkills || [];
    const roles = team.lookingForRoles || team.lookingFor || [];
    const matchesSearch =
      team.teamName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      team.hackathonTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      skills.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesRole =
      selectedRole === 'All Roles' || roles.includes(selectedRole);

    return matchesSearch && matchesRole;
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const hack = hackathons.find((h) => h.id === selectedHackathonId);
    if (!hack || !teamName.trim()) return;

    onCreateTeam({
      hackathonId: hack.id,
      hackathonTitle: hack.title,
      teamName: teamName.trim(),
      leadName: 'Kishu',
      leadEmail: contactEmail.trim(),
      description: teamDescription.trim() || 'Excited to build an innovative project together!',
      currentMembers: ['Kishu (Lead)'],
      maxMembers: Number(maxMembers) || 4,
      lookingForRoles,
      skillsRequired: skillsRequired.split(',').map((s) => s.trim()).filter(Boolean),
      contactEmail: contactEmail.trim(),
    });

    triggerConfetti();
    setCreateModalOpen(false);
    // Reset form
    setTeamName('');
    setTeamDescription('');
  };

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinModalTeam || !applicantName.trim()) return;

    onJoinTeam(joinModalTeam.id, {
      name: applicantName.trim(),
      role: applicantRole.trim(),
      email: applicantEmail.trim(),
    });

    triggerConfetti();
    setJoinSuccessMessage(`Application sent to ${joinModalTeam.leadName}! They will contact you shortly.`);
    setTimeout(() => {
      setJoinSuccessMessage('');
      setJoinModalTeam(null);
    }, 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header & Create Team Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-slate-900/90 border border-white/10 backdrop-blur-xl">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-300 text-xs font-semibold border border-emerald-500/20 mb-2">
            <Users className="w-3.5 h-3.5" />
            <span>Collab & Match Network</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">Find Teammates & Form Winning Squads</h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
            Don't have a team? Join ambitious builders looking for frontend devs, AI researchers, designers, and pitch leaders.
          </p>
        </div>

        <button
          id="open-create-team-modal-btn"
          onClick={() => setCreateModalOpen(true)}
          className="px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4 text-slate-950" />
          <span>Post Team Opening</span>
        </button>
      </div>

      {/* Search & Role Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="flex-1 relative w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search teams by hackathon, skills (e.g. PyTorch, Next.js, Figma)..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400"
          />
        </div>

        {/* Role Filter */}
        <select
          id="team-role-filter-select"
          value={selectedRole}
          onChange={(e) => setSelectedRole(e.target.value)}
          className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-xs text-slate-200 focus:outline-none focus:border-cyan-400 cursor-pointer"
        >
          {ROLES_LIST.map((r) => (
            <option key={r} value={r} className="bg-slate-900 text-slate-200">
              {r}
            </option>
          ))}
        </select>
      </div>

      {/* Teams Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredTeams.map((team) => (
          <div
            key={team.id}
            id={`team-card-${team.id}`}
            className="p-5 rounded-2xl bg-slate-900/80 border border-white/10 hover:border-emerald-500/40 p-5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 shadow-lg"
          >
            <div>
              {/* Target Hackathon Badge */}
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/25 truncate">
                  🎯 {team.hackathonTitle}
                </span>
                <span className="text-[11px] text-slate-400 shrink-0 font-medium">
                  👥 {team.currentMembers.length}/{team.maxMembers || 4} Members
                </span>
              </div>

              {/* Team Name & Lead */}
              <h3 className="text-base font-bold text-white mb-1">{team.teamName}</h3>
              <p className="text-xs text-slate-400 mb-3">
                Led by <span className="text-slate-200 font-semibold">{team.leadName || team.leaderName || 'Team Lead'}</span>
              </p>

              {/* Description */}
              <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed mb-4">
                {team.description}
              </p>

              {/* Looking for roles */}
              <div className="mb-3.5">
                <p className="text-[11px] font-semibold text-emerald-300 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <UserCheck className="w-3.5 h-3.5" />
                  Looking For:
                </p>
                <div className="flex flex-wrap gap-1">
                  {(team.lookingForRoles || team.lookingFor || ['Developer', 'Designer']).map((r, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-200 border border-emerald-500/30 text-[10px] font-medium"
                    >
                      {r}
                    </span>
                  ))}
                </div>
              </div>

              {/* Required Skills */}
              <div className="mb-4">
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Desired Tech Stack:
                </p>
                <div className="flex flex-wrap gap-1">
                  {(team.skillsRequired || team.requiredSkills || ['React', 'Python']).map((s, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded-md bg-white/5 text-slate-300 border border-white/5 text-[10px]"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Join Team Button */}
            <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
              <span className="text-[11px] text-slate-400 flex items-center gap-1">
                <Mail className="w-3 h-3 text-cyan-400" />
                {team.contactEmail || 'team@devpulse.io'}
              </span>
              <button
                id={`join-team-btn-${team.id}`}
                onClick={() => setJoinModalTeam(team)}
                className="px-4 py-1.5 rounded-xl bg-emerald-600/30 hover:bg-emerald-600 text-emerald-200 hover:text-white border border-emerald-500/40 text-xs font-semibold transition-all cursor-pointer"
              >
                Join Team
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* CREATE TEAM MODAL */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-lg rounded-3xl bg-slate-900 border border-white/15 shadow-2xl p-6 sm:p-7 space-y-4">
            <button
              onClick={() => setCreateModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2.5">
              <Users className="w-5 h-5 text-emerald-400" />
              <h3 className="text-lg font-bold text-white">Create Team Opening</h3>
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
                  placeholder="React, PyTorch, LangChain, Tailwind"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Short Project Vision</label>
                <textarea
                  rows={2}
                  value={teamDescription}
                  onChange={(e) => setTeamDescription(e.target.value)}
                  placeholder="We are building an autonomous drone telemetry analyzer..."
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-3xl bg-slate-900 border border-white/15 shadow-2xl p-6 space-y-4">
            <button
              onClick={() => setJoinModalTeam(null)}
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
              <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{joinSuccessMessage}</span>
              </div>
            ) : (
              <form onSubmit={handleJoinSubmit} className="space-y-3 text-xs text-slate-200">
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
                    <option value="General Builder">Full-Stack Builder</option>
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
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all shadow-md cursor-pointer"
                >
                  Send Join Request
                </button>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
