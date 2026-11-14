import { CandidateDataModel, TalentLensInsight } from '../types';
import { DEFAULT_BENCHMARK_POOL } from '../data/seedData';

export class TalentLensEngineService {
  public generateInsight(
    candidate: CandidateDataModel,
    benchmarkPool: Record<string, number> = DEFAULT_BENCHMARK_POOL
  ): TalentLensInsight {
    // Gather candidate skills
    const skillsMap: Record<string, number> = {};
    if (candidate.skill_evals) {
      Object.entries(candidate.skill_evals).forEach(([k, v]) => {
        skillsMap[k] = v.evidence_strength;
      });
    } else if (candidate.all_skills_portfolio) {
      Object.entries(candidate.all_skills_portfolio).forEach(([k, v]) => {
        skillsMap[k] = v;
      });
    }

    const poolComparison = Object.entries(skillsMap).map(([skill, score]) => {
      const avg = benchmarkPool[skill] || 65.0;
      const diff = Math.round((score - avg) * 10) / 10;
      return {
        skill,
        candidate_score: score,
        pool_average: avg,
        difference: diff,
        is_outperforming: diff >= 10,
        is_underperforming: diff <= -15,
      };
    });

    const coreStrengths = poolComparison
      .filter((p) => p.is_outperforming || p.candidate_score >= 80)
      .sort((a, b) => b.candidate_score - a.candidate_score)
      .slice(0, 4);

    const primarySuppressors = poolComparison
      .filter((p) => p.is_underperforming || p.candidate_score < 50)
      .sort((a, b) => a.candidate_score - b.candidate_score)
      .slice(0, 3);

    const isSuppressed = coreStrengths.length >= 2 && primarySuppressors.length >= 1;

    const topCoreNames = coreStrengths.map((c) => `${c.skill} (${Math.round(c.candidate_score)}%)`).join(', ');
    const topGapNames = primarySuppressors.map((g) => `${g.skill} (${Math.round(g.candidate_score)}%)`).join(', ');

    const headline = isSuppressed
      ? `Rank Suppression Detected: Elite core capability suppressed by isolated secondary gap.`
      : `Harmonious Balanced Engineering Profile`;

    const summary = isSuppressed
      ? `${candidate.name}'s aggregate score is penalized by unverified evidence in ${topGapNames}. However, core capabilities in ${topCoreNames} rank in the top echelon of the applicant pool.`
      : `${candidate.name} exhibits a consistent, well-calibrated skill profile closely aligned with target requirements.`;

    const estimatedScorePenalty = isSuppressed ? 14.5 : 0;
    const potentialRecoveredScore = isSuppressed ? Math.min(96, Math.round((candidate.raw_evidence_strength || 75) + 14)) : undefined;
    const potentialRecoveredRank = isSuppressed ? 2 : undefined;

    const mainGap = primarySuppressors.length > 0 ? primarySuppressors[0].skill : 'Secondary Requirements';

    return {
      is_suppressed: isSuppressed,
      archetype: candidate.archetype,
      headline,
      summary,
      primary_suppressors: primarySuppressors,
      core_strengths: coreStrengths,
      pool_comparison: poolComparison,
      estimated_score_penalty: estimatedScorePenalty,
      potential_recovered_score: potentialRecoveredScore,
      potential_recovered_rank: potentialRecoveredRank,
      recruiter_strategy: isSuppressed
        ? `Do NOT reject based on aggregate score. Route to targeted 20-minute ${mainGap} verification interview to unlock high-tier potential.`
        : 'Standard technical interview sequence recommended.',
      interview_validation_focus: primarySuppressors.map((s) => s.skill),
      profile_distribution_description: isSuppressed
        ? `Bimodal capability distribution: Elite mastery across primary architectural competencies with an isolated unverified secondary keyword gap.`
        : `Normal, evenly distributed skill density across core and preferred stack dimensions.`,
    };
  }
}

export const talentLensService = new TalentLensEngineService();
