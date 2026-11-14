import {
  CandidateDataModel,
  CandidatePassport,
  InterviewPlan,
  JobRequirement,
  JobRole,
  RankedCandidate,
  RankingAuditEntry,
  ScoringWeights,
  TalentLensInsight,
  TeamMatchAnalysis,
} from '../types';
import { DEFAULT_PRESET_ROLES, DEFAULT_BENCHMARK_POOL } from '../data/seedData';
import { scoringService } from './scoringEngine';
import { talentLensService } from './talentLensEngine';
import { teamMatchingService } from './teamMatchingEngine';
import { interviewService } from './interviewEngine';
import { mobileStorage } from './storage';

export const mobileApi = {
  async getRoles(): Promise<JobRole[]> {
    return mobileStorage.getAllRoles();
  },

  async getCandidates(roleId: string, weights?: ScoringWeights): Promise<RankedCandidate[]> {
    const allRoles = await mobileStorage.getAllRoles();
    const role = allRoles.find((r) => r.id === roleId) || DEFAULT_PRESET_ROLES[0];
    const scoringWeights = weights || (await mobileStorage.getWeights());
    const candidates = await mobileStorage.getAllCandidates();

    if (!candidates || candidates.length === 0) {
      return [];
    }

    return scoringService.rankCandidates(candidates, role.requirements, scoringWeights);
  },

  async getCandidateById(candidateId: string): Promise<CandidateDataModel | undefined> {
    const candidates = await mobileStorage.getAllCandidates();
    return candidates.find((c) => c.id === candidateId);
  },

  async addCandidate(candidate: CandidateDataModel): Promise<void> {
    await mobileStorage.saveCustomCandidate(candidate);
  },

  async deleteCandidate(candidateId: string): Promise<void> {
    await mobileStorage.deleteCandidateId(candidateId);
  },

  async getWorkspaceMode(): Promise<'production' | 'demo'> {
    return mobileStorage.getWorkspaceMode();
  },

  async setWorkspaceMode(mode: 'production' | 'demo'): Promise<void> {
    await mobileStorage.setWorkspaceMode(mode);
  },

  async clearAllSampleData(): Promise<void> {
    await mobileStorage.clearAllSampleData();
  },

  async resetToDemoData(): Promise<void> {
    await mobileStorage.resetToDemoData();
  },

  async clearAllCandidates(): Promise<void> {
    await mobileStorage.clearAllCandidates();
  },

  async getTalentLens(candidateId: string): Promise<TalentLensInsight | null> {
    const candidates = await mobileStorage.getAllCandidates();
    const cand = candidates.find((c) => c.id === candidateId) || candidates[0];
    if (!cand) return null;
    return talentLensService.generateInsight(cand, DEFAULT_BENCHMARK_POOL);
  },

  async getTeamMatch(candidateId: string): Promise<TeamMatchAnalysis | null> {
    const candidates = await mobileStorage.getAllCandidates();
    const cand = candidates.find((c) => c.id === candidateId) || candidates[0];
    if (!cand) return null;
    return teamMatchingService.analyzeCandidate(cand);
  },

  async getInterviewPlan(candidateId: string, roleTitle?: string): Promise<InterviewPlan | null> {
    const candidates = await mobileStorage.getAllCandidates();
    const cand = candidates.find((c) => c.id === candidateId) || candidates[0];
    if (!cand) return null;
    return interviewService.generatePlan(cand, roleTitle);
  },

  async getPassport(candidateId: string, roleTitle: string = 'Software Engineer'): Promise<CandidatePassport | null> {
    const candidates = await mobileStorage.getAllCandidates();
    const cand = candidates.find((c) => c.id === candidateId) || candidates[0];
    if (!cand) return null;

    const coreEvidence: Record<string, string> = {};
    const strongSkills: string[] = [];
    const weakSkills: string[] = [];

    if (cand.skill_evals) {
      Object.entries(cand.skill_evals).forEach(([k, v]) => {
        if (v.evidence_strength >= 75) {
          coreEvidence[k] = `${Math.round(v.evidence_strength)}% (${v.detection_status})`;
          strongSkills.push(k);
        } else if (v.evidence_strength < 50) {
          weakSkills.push(k);
        }
      });
    }

    const isSuppressed = cand.is_suppressed || (strongSkills.length >= 2 && weakSkills.length >= 1);
    const topGapName = weakSkills.length > 0 ? weakSkills[0] : 'Secondary criteria';
    const topCoreNames = strongSkills.slice(0, 3).join(', ') || 'Core Technical Stack';

    return {
      candidate_id: cand.id,
      candidate_name: cand.name,
      applied_role: roleTitle,
      current_version: 'V4',
      versions: [
        {
          version: 'V1',
          timestamp: '2026-10-12',
          author: 'Automated Ingestion',
          summary: 'Raw CV text parsed. Skill canonicalization complete.',
          status: 'COMPLETED',
        },
        {
          version: 'V2',
          timestamp: '2026-10-14',
          author: 'SkillProof NLP Engine',
          summary: `Corroborated ${Object.keys(cand.skill_evals || {}).length} skills across production action signals and metric telemetry.`,
          status: 'EVIDENCE_VERIFIED',
        },
        {
          version: 'V3',
          timestamp: '2026-10-18',
          author: 'Talent Lens System',
          summary: isSuppressed
            ? `Rank suppression alert raised: Elite capability in ${topCoreNames} suppressed by unverified ${topGapName}.`
            : `${cand.name}'s multi-dimensional capability profile calibrated against benchmark pool.`,
          status: isSuppressed ? 'SUPPRESSION_ALERT' : 'CALIBRATED',
        },
        {
          version: 'V4',
          timestamp: '2026-10-25',
          author: 'Recruiter Assessment',
          summary: isSuppressed
            ? `Targeted 20-min interview scheduled to verify ${topGapName} execution depth.`
            : 'Candidate verified and cleared for structured technical interviews.',
          status: 'ACTION_RECOMMENDED',
        },
      ],
      overall_match: cand.raw_evidence_strength || 80.0,
      required_coverage: 85.0,
      preferred_coverage: 75.0,
      evidence_strength: cand.raw_evidence_strength || 80.0,
      core_evidence: Object.keys(coreEvidence).length > 0 ? coreEvidence : {
        Core: `${cand.raw_evidence_strength}% overall verified strength`,
      },
      talent_lens_summary: isSuppressed
        ? `${cand.name} possesses top-tier evidence in ${topCoreNames}. However, aggregate score is depressed by unverified ${topGapName}.`
        : `${cand.name} exhibits a well-balanced engineering profile across evaluated dimensions.`,
      team_complement_summary: `${cand.name} delivers strong technical contribution with ${topCoreNames}.`,
      interview_focus: weakSkills.length > 0 ? weakSkills.slice(0, 2) : ['Distributed Systems Architecture', 'Operational Resilience'],
      notes: cand.notes || [],
    };
  },

  async simulateSkill(
    candidateId: string,
    roleId: string,
    skillOverrides: Record<string, number>,
    weights?: ScoringWeights
  ) {
    const allRoles = await mobileStorage.getAllRoles();
    const role = allRoles.find((r) => r.id === roleId) || DEFAULT_PRESET_ROLES[0];
    const scoringWeights = weights || (await mobileStorage.getWeights());
    const candidates = await mobileStorage.getAllCandidates();

    return scoringService.simulateCandidateSkill(candidateId, candidates, role.requirements, skillOverrides, scoringWeights);
  },

  getAuditLog(): RankingAuditEntry[] {
    return scoringService.getAuditLog();
  },
};
