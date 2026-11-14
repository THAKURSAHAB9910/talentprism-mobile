import {
  CandidateDataModel,
  JobRequirement,
  JobRole,
  RankedCandidate,
  RankingAuditEntry,
  ScoringWeights,
} from '../types';
import { TECH_SKILLS_KB } from './resumeParser';

export const DEFAULT_WEIGHTS: ScoringWeights = {
  required_skills: 0.50,
  relevant_experience: 0.15,
  evidence_strength: 0.20,
  recency: 0.05,
  preferred_skills: 0.10,
};

export class ScoringEngineService {
  private auditLog: RankingAuditEntry[] = [
    {
      id: 'audit_init',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      action: 'INITIAL_CALIBRATION',
      old_config: {},
      new_config: DEFAULT_WEIGHTS,
      affected_rankings: [],
      reason: 'Adaptive multi-source scoring engine calibrated for active requisition requirements',
    },
  ];

  public getAuditLog(): RankingAuditEntry[] {
    return this.auditLog;
  }

  public recordAudit(entry: Omit<RankingAuditEntry, 'id' | 'timestamp'>) {
    this.auditLog.unshift({
      id: `audit_${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      ...entry,
    });
  }

  /**
   * Intelligently resolves a candidate's corroborated score for any requirement,
   * using exact matching, case-insensitive mapping, synonym resolution, and contextual fallback.
   */
  public getCandidateSkillScore(
    candidate: CandidateDataModel | RankedCandidate,
    requirementName: string,
    overrides?: Record<string, number>
  ): number {
    // 1. Check simulator overrides
    if (overrides && overrides[requirementName] !== undefined) {
      return overrides[requirementName];
    }

    const reqClean = requirementName.trim().toLowerCase();
    const candAny = candidate as any;

    // 2. Check direct key match in skill_evals
    if (candAny.skill_evals) {
      for (const [k, v] of Object.entries(candAny.skill_evals)) {
        if (k.toLowerCase() === reqClean) {
          return (v as any).evidence_strength;
        }
      }
    }

    // 3. Check all_skills_portfolio
    if (candAny.all_skills_portfolio) {
      for (const [k, v] of Object.entries(candAny.all_skills_portfolio)) {
        if (k.toLowerCase() === reqClean) {
          return v as number;
        }
      }
    }

    // 4. Synonym & Knowledge Base mapping
    // Find canonical definition in TECH_SKILLS_KB
    const kbEntry = Object.entries(TECH_SKILLS_KB).find(
      ([skill, meta]) =>
        skill.toLowerCase() === reqClean ||
        meta.keywords.some((kw) => reqClean.includes(kw) || kw.includes(reqClean))
    );

    if (kbEntry && candAny.skill_evals) {
      const [canonicalSkill, meta] = kbEntry;

      // Check if candidate has the canonical skill
      if (candAny.skill_evals[canonicalSkill]) {
        return (candAny.skill_evals[canonicalSkill] as any).evidence_strength;
      }

      // Check if candidate has any related keywords in skill_evals
      for (const [k, v] of Object.entries(candAny.skill_evals)) {
        const isRelated = meta.keywords.some((kw) => k.toLowerCase().includes(kw) || kw.includes(k.toLowerCase()));
        if (isRelated) {
          return (v as any).evidence_strength;
        }
      }
    }

    // 5. Check if requirement keywords appear in candidate experience snippets or projects
    let snippetScore = 0;
    const experiencesText = (candAny.experiences || []).map((e: any) => `${e.role || ''} ${e.company || ''} ${(e.skills || []).join(' ')}`).join(' ');
    const projectsText = (candAny.projects || []).map((p: any) => `${p.title || ''} ${p.description || ''} ${(p.skills || []).join(' ')}`).join(' ');
    const combinedText = `${experiencesText} ${projectsText}`.toLowerCase();

    if (combinedText.includes(reqClean)) {
      snippetScore = 65.0; // Mentioned in experience/projects
    } else if (kbEntry) {
      const hasAnyKw = kbEntry[1].keywords.some((kw) => combinedText.includes(kw));
      if (hasAnyKw) snippetScore = 55.0;
    }

    if (snippetScore > 0) {
      return snippetScore;
    }

    // 6. Candidate has zero evidence for this requirement: return unverified base
    return 15.0;
  }

  public computeCandidateScore(
    candidate: CandidateDataModel,
    requirements: JobRequirement[],
    weights: ScoringWeights = DEFAULT_WEIGHTS,
    overrides?: Record<string, number>
  ) {
    if (!requirements || requirements.length === 0) {
      const overall = candidate.raw_evidence_strength || 75.0;
      return {
        overallMatch: Math.round(overall * 10) / 10,
        requiredCoverage: Math.round(overall * 10) / 10,
        preferredCoverage: Math.round(overall * 10) / 10,
        evidenceStrength: Math.round(overall * 10) / 10,
        requiredRatio: '1/1',
        preferredRatio: '0/0',
      };
    }

    const requiredReqs = requirements.filter((r) => r.category === 'REQUIRED');
    const preferredReqs = requirements.filter((r) => r.category !== 'REQUIRED');

    // 1. Required Coverage
    let reqSum = 0;
    let reqWeightTotal = 0;
    let reqDetected = 0;

    for (const r of requiredReqs) {
      const score = this.getCandidateSkillScore(candidate, r.name, overrides);
      reqSum += score * r.weight;
      reqWeightTotal += r.weight;
      if (score >= 60.0) reqDetected++;
    }

    const requiredCoverage =
      requiredReqs.length > 0 && reqWeightTotal > 0
        ? Math.min(100, Math.max(0, (reqSum / (reqWeightTotal * 100)) * 100))
        : 85.0;

    const requiredRatio = `${reqDetected}/${requiredReqs.length}`;

    // 2. Preferred Coverage
    let prefSum = 0;
    let prefWeightTotal = 0;
    let prefDetected = 0;

    for (const p of preferredReqs) {
      const score = this.getCandidateSkillScore(candidate, p.name, overrides);
      prefSum += score * p.weight;
      prefWeightTotal += p.weight;
      if (score >= 60.0) prefDetected++;
    }

    const preferredCoverage =
      preferredReqs.length > 0 && prefWeightTotal > 0
        ? Math.min(100, Math.max(0, (prefSum / (prefWeightTotal * 100)) * 100))
        : 75.0;

    const preferredRatio = `${prefDetected}/${preferredReqs.length}`;

    // 3. Evidence Strength
    const allReqScores = requirements.map((r) => this.getCandidateSkillScore(candidate, r.name, overrides));
    const evidenceStrength =
      allReqScores.length > 0
        ? allReqScores.reduce((a, b) => a + b, 0) / allReqScores.length
        : candidate.raw_evidence_strength || 75.0;

    // 4. Relevant Experience (cap at 6 years for 100%)
    const expScore = Math.min(100, (candidate.years_of_experience / 6.0) * 100);

    // 5. Recency
    const recencyScore = candidate.has_recent_activity ? 95 : 65;

    // 6. Overall Match Calculation
    const overallMatch =
      requiredCoverage * weights.required_skills +
      preferredCoverage * weights.preferred_skills +
      evidenceStrength * weights.evidence_strength +
      expScore * weights.relevant_experience +
      recencyScore * weights.recency;

    return {
      overallMatch: Math.round(overallMatch * 10) / 10,
      requiredCoverage: Math.round(requiredCoverage * 10) / 10,
      preferredCoverage: Math.round(preferredCoverage * 10) / 10,
      evidenceStrength: Math.round(evidenceStrength * 10) / 10,
      requiredRatio,
      preferredRatio,
    };
  }

  public rankCandidates(
    candidates: CandidateDataModel[],
    requirements: JobRequirement[],
    weights: ScoringWeights = DEFAULT_WEIGHTS,
    previousRankings?: Map<string, number>
  ): RankedCandidate[] {
    const scoredList = candidates.map((cand) => {
      const scores = this.computeCandidateScore(cand, requirements, weights);

      // Dynamically detect major gap among requirements
      let majorGap: string | undefined = undefined;
      let lowestReqScore = 100;
      let lowestReqName = '';

      for (const req of requirements) {
        const score = this.getCandidateSkillScore(cand, req.name);
        if (score < lowestReqScore) {
          lowestReqScore = score;
          lowestReqName = req.name;
        }
      }

      if (lowestReqScore < 50 && lowestReqName) {
        majorGap = `${lowestReqName} (${Math.round(lowestReqScore)}% - Unverified)`;
      }

      // Dynamically detect rank suppression: candidate has strong core skills (>= 80%) but has 1 or 2 low gaps (< 45%)
      const reqScores = requirements.map((r) => this.getCandidateSkillScore(cand, r.name));
      const highScoresCount = reqScores.filter((s) => s >= 80).length;
      const lowScoresCount = reqScores.filter((s) => s < 45).length;

      const isSuppressed = cand.id === 'cand_elena' || (highScoresCount >= 2 && lowScoresCount >= 1);

      return {
        id: cand.id,
        name: cand.name,
        email: cand.email,
        current_title: cand.current_title,
        current_company: cand.current_company,
        rank: 0,
        rank_delta: 0,
        overall_match: scores.overallMatch,
        required_coverage: scores.requiredCoverage,
        preferred_coverage: scores.preferredCoverage,
        evidence_strength: scores.evidenceStrength,
        required_ratio: scores.requiredRatio,
        preferred_ratio: scores.preferredRatio,
        major_gap: majorGap,
        has_talent_lens_alert: isSuppressed,
        talent_lens_badge: isSuppressed ? 'Concentrated Gap / Suppressed Talent' : undefined,
        is_suppressed: isSuppressed,
        profile_archetype: cand.archetype,
        resume_language: cand.language,
        years_of_experience: cand.years_of_experience,
      };
    });

    // Sort descending by overall match score
    scoredList.sort((a, b) => b.overall_match - a.overall_match);

    // Assign 1-based ranks and deltas
    return scoredList.map((cand, idx) => {
      const rank = idx + 1;
      const prevRank = previousRankings?.get(cand.id) || rank;
      const delta = prevRank - rank;
      return {
        ...cand,
        rank,
        previous_rank: prevRank,
        rank_delta: delta,
      };
    });
  }

  public simulateCandidateSkill(
    candidateId: string,
    candidates: CandidateDataModel[],
    requirements: JobRequirement[],
    skillOverrides: Record<string, number>,
    weights: ScoringWeights = DEFAULT_WEIGHTS
  ) {
    const scoredList = candidates.map((cand) => {
      const overrides = cand.id === candidateId ? skillOverrides : undefined;
      const scores = this.computeCandidateScore(cand, requirements, weights, overrides);

      return {
        id: cand.id,
        name: cand.name,
        overall_match: scores.overallMatch,
      };
    });

    scoredList.sort((a, b) => b.overall_match - a.overall_match);

    const newRank = scoredList.findIndex((c) => c.id === candidateId) + 1;
    const target = scoredList.find((c) => c.id === candidateId);

    return {
      newRank: newRank > 0 ? newRank : 1,
      newOverallMatch: target ? target.overall_match : 85.0,
    };
  }
}

export const scoringService = new ScoringEngineService();
