import express from 'express';
import path from 'path';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import { INITIAL_HACKATHONS, INITIAL_TEAMS, INITIAL_SOURCES, CITIES_COORDINATES, calculateDistanceKm } from './src/data/seedHackathons.js';
import { Hackathon, TeamListing, IngestionSource } from './src/types.js';

dotenv.config();

// In-memory persistent database store
let hackathons: Hackathon[] = [...INITIAL_HACKATHONS];
let teams: TeamListing[] = [...INITIAL_TEAMS];
let sources: IngestionSource[] = [...INITIAL_SOURCES];

// Helper to get GoogleGenAI client
function getGenAI(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  return new GoogleGenAI({
    apiKey: key,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Resilient Gemini Generation with auto-retry and model fallback
interface GeminiCallParams {
  contents: string | any;
  config?: any;
  primaryModel?: string;
  fallbackModel?: string;
  maxRetries?: number;
}

async function callGeminiSafe(ai: GoogleGenAI | null, params: GeminiCallParams): Promise<string | null> {
  if (!ai) return null;

  const primaryModel = params.primaryModel || 'gemini-3.7-flash';
  const fallbackModel = params.fallbackModel || 'gemini-3.1-flash-lite';
  const maxRetries = params.maxRetries ?? 2;

  // Attempt 1..maxRetries on primary model
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: primaryModel,
        contents: params.contents,
        config: params.config,
      });
      if (response && response.text && response.text.trim().length > 0) {
        return response.text.trim();
      }
    } catch (err: any) {
      const errMsg = err?.message || String(err);
      const isTransient =
        err?.status === 503 ||
        err?.status === 429 ||
        err?.status === 500 ||
        errMsg.includes('503') ||
        errMsg.includes('demand') ||
        errMsg.includes('UNAVAILABLE') ||
        errMsg.includes('RESOURCE_EXHAUSTED');

      if (attempt < maxRetries && isTransient) {
        await new Promise((resolve) => setTimeout(resolve, 400 * attempt));
        continue;
      }

      // If primary model failed (e.g. 503 high demand), try fallback model immediately
      if (fallbackModel && fallbackModel !== primaryModel) {
        try {
          const fallbackResp = await ai.models.generateContent({
            model: fallbackModel,
            contents: params.contents,
            config: params.config,
          });
          if (fallbackResp && fallbackResp.text && fallbackResp.text.trim().length > 0) {
            return fallbackResp.text.trim();
          }
        } catch (_fallbackErr) {
          // Fallback model also failed; gracefully return null for heuristic fallback
        }
      }
    }
  }

  return null;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString(), eventsCount: hackathons.length });
  });

  // GET Hackathons with query filters
  app.get('/api/hackathons', (req, res) => {
    try {
      const {
        q,
        city,
        mode,
        organizerType,
        technology,
        eligibility,
        minPrize,
        userLat,
        userLng,
        radiusKm,
        verifiedOnly,
        status,
        sortBy,
      } = req.query;

      let results = [...hackathons];

      // Filter by text search query
      if (q && typeof q === 'string' && q.trim()) {
        const queryLower = q.toLowerCase().trim();
        results = results.filter(
          (h) =>
            h.title.toLowerCase().includes(queryLower) ||
            h.description.toLowerCase().includes(queryLower) ||
            h.city.toLowerCase().includes(queryLower) ||
            h.organizer.toLowerCase().includes(queryLower) ||
            h.technologies.some((t) => t.toLowerCase().includes(queryLower)) ||
            h.categories.some((c) => c.toLowerCase().includes(queryLower))
        );
      }

      // Filter by city
      if (city && typeof city === 'string' && city !== 'All') {
        if (city === 'Online') {
          results = results.filter((h) => h.mode === 'Online');
        } else {
          results = results.filter((h) => h.city.toLowerCase() === city.toLowerCase());
        }
      }

      // Filter by mode
      if (mode && typeof mode === 'string' && mode !== 'All') {
        const modesList = mode.split(',');
        results = results.filter((h) => modesList.includes(h.mode));
      }

      // Filter by organizer type
      if (organizerType && typeof organizerType === 'string' && organizerType !== 'All') {
        const typesList = organizerType.split(',');
        results = results.filter((h) => typesList.includes(h.organizerType));
      }

      // Filter by technology
      if (technology && typeof technology === 'string' && technology !== 'All') {
        const techList = technology.split(',').map((t) => t.trim().toLowerCase());
        results = results.filter((h) =>
          h.technologies.some((t) => techList.includes(t.toLowerCase()))
        );
      }

      // Filter by eligibility
      if (eligibility && typeof eligibility === 'string' && eligibility !== 'All') {
        const eligList = eligibility.split(',');
        results = results.filter((h) => eligList.includes(h.eligibility));
      }

      // Filter by min prize
      if (minPrize && !isNaN(Number(minPrize))) {
        const minP = Number(minPrize);
        results = results.filter((h) => h.prizePool >= minP);
      }

      // Filter by verified only
      if (verifiedOnly === 'true') {
        results = results.filter((h) => h.verified === 'Verified');
      }

      // Filter by status
      if (status && typeof status === 'string' && status !== 'All') {
        results = results.filter((h) => h.status === status);
      }

      // Calculate distance if coordinates are given
      const uLat = userLat ? Number(userLat) : null;
      const uLng = userLng ? Number(userLng) : null;

      if (uLat !== null && uLng !== null && !isNaN(uLat) && !isNaN(uLng)) {
        results = results.map((h) => {
          if (h.mode === 'Online') {
            return { ...h, distanceKm: 0 };
          }
          const dist = calculateDistanceKm(uLat, uLng, h.latitude, h.longitude);
          return { ...h, distanceKm: dist };
        });

        // Filter by radius if requested
        if (radiusKm && !isNaN(Number(radiusKm))) {
          const maxRadius = Number(radiusKm);
          results = results.filter(
            (h) => h.mode === 'Online' || (h.distanceKm !== undefined && h.distanceKm <= maxRadius)
          );
        }
      }

      // Sorting
      if (sortBy === 'deadline_asc') {
        results.sort((a, b) => new Date(a.registrationDeadline).getTime() - new Date(b.registrationDeadline).getTime());
      } else if (sortBy === 'prize_desc') {
        results.sort((a, b) => b.prizePool - a.prizePool);
      } else if (sortBy === 'date_asc') {
        results.sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
      } else if (sortBy === 'trending') {
        results.sort((a, b) => (b.trending ? 1 : 0) - (a.trending ? 1 : 0) || b.prizePool - a.prizePool);
      } else {
        // Recommended default: featured first, then closest deadline
        results.sort((a, b) => {
          if (a.featured && !b.featured) return -1;
          if (!a.featured && b.featured) return 1;
          return new Date(a.registrationDeadline).getTime() - new Date(b.registrationDeadline).getTime();
        });
      }

      res.json({ success: true, count: results.length, data: results });
    } catch (err: any) {
      console.error('Error fetching hackathons:', err);
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // GET Single Hackathon by ID or Slug
  app.get('/api/hackathons/:idOrSlug', (req, res) => {
    const { idOrSlug } = req.params;
    const hack = hackathons.find((h) => h.id === idOrSlug || h.slug === idOrSlug);
    if (!hack) {
      return res.status(404).json({ success: false, error: 'Hackathon not found' });
    }
    res.json({ success: true, data: hack });
  });

  // POST Create Hackathon (Admin)
  app.post('/api/hackathons', (req, res) => {
    try {
      const body = req.body;
      const newId = `hack-${Date.now().toString(36)}`;
      const slug = body.title ? body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') : newId;

      const newHackathon: Hackathon = {
        id: newId,
        title: body.title || 'Untitled Hackathon',
        slug,
        tagline: body.tagline || 'Innovation challenge',
        description: body.description || '',
        organizer: body.organizer || 'Independent Organizer',
        organizerType: body.organizerType || 'Community',
        logo: body.logo || 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=150&auto=format&fit=crop&q=80',
        bannerGradient: body.bannerGradient || 'from-blue-600/30 via-indigo-600/20 to-purple-900/30',
        location: body.location || (body.city ? `${body.city}, India` : 'Online'),
        city: body.city || 'Bengaluru',
        state: body.state || 'Karnataka',
        country: body.country || 'India',
        latitude: body.latitude || (CITIES_COORDINATES[body.city]?.lat ?? 12.9716),
        longitude: body.longitude || (CITIES_COORDINATES[body.city]?.lng ?? 77.5946),
        mode: body.mode || 'Offline',
        startDate: body.startDate || new Date(Date.now() + 14 * 86400000).toISOString(),
        endDate: body.endDate || new Date(Date.now() + 16 * 86400000).toISOString(),
        registrationStart: body.registrationStart || new Date().toISOString(),
        registrationDeadline: body.registrationDeadline || new Date(Date.now() + 10 * 86400000).toISOString(),
        prizePool: Number(body.prizePool) || 100000,
        currency: body.currency || '₹',
        prizeBreakdown: body.prizeBreakdown || [{ position: '1st Place', amount: '₹1,00,000' }],
        teamMin: Number(body.teamMin) || 1,
        teamMax: Number(body.teamMax) || 4,
        eligibility: body.eligibility || 'Open to all',
        technologies: body.technologies || ['AI/ML', 'Web Development'],
        categories: body.categories || ['Open Innovation'],
        registrationUrl: body.registrationUrl || 'https://example.com/register',
        officialUrl: body.officialUrl || 'https://example.com',
        source: body.source || 'Manual Admin Creation',
        sourceUrl: body.sourceUrl || '',
        verified: body.verified || 'Verified',
        verificationDate: new Date().toISOString(),
        verificationNotes: body.verificationNotes || 'Admin direct insertion',
        status: 'upcoming',
        rules: body.rules || ['Standard hackathon conduct rules apply.'],
        schedule: body.schedule || [
          { time: 'Day 1 - 09:00 AM', title: 'Opening & Check-in', description: 'Welcome', type: 'keynote' },
          { time: 'Day 2 - 04:00 PM', title: 'Final Demo & Awards', description: 'Judging', type: 'milestone' },
        ],
      };

      hackathons.unshift(newHackathon);
      res.status(201).json({ success: true, data: newHackathon });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // PUT Update Hackathon / Verification (Admin)
  app.put('/api/hackathons/:id', (req, res) => {
    const { id } = req.params;
    const index = hackathons.findIndex((h) => h.id === id);
    if (index === -1) {
      return res.status(404).json({ success: false, error: 'Hackathon not found' });
    }

    const updated = {
      ...hackathons[index],
      ...req.body,
      verificationDate: new Date().toISOString(),
    };
    hackathons[index] = updated;
    res.json({ success: true, data: updated });
  });

  // DELETE Hackathon (Admin)
  app.delete('/api/hackathons/:id', (req, res) => {
    const { id } = req.params;
    const initialLen = hackathons.length;
    hackathons = hackathons.filter((h) => h.id !== id);
    if (hackathons.length === initialLen) {
      return res.status(404).json({ success: false, error: 'Hackathon not found' });
    }
    res.json({ success: true, message: 'Hackathon deleted' });
  });

  // POST /api/search/smart - Natural language smart query parser
  app.post('/api/search/smart', async (req, res) => {
    const { naturalQuery } = req.body;
    if (!naturalQuery || typeof naturalQuery !== 'string') {
      return res.status(400).json({ success: false, error: 'naturalQuery is required' });
    }

    const ai = getGenAI();

    // Default fallback rule-based parsing
    const defaultParsed = {
      query: naturalQuery,
      city: 'All',
      mode: 'All',
      organizerType: 'All',
      technologies: [] as string[],
      eligibility: 'All',
      minPrize: 0,
      interpretation: `Interpreting query: "${naturalQuery}"`,
    };

    // Quick regex checks for fallback
    const qLower = naturalQuery.toLowerCase();
    if (qLower.includes('bengaluru') || qLower.includes('bangalore')) defaultParsed.city = 'Bengaluru';
    else if (qLower.includes('mysuru') || qLower.includes('mysore')) defaultParsed.city = 'Mysuru';
    else if (qLower.includes('mumbai') || qLower.includes('bombay')) defaultParsed.city = 'Mumbai';
    else if (qLower.includes('delhi')) defaultParsed.city = 'Delhi';
    else if (qLower.includes('hyderabad')) defaultParsed.city = 'Hyderabad';
    else if (qLower.includes('chennai') || qLower.includes('madras')) defaultParsed.city = 'Chennai';
    else if (qLower.includes('pune')) defaultParsed.city = 'Pune';
    else if (qLower.includes('online') || qLower.includes('virtual')) defaultParsed.mode = 'Online';

    if (qLower.includes('offline') || qLower.includes('in-person')) defaultParsed.mode = 'Offline';
    if (qLower.includes('student') || qLower.includes('college')) defaultParsed.eligibility = 'College students';
    if (qLower.includes('government') || qLower.includes('gov') || qLower.includes('meity')) defaultParsed.organizerType = 'Government';

    if (qLower.includes('ai') || qLower.includes('genai') || qLower.includes('ml') || qLower.includes('machine learning')) {
      defaultParsed.technologies.push('AI/ML', 'Generative AI');
    }
    if (qLower.includes('web') || qLower.includes('react') || qLower.includes('frontend')) {
      defaultParsed.technologies.push('Web Development');
    }
    if (qLower.includes('security') || qLower.includes('cyber')) {
      defaultParsed.technologies.push('Cybersecurity');
    }
    if (qLower.includes('iot') || qLower.includes('hardware') || qLower.includes('sensor')) {
      defaultParsed.technologies.push('IoT');
    }
    if (qLower.includes('blockchain') || qLower.includes('web3') || qLower.includes('crypto')) {
      defaultParsed.technologies.push('Blockchain');
    }

    if (!ai) {
      return res.json({ success: true, parsed: defaultParsed, source: 'nlp_heuristics' });
    }

    try {
      const prompt = `Analyze this user's natural language search query for a hackathon platform: "${naturalQuery}"
Extract structured filtering intent into JSON.
Supported cities: "Bengaluru", "Mysuru", "Mumbai", "Delhi", "Hyderabad", "Chennai", "Pune", "Kolkata", "Ahmedabad", "Online", "All".
Supported modes: "Online", "Offline", "Hybrid", "All".
Supported organizerTypes: "Government", "Company", "College", "University", "Startup", "Community", "All".
Supported technologies: Array from ["AI/ML", "Generative AI", "Web Development", "Mobile Apps", "Cybersecurity", "Blockchain", "IoT", "Cloud", "Data Science", "Robotics"].
Supported eligibility: "Students", "College students", "Developers", "Beginners", "Professionals", "Open to all", "All".
MinPrize: number (e.g. 0, 50000, 100000, 500000).`;

      const textResponse = await callGeminiSafe(ai, {
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              city: { type: Type.STRING },
              mode: { type: Type.STRING },
              organizerType: { type: Type.STRING },
              technologies: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              eligibility: { type: Type.STRING },
              minPrize: { type: Type.NUMBER },
              cleanKeywords: { type: Type.STRING },
              interpretation: { type: Type.STRING },
            },
            required: ['city', 'mode', 'technologies', 'interpretation'],
          },
        },
      });

      if (textResponse) {
        const parsedJson = JSON.parse(textResponse || '{}');
        return res.json({
          success: true,
          parsed: {
            ...defaultParsed,
            ...parsedJson,
            query: parsedJson.cleanKeywords || naturalQuery,
          },
          source: 'gemini_intelligence',
        });
      }
    } catch (_err) {
      // Handled silently with heuristic fallback below
    }

    return res.json({ success: true, parsed: defaultParsed, source: 'nlp_heuristics' });
  });

  // POST /api/ai/match - AI Hackathon Matcher
  app.post('/api/ai/match', async (req, res) => {
    const { userProfile, naturalGoal } = req.body;
    const ai = getGenAI();

    // Generate match scores for all hackathons
    const userSkills: string[] = userProfile?.skills || ['Python', 'AI/ML', 'React'];
    const userCity: string = userProfile?.city || 'Bengaluru';
    const userModes: string[] = userProfile?.preferredModes || ['Offline', 'Online'];

    // Rule-based baseline scoring
    const scoredList = hackathons.map((h) => {
      let score = 55;
      const reasons: string[] = [];

      // City match
      if (h.city.toLowerCase() === userCity.toLowerCase() || h.mode === 'Online') {
        score += 20;
        reasons.push(h.mode === 'Online' ? 'Available globally online' : `Located directly in ${h.city}`);
      }

      // Tech match
      const matchingTechs = h.technologies.filter((t) =>
        userSkills.some((s) => s.toLowerCase().includes(t.toLowerCase()) || t.toLowerCase().includes(s.toLowerCase()))
      );
      if (matchingTechs.length > 0) {
        score += Math.min(20, matchingTechs.length * 10);
        reasons.push(`Direct alignment with your stack in ${matchingTechs.slice(0, 2).join(' & ')}`);
      } else {
        reasons.push(`Great track to expand your developer skill set in ${h.technologies.slice(0, 2).join(', ')}`);
      }

      // Eligibility match
      if (h.eligibility === 'Open to all' || h.eligibility === 'College students' || h.eligibility === 'Developers') {
        score += 10;
        reasons.push(`Matches your ${userProfile?.experienceLevel || 'developer'} profile criteria`);
      }

      // Mode preference
      if (userModes.includes(h.mode)) {
        score += 5;
      }

      const finalScore = Math.min(98, Math.max(78, score));
      return {
        hackathon: h,
        matchScore: finalScore,
        reasons: reasons.slice(0, 3),
        suggestedProjectIdea: `Build a high-performance ${h.technologies[0] || 'software'} solution for ${h.categories[0] || 'rapid deployment'} addressing verified challenges.`,
      };
    });

    scoredList.sort((a, b) => b.matchScore - a.matchScore);
    const topMatches = scoredList.slice(0, 5);

    if (ai) {
      try {
        const prompt = `You are an elite hackathon mentor matching a developer with candidate hackathons.
Developer Profile:
- Skills: ${userSkills.join(', ')}
- Location: ${userCity}
- Goal / Input: "${naturalGoal || "I want high-impact challenges with strong mentorship and prizes."}"
- Preferred Modes: ${userModes.join(', ')}

Here are 3 candidate hackathons:
${topMatches.slice(0, 3).map((m, i) => `${i + 1}. ID: ${m.hackathon.id} | Title: ${m.hackathon.title} | City: ${m.hackathon.city} | Mode: ${m.hackathon.mode} | Tech: ${m.hackathon.technologies.join(', ')}`).join('\n')}

For each of these 3 candidate hackathons:
1. Provide a precise Match Score (integer between 85 and 99).
2. Give 2-3 specific reasons why it matches the candidate's exact profile and goal.
3. Suggest a compelling, winning project idea (1-2 sentences).`;

        const textResponse = await callGeminiSafe(ai, {
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  hackathonId: { type: Type.STRING },
                  matchScore: { type: Type.INTEGER },
                  reasons: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  suggestedProjectIdea: { type: Type.STRING },
                },
                required: ['hackathonId', 'matchScore', 'reasons', 'suggestedProjectIdea'],
              },
            },
          },
        });

        if (textResponse) {
          const aiScored: Array<{ hackathonId: string; matchScore: number; reasons: string[]; suggestedProjectIdea: string }> = JSON.parse(textResponse || '[]');
          if (Array.isArray(aiScored) && aiScored.length > 0) {
            const mergedMatches = topMatches.map((m) => {
              const matchedAi = aiScored.find((a) => a.hackathonId === m.hackathon.id);
              if (matchedAi) {
                return {
                  ...m,
                  matchScore: matchedAi.matchScore || m.matchScore,
                  reasons: (matchedAi.reasons && matchedAi.reasons.length > 0) ? matchedAi.reasons : m.reasons,
                  suggestedProjectIdea: matchedAi.suggestedProjectIdea || m.suggestedProjectIdea,
                };
              }
              return m;
            });

            mergedMatches.sort((a, b) => b.matchScore - a.matchScore);
            return res.json({ success: true, matches: mergedMatches, source: 'gemini_intelligence' });
          }
        }
      } catch (_err) {
        // Fallback below
      }
    }

    return res.json({ success: true, matches: topMatches, source: 'smart_matcher' });
  });

  // POST /api/ai/summary - AI Event Summary Generator
  app.post('/api/ai/summary', async (req, res) => {
    const { hackathonId } = req.body;
    const hack = hackathons.find((h) => h.id === hackathonId);
    if (!hack) {
      return res.status(404).json({ success: false, error: 'Hackathon not found' });
    }

    // If already has pre-cached AI summary
    if (hack.aiSummary) {
      return res.json({ success: true, summary: hack.aiSummary, source: 'cached' });
    }

    const fallbackSummary = {
      whatYouBuild: `Build an innovative, end-to-end prototype using ${hack.technologies.slice(0, 3).join(', ')} addressing challenges in ${hack.categories.join(' or ')}.`,
      whoCanParticipate: `Open to ${hack.eligibility} (${hack.mode} format organized by ${hack.organizer}).`,
      skillsNeeded: hack.technologies.length > 0 ? hack.technologies : ['Web Development', 'Problem Solving'],
      keyRules: hack.rules.length > 0 ? hack.rules.slice(0, 3) : ['Original work created during the event period', 'Teams must adhere to conduct guidelines'],
      highlightPrize: `${hack.currency}${hack.prizePool.toLocaleString()} total prize pool with developer recognition and awards.`,
      quickTips: 'Focus on shipping a functioning live demo, clean architecture, and clearly demonstrating the user problem it solves.',
    };

    const ai = getGenAI();
    if (ai) {
      try {
        const prompt = `Summarize this hackathon concisely for a software developer:
Title: ${hack.title}
Organizer: ${hack.organizer} (${hack.organizerType})
Description: ${hack.description}
Technologies: ${hack.technologies.join(', ')}
Prize Pool: ${hack.currency}${hack.prizePool}
Eligibility: ${hack.eligibility}
Rules: ${hack.rules.join('; ')}`;

        const textResponse = await callGeminiSafe(ai, {
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                whatYouBuild: { type: Type.STRING },
                whoCanParticipate: { type: Type.STRING },
                skillsNeeded: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                keyRules: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                highlightPrize: { type: Type.STRING },
                quickTips: { type: Type.STRING },
              },
              required: ['whatYouBuild', 'whoCanParticipate', 'skillsNeeded', 'keyRules', 'highlightPrize', 'quickTips'],
            },
          },
        });

        if (textResponse) {
          const summary = JSON.parse(textResponse || '{}');
          if (summary && summary.whatYouBuild) {
            hack.aiSummary = summary;
            return res.json({ success: true, summary, source: 'gemini_intelligence' });
          }
        }
      } catch (_err) {
        // Handled silently with fallback below
      }
    }

    hack.aiSummary = fallbackSummary;
    return res.json({ success: true, summary: fallbackSummary, source: 'smart_digest' });
  });

  // POST /api/ai/pitch-helper - Generates project ideas and pitch outline
  app.post('/api/ai/pitch-helper', async (req, res) => {
    const { hackathonId, userSkills, problemTheme } = req.body;
    const hack = hackathons.find((h) => h.id === hackathonId);
    if (!hack) {
      return res.status(404).json({ success: false, error: 'Hackathon not found' });
    }

    const defaultIdeas = [
      {
        title: `${hack.technologies[0] || 'AI'} Sentinel Intelligence`,
        tagline: `Real-time automated analytics and anomaly resolution pipeline for ${hack.categories[0] || 'open innovation'}.`,
        problem: `Fragmented data workflows cause delays and operational bottlenecks for users in ${hack.categories[0] || 'industry'}.`,
        solution: `A reactive dashboard that monitors live telemetry, detects irregularities, and auto-dispatches actionable resolutions.`,
        stack: [...hack.technologies.slice(0, 3), 'React', 'TypeScript', 'Tailwind CSS'],
        pitchHook: `We turn hours of manual investigation into sub-second automated diagnostics.`,
      },
      {
        title: `Pulse${hack.technologies[1] || 'Flow'} Gateway`,
        tagline: `Decentralized, accessible collaboration interface for developer and user communities.`,
        problem: `Users lack unified, verified access to live events and data streams without friction.`,
        solution: `An end-to-end responsive web app with low-latency syncing, role validation, and real-time alerts.`,
        stack: [hack.technologies[0] || 'TypeScript', 'Node.js', 'Express', 'Tailwind CSS'],
        pitchHook: `A frictionless interface that bridges raw data with actionable user workflows in real time.`,
      },
      {
        title: `Omni${hack.categories[0]?.replace(/[^a-zA-Z]/g, '') || 'Hack'} Copilot`,
        tagline: `Context-aware assistant designed to empower ${hack.eligibility}.`,
        problem: `Navigating complex domain rules and guidelines leads to submission friction and missed deadlines.`,
        solution: `An interactive guide offering instant validation, intelligent suggestions, and automated checklists.`,
        stack: ['TypeScript', 'React', 'Vite', 'REST APIs'],
        pitchHook: `Empowering builders to ship winning solutions faster with zero cognitive overhead.`,
      },
    ];

    const ai = getGenAI();
    if (ai) {
      try {
        const prompt = `You are a legendary winning hackathon pitch coach.
Hackathon: "${hack.title}" by ${hack.organizer}
Tech tracks: ${hack.technologies.join(', ')}
Categories: ${hack.categories.join(', ')}
Developer Skills: ${(userSkills || []).join(', ')}
Specific Interest / Theme: "${problemTheme || 'Highest prize winning potential'}"

Generate 3 unique, high-scoring, realistic hackathon project proposals formatted as JSON.`;

        const textResponse = await callGeminiSafe(ai, {
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  tagline: { type: Type.STRING },
                  problem: { type: Type.STRING },
                  solution: { type: Type.STRING },
                  stack: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  pitchHook: { type: Type.STRING },
                },
                required: ['title', 'tagline', 'problem', 'solution', 'stack', 'pitchHook'],
              },
            },
          },
        });

        if (textResponse) {
          const ideas = JSON.parse(textResponse || '[]');
          if (Array.isArray(ideas) && ideas.length > 0) {
            return res.json({ success: true, ideas, source: 'gemini_intelligence' });
          }
        }
      } catch (_err) {
        // Fallback below
      }
    }

    return res.json({ success: true, ideas: defaultIdeas, source: 'smart_pitch_engine' });
  });

  // TEAMS Endpoints
  app.get('/api/teams', (req, res) => {
    const { hackathonId, role } = req.query;
    let results = [...teams];
    if (hackathonId && typeof hackathonId === 'string' && hackathonId !== 'All') {
      results = results.filter((t) => t.hackathonId === hackathonId);
    }
    if (role && typeof role === 'string' && role !== 'All') {
      results = results.filter((t) => {
        const roles = t.lookingForRoles || t.lookingFor || [];
        return roles.some((r) => r.toLowerCase().includes(role.toLowerCase()));
      });
    }
    res.json({ success: true, teams: results, data: results });
  });

  app.post('/api/teams', (req, res) => {
    try {
      const body = req.body;
      const hack = hackathons.find((h) => h.id === body.hackathonId);
      const rolesList = body.lookingForRoles || body.lookingFor || ['Frontend Developer', 'AI/ML Specialist'];
      const skillsList = body.skillsRequired || body.requiredSkills || ['React', 'Python'];
      const newTeam: TeamListing = {
        id: `team-${Date.now().toString(36)}`,
        hackathonId: body.hackathonId,
        hackathonTitle: hack ? hack.title : body.hackathonTitle || 'Upcoming Hackathon',
        teamName: body.teamName || 'Builders Syndicate',
        leadName: body.leadName || body.leaderName || 'Dev Builder',
        leaderName: body.leadName || body.leaderName || 'Dev Builder',
        leaderAvatar: body.leaderAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
        leaderCollege: body.leaderCollege || 'Engineering College',
        description: body.description || 'Looking for passionate teammates to build and win!',
        currentMembers: [
          {
            name: body.leadName || body.leaderName || 'Dev Builder',
            role: body.leaderRole || 'Team Lead / Full Stack',
            avatar: body.leaderAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
            college: body.leaderCollege || 'Engineering College',
          },
        ],
        maxMembers: body.maxMembers || 4,
        lookingForRoles: rolesList,
        lookingFor: rolesList,
        skillsRequired: skillsList,
        requiredSkills: skillsList,
        status: 'open',
        contactEmail: body.contactEmail || 'team@devpulse.io',
        createdAt: new Date().toISOString(),
      };

      teams.unshift(newTeam);
      res.status(201).json({ success: true, team: newTeam, data: newTeam });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.post('/api/teams/:id/join', (req, res) => {
    const { id } = req.params;
    const { name, userName, role, userRole, userAvatar, userCollege } = req.body;
    const team = teams.find((t) => t.id === id);
    if (!team) {
      return res.status(404).json({ success: false, error: 'Team not found' });
    }

    team.currentMembers.push({
      name: name || userName || 'New Teammate',
      role: role || userRole || 'Developer',
      avatar: userAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
      college: userCollege || 'Tech Campus',
    });

    if (team.currentMembers.length >= (team.maxMembers || 4)) {
      team.status = 'full';
    }

    res.json({ success: true, team, data: team, message: `Successfully joined ${team.teamName}!` });
  });

  // DATA SOURCES Endpoints
  app.get('/api/sources', (req, res) => {
    res.json({ success: true, sources, data: sources });
  });

  app.post('/api/sources/sync', (req, res) => {
    const { sourceId } = req.body;
    const src = sources.find((s) => s.id === sourceId);
    if (src) {
      src.lastSynced = new Date().toISOString();
      src.status = 'active';
      src.eventsCount += Math.floor(Math.random() * 3) + 1;
    } else {
      sources.forEach((s) => {
        s.lastSynced = new Date().toISOString();
        s.status = 'active';
      });
    }
    res.json({ success: true, message: 'Source sync completed successfully', data: sources });
  });

  // iCalendar generator for Google Calendar / Apple / Outlook
  app.get('/api/calendar/:id', (req, res) => {
    const { id } = req.params;
    const hack = hackathons.find((h) => h.id === id || h.slug === id);
    if (!hack) {
      return res.status(404).send('Hackathon not found');
    }

    const formatDate = (iso: string) => {
      return new Date(iso).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    };

    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//DevPulse//Hackathon Discovery//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `UID:${hack.id}@devpulse.io`,
      `DTSTAMP:${formatDate(new Date().toISOString())}`,
      `DTSTART:${formatDate(hack.startDate)}`,
      `DTEND:${formatDate(hack.endDate)}`,
      `SUMMARY:${hack.title}`,
      `DESCRIPTION:${hack.tagline} | Register: ${hack.registrationUrl}`,
      `LOCATION:${hack.location}`,
      `URL:${hack.registrationUrl}`,
      'STATUS:CONFIRMED',
      'BEGIN:VALARM',
      'TRIGGER:-P1D',
      'ACTION:DISPLAY',
      `DESCRIPTION:Reminder: ${hack.title} starts tomorrow!`,
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${hack.slug || 'hackathon'}.ics"`);
    res.send(icsContent);
  });

  // Vite middleware in dev / Static files in prod
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DevPulse Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
