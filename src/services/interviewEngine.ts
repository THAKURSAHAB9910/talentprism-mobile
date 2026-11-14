import { CandidateDataModel, InterviewPlan, InterviewQuestion } from '../types';
import { TECH_SKILLS_KB } from './resumeParser';

export class InterviewIntelligenceService {
  public generatePlan(candidate: CandidateDataModel, jobTitle: string = 'Software Engineer'): InterviewPlan {
    const isElena = candidate.id === 'cand_elena';

    // Elena signature Section 37 walkthrough question set
    if (isElena) {
      return {
        candidate_id: candidate.id,
        candidate_name: candidate.name,
        job_title: jobTitle,
        high_priority_verification: [
          {
            id: 'q_docker_1',
            priority: 'Critical',
            skill_target: 'Docker Containerization',
            question: 'Can you describe your experience writing multi-stage Dockerfiles for Python/FastAPI services to minimize container image size and optimize layer caching in CI/CD?',
            follow_up: 'How do you handle secrets and unprivileged non-root users inside production containers?',
            why_ask_this: 'Docker was only claimed in resume skills section with no production telemetry or deployment artifact detected.',
            evidence_context: 'Detected 31% confidence - Claimed only.',
          },
          {
            id: 'q_aws_1',
            priority: 'High',
            skill_target: 'AWS Infrastructure',
            question: 'Beyond S3 storage integration, what experience do you have deploying containers to ECS, EKS, or configuring AWS VPC networking and security groups?',
            follow_up: 'How have you monitored cloud latency and managed IAM roles across microservices?',
            why_ask_this: 'Resume only demonstrated academic coursework with S3 object storage; need verification of production ECS/EKS experience.',
            evidence_context: 'Detected 38% confidence - Academic coursework only.',
          },
        ],
        medium_priority_verification: [
          {
            id: 'q_redis_1',
            priority: 'Medium',
            skill_target: 'Redis Cluster Invalidation',
            question: 'In your sliding-window rate limiter at DataStream, how did you handle cache stampedes and Redis cluster shard failures?',
            follow_up: 'What eviction policies did you benchmark under high burst load?',
            why_ask_this: 'Candidate has 61% evidence for Redis; verify production clustering depth.',
            evidence_context: 'Contextually supported at 61% confidence.',
          },
        ],
        project_deep_dives: [
          {
            id: 'q_proj_1',
            priority: 'Medium',
            skill_target: 'Kafka & Event Streams',
            question: 'Walk us through how your Kafka consumer group handled 1.2M events/min with exactly-once semantics without introducing consumer lag.',
            follow_up: 'How did you handle rebalancing storms during consumer scaling?',
            why_ask_this: 'Validates top-tier 88% evidence score in stateful stream processing.',
            evidence_context: 'Open-source telemetry pipeline artifact.',
          },
        ],
        technical_challenges: [],
        behavioral_evidence: [],
        low_priority_to_reverify: [
          {
            skill: 'Python',
            reason: 'Already verified at 94% evidence strength across 45k req/sec production microservices. Do not waste interview bandwidth.',
          },
          {
            skill: 'FastAPI',
            reason: 'Corroborated by high-density open-source architecture with Pydantic v2 schemas and OpenAPI automated validation (95% evidence).',
          },
          {
            skill: 'SQL & PostgreSQL',
            reason: 'Company-validated multi-tenant partitioned schema optimization with 72% query latency reduction (92% evidence).',
          },
        ],
      };
    }

    // Dynamic question generation for any uploaded or parsed candidate
    const skillsMap: Record<string, number> = {};
    if (candidate.skill_evals) {
      Object.entries(candidate.skill_evals).forEach(([k, v]) => {
        skillsMap[k] = v.evidence_strength;
      });
    } else if (candidate.all_skills_portfolio) {
      Object.assign(skillsMap, candidate.all_skills_portfolio);
    }

    const highPriority: InterviewQuestion[] = [];
    const lowPriorityToReverify: Array<{ skill: string; reason: string }> = [];

    // Identify weak or claimed-only skills (< 50%)
    Object.entries(skillsMap).forEach(([skill, score]) => {
      const kbItem = TECH_SKILLS_KB[skill];
      if (score < 50) {
        if (kbItem) {
          highPriority.push({
            id: `q_${skill.toLowerCase().replace(/[\s/]/g, '_')}_${Date.now()}`,
            priority: 'Critical',
            skill_target: `${skill} Verification`,
            question: kbItem.sampleQuestions.question,
            follow_up: kbItem.sampleQuestions.followUp,
            why_ask_this: `${skill} was detected at ${Math.round(score)}% evidence strength (claim only). Need verification of production execution depth.`,
            evidence_context: `Detected ${Math.round(score)}% confidence in candidate profile.`,
          });
        }
      } else if (score >= 80) {
        lowPriorityToReverify.push({
          skill,
          reason: `Already corroborated at ${Math.round(score)}% evidence strength with verified production tenures. Do not waste interview bandwidth.`,
        });
      }
    });

    if (highPriority.length === 0) {
      highPriority.push({
        id: `q_arch_general`,
        priority: 'High',
        skill_target: 'Distributed Architecture',
        question: `Can you walk us through the most complex architectural decision you made at ${candidate.current_company}?`,
        follow_up: 'What trade-offs did you evaluate, and how did you measure system reliability post-deployment?',
        why_ask_this: 'Assesses architectural ownership and operational leadership.',
        evidence_context: 'Requires verification of high-level system trade-offs.',
      });
    }

    return {
      candidate_id: candidate.id,
      candidate_name: candidate.name,
      job_title: jobTitle,
      high_priority_verification: highPriority.slice(0, 3),
      medium_priority_verification: [],
      project_deep_dives: [],
      technical_challenges: [],
      behavioral_evidence: [],
      low_priority_to_reverify: lowPriorityToReverify.slice(0, 4),
    };
  }
}

export const interviewService = new InterviewIntelligenceService();
