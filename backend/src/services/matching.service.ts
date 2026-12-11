import prisma from '../prisma/client';
import cacheService from './redis.service';

export interface MatchResult {
  user: any;
  score: number;
  breakdown: { reason: string; points: number }[];
  mutualSkills: { iTeach: string[]; theyTeach: string[] };
}

export function calculateMatchScore(currentUser: any, candidate: any): MatchResult {
  let score = 0;
  const breakdown: { reason: string; points: number }[] = [];
  const mutualSkills = { iTeach: [] as string[], theyTeach: [] as string[] };

  // Rule 1: Candidate teaches what I want to learn (HIGHEST WEIGHT: 60 pts per skill)
  for (const wanted of currentUser.skillsWanted) {
    const found = candidate.skillsOffered.find((s: any) => s.skillId === wanted.skillId);
    if (found) {
      score += 60;
      breakdown.push({ reason: `They teach ${wanted.skill.name}`, points: 60 });
      mutualSkills.theyTeach.push(wanted.skill.name);

      // Level compatibility bonus: +10 if their level >= what I need
      const levels = ['BEGINNER', 'INTERMEDIATE', 'EXPERT'];
      if (levels.indexOf(found.level) >= levels.indexOf(wanted.level)) {
        score += 10;
        breakdown.push({ reason: `Level compatibility compatibility bonus for ${wanted.skill.name}`, points: 10 });
      }
    }
  }

  // Rule 2: I teach what candidate wants to learn (REVERSE MATCH: 30 pts per skill)
  for (const theirWanted of candidate.skillsWanted) {
    const found = currentUser.skillsOffered.find((s: any) => s.skillId === theirWanted.skillId);
    if (found) {
      score += 30;
      breakdown.push({ reason: `You teach ${theirWanted.skill.name}`, points: 30 });
      mutualSkills.iTeach.push(theirWanted.skill.name);
    }
  }

  // Rule 3: Rating bonus (max 10 pts)
  if (candidate.avgRating > 0) {
    const ratingPts = Math.round((candidate.avgRating / 5) * 10);
    score += ratingPts;
    breakdown.push({ reason: `Rated ${candidate.avgRating}/5`, points: ratingPts });
  }

  // Rule 4: Experienced user bonus (max 5 pts)
  if (candidate.totalSessions >= 10) {
    score += 5;
    breakdown.push({ reason: 'Experienced exchanger', points: 5 });
  }

  // Exclude passwordHash from user info returned in matches
  const { passwordHash, ...safeCandidate } = candidate;

  return {
    user: safeCandidate,
    score: Math.min(score, 100),
    breakdown,
    mutualSkills,
  };
}

export async function getMatchesForUser(userId: string): Promise<MatchResult[]> {
  // 1. Check Redis cache first
  const cacheKey = `matches:${userId}`;
  const cached = await cacheService.get(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }

  // 2. Fetch current user with all skills
  const currentUser = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      skillsOffered: { include: { skill: true } },
      skillsWanted: { include: { skill: true } },
    },
  });

  if (!currentUser) return [];

  // 3. Fetch all other verified users with their skills
  const candidates = await prisma.user.findMany({
    where: {
      id: { not: userId },
      isVerified: true,
    },
    include: {
      skillsOffered: { include: { skill: true } },
      skillsWanted: { include: { skill: true } },
    },
  });

  // 4. Score everyone
  const results = candidates
    .map((candidate) => calculateMatchScore(currentUser, candidate))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 50); // top 50 matches

  // 5. Cache for 1 hour
  await cacheService.setex(cacheKey, 3600, JSON.stringify(results));

  return results;
}

export async function forceRefreshMatches(userId: string): Promise<MatchResult[]> {
  const cacheKey = `matches:${userId}`;
  await cacheService.del(cacheKey);
  return getMatchesForUser(userId);
}
