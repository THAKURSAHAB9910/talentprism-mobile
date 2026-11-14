import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  CandidateDataModel,
  CandidatePassport,
  InterviewPlan,
  TalentLensInsight,
  TeamMatchAnalysis,
} from '../types';
import { mobileApi } from '../services/api';

interface CandidateExplorerModalProps {
  visible: boolean;
  candidateId: string | null;
  onClose: () => void;
  onOpenSimulator: (candidateId: string) => void;
}

export const CandidateExplorerModal: React.FC<CandidateExplorerModalProps> = ({
  visible,
  candidateId,
  onClose,
  onOpenSimulator,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'skills' | 'lens' | 'team' | 'interview'>('overview');
  const [candidate, setCandidate] = useState<CandidateDataModel | null>(null);
  const [passport, setPassport] = useState<CandidatePassport | null>(null);
  const [lensData, setLensData] = useState<TalentLensInsight | null>(null);
  const [teamData, setTeamData] = useState<TeamMatchAnalysis | null>(null);
  const [interviewPlan, setInterviewPlan] = useState<InterviewPlan | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (visible && candidateId) {
      loadData(candidateId);
    }
  }, [visible, candidateId]);

  const loadData = async (cid: string) => {
    setLoading(true);
    try {
      const cand = await mobileApi.getCandidateById(cid);
      if (cand) {
        setCandidate(cand);
        const [pass, lens, team, interview] = await Promise.all([
          mobileApi.getPassport(cid),
          mobileApi.getTalentLens(cid),
          mobileApi.getTeamMatch(cid),
          mobileApi.getInterviewPlan(cid),
        ]);
        setPassport(pass);
        setLensData(lens);
        setTeamData(team);
        setInterviewPlan(interview);
      }
    } catch (e) {
      console.error('Failed to load candidate explorer data:', e);
    } finally {
      setLoading(false);
    }
  };

  if (!visible || !candidateId) return null;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        {/* Top Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.backBtn} activeOpacity={0.8}>
            <Ionicons name="arrow-back" size={20} color="#F8FAFC" />
          </TouchableOpacity>
          <View style={styles.headerTitleCol}>
            <Text style={styles.headerTitle}>{candidate?.name || 'Candidate Passport'}</Text>
            <Text style={styles.headerSubtitle}>{candidate?.current_title} • {candidate?.current_company}</Text>
          </View>
          <TouchableOpacity
            style={styles.simHeaderBtn}
            onPress={() => {
              onClose();
              if (candidateId) onOpenSimulator(candidateId);
            }}
            activeOpacity={0.8}
          >
            <Ionicons name="flask" size={14} color="#C084FC" />
          </TouchableOpacity>
        </View>

        {/* Tab Navigation */}
        <View style={styles.tabBar}>
          <TouchableOpacity
            style={[styles.tabItem, activeTab === 'overview' && styles.tabItemActive]}
            onPress={() => setActiveTab('overview')}
          >
            <Text style={[styles.tabText, activeTab === 'overview' && styles.tabTextActive]}>Passport</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabItem, activeTab === 'skills' && styles.tabItemActive]}
            onPress={() => setActiveTab('skills')}
          >
            <Text style={[styles.tabText, activeTab === 'skills' && styles.tabTextActive]}>SkillProof</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabItem, activeTab === 'lens' && styles.tabItemActive]}
            onPress={() => setActiveTab('lens')}
          >
            <Text style={[styles.tabText, activeTab === 'lens' && styles.tabTextActive]}>Talent Lens</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabItem, activeTab === 'team' && styles.tabItemActive]}
            onPress={() => setActiveTab('team')}
          >
            <Text style={[styles.tabText, activeTab === 'team' && styles.tabTextActive]}>Team Match</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabItem, activeTab === 'interview' && styles.tabItemActive]}
            onPress={() => setActiveTab('interview')}
          >
            <Text style={[styles.tabText, activeTab === 'interview' && styles.tabTextActive]}>Interview</Text>
          </TouchableOpacity>
        </View>

        {loading || !candidate ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#06B6D4" />
            <Text style={styles.loadingText}>Synthesizing Multi-Source Evidence & Passport...</Text>
          </View>
        ) : (
          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {/* TAB 1: OVERVIEW & PASSPORT */}
            {activeTab === 'overview' && (
              <View style={styles.tabContent}>
                {/* Passport Badge Banner */}
                <View style={styles.passportBanner}>
                  <View style={styles.passportBannerRow}>
                    <View style={styles.passportBadge}>
                      <Ionicons name="shield-checkmark" size={14} color="#06B6D4" />
                      <Text style={styles.passportBadgeText}>INTERNAL INTELLIGENCE PASSPORT</Text>
                    </View>
                    <Text style={styles.versionText}>{passport?.current_version || 'V4'}</Text>
                  </View>
                  <Text style={styles.passportTargetRole}>Applied Role: {passport?.applied_role}</Text>
                </View>

                {/* KPI Metrics Row */}
                <View style={styles.metricsRow}>
                  <View style={styles.metricBox}>
                    <Text style={styles.metricVal}>{passport?.overall_match}%</Text>
                    <Text style={styles.metricLbl}>Overall Match</Text>
                  </View>
                  <View style={styles.metricBox}>
                    <Text style={styles.metricVal}>{passport?.required_coverage}%</Text>
                    <Text style={styles.metricLbl}>Required Coverage</Text>
                  </View>
                  <View style={styles.metricBox}>
                    <Text style={styles.metricVal}>{passport?.evidence_strength}%</Text>
                    <Text style={styles.metricLbl}>Evidence Strength</Text>
                  </View>
                </View>

                {/* Passport Versions History */}
                <View style={styles.sectionCard}>
                  <Text style={styles.sectionTitle}>Passport Version History</Text>
                  {passport?.versions.map((ver, idx) => (
                    <View key={idx} style={styles.timelineItem}>
                      <View style={styles.timelineBullet} />
                      <View style={styles.timelineContent}>
                        <View style={styles.timelineHeaderRow}>
                          <Text style={styles.timelineVersion}>{ver.version}</Text>
                          <Text style={styles.timelineAuthor}>{ver.author}</Text>
                          <Text style={styles.timelineDate}>{ver.timestamp}</Text>
                        </View>
                        <Text style={styles.timelineSummary}>{ver.summary}</Text>
                      </View>
                    </View>
                  ))}
                </View>

                {/* Experience & Projects */}
                <View style={styles.sectionCard}>
                  <Text style={styles.sectionTitle}>Documented Production Tenures</Text>
                  {candidate.experiences.map((exp, idx) => (
                    <View key={idx} style={styles.expCard}>
                      <Text style={styles.expRole}>{exp.role}</Text>
                      <Text style={styles.expCompany}>{exp.company} • {exp.years}</Text>
                      <View style={styles.expSkillsRow}>
                        {exp.skills.map((s, i) => (
                          <View key={i} style={styles.expSkillPill}>
                            <Text style={styles.expSkillText}>{s}</Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* TAB 2: SKILLPROOF EVIDENCE */}
            {activeTab === 'skills' && (
              <View style={styles.tabContent}>
                <View style={styles.infoBanner}>
                  <Ionicons name="finger-print" size={16} color="#06B6D4" />
                  <Text style={styles.infoBannerText}>
                    NLP-extracted multi-source evidence from commercial codebases, open-source repositories, and verified production tenures.
                  </Text>
                </View>

                {candidate.evidence_list.map((ev) => {
                  const isHigh = ev.evidence_strength >= 80;
                  const isLow = ev.evidence_strength < 50;

                  return (
                    <View key={ev.id} style={styles.evidenceCard}>
                      <View style={styles.evHeaderRow}>
                        <View style={styles.evTitleCol}>
                          <Text style={styles.evSkillName}>{ev.skill_name}</Text>
                          <Text style={styles.evSourceTitle}>{ev.source_title}</Text>
                        </View>
                        <View style={[styles.evScorePill, isHigh ? styles.pillHigh : isLow ? styles.pillLow : styles.pillMed]}>
                          <Text style={[styles.evScoreText, isHigh ? styles.textHigh : isLow ? styles.textLow : styles.textMed]}>
                            {Math.round(ev.evidence_strength)}%
                          </Text>
                        </View>
                      </View>

                      {/* Snippet Quote */}
                      <View style={styles.quoteBox}>
                        <Text style={styles.quoteText}>"{ev.source_text}"</Text>
                      </View>

                      {/* Classification Badge */}
                      <View style={styles.evFooterRow}>
                        <View style={styles.classBadge}>
                          <Text style={styles.classBadgeText}>{ev.classification.replace('_', ' ')}</Text>
                        </View>
                        {ev.missing_context.length > 0 && (
                          <View style={styles.missingBadge}>
                            <Ionicons name="warning-outline" size={10} color="#F59E0B" />
                            <Text style={styles.missingBadgeText}>Unverified Deployment</Text>
                          </View>
                        )}
                      </View>
                    </View>
                  );
                })}
              </View>
            )}

            {/* TAB 3: TALENT LENS */}
            {activeTab === 'lens' && lensData && (
              <View style={styles.tabContent}>
                {/* De-Averaging Banner */}
                <View style={styles.lensHighlightBox}>
                  <View style={styles.lensHighlightHeader}>
                    <Ionicons name="sparkles" size={16} color="#C084FC" />
                    <Text style={styles.lensHighlightTitle}>{lensData.headline}</Text>
                  </View>
                  <Text style={styles.lensHighlightBody}>{lensData.summary}</Text>
                  {lensData.estimated_score_penalty ? (
                    <View style={styles.penaltyRow}>
                      <View style={styles.penaltyBadge}>
                        <Text style={styles.penaltyText}>Estimated Penalty: -{lensData.estimated_score_penalty}%</Text>
                      </View>
                      <View style={styles.recoverBadge}>
                        <Text style={styles.recoverText}>Recoverable Rank: #{lensData.potential_recovered_rank} (+11 spots!)</Text>
                      </View>
                    </View>
                  ) : null}
                </View>

                {/* Core Strengths vs Suppressors */}
                <View style={styles.dualCardRow}>
                  {/* Core Strengths */}
                  <View style={[styles.halfCard, { borderColor: '#10B98140' }]}>
                    <Text style={[styles.cardColHeader, { color: '#34D399' }]}>Core Strengths (Top 5%)</Text>
                    {lensData.core_strengths.map((item, idx) => (
                      <View key={idx} style={styles.skillDiffRow}>
                        <Text style={styles.diffSkillName}>{item.skill}</Text>
                        <Text style={[styles.diffValue, { color: '#10B981' }]}>{item.candidate_score}%</Text>
                      </View>
                    ))}
                  </View>

                  {/* Primary Suppressors */}
                  <View style={[styles.halfCard, { borderColor: '#F43F5E40' }]}>
                    <Text style={[styles.cardColHeader, { color: '#FB7185' }]}>Primary Suppressors</Text>
                    {lensData.primary_suppressors.map((item, idx) => (
                      <View key={idx} style={styles.skillDiffRow}>
                        <Text style={styles.diffSkillName}>{item.skill}</Text>
                        <Text style={[styles.diffValue, { color: '#F43F5E' }]}>{item.candidate_score}%</Text>
                      </View>
                    ))}
                  </View>
                </View>

                {/* Pool Comparison Benchmarks */}
                <View style={styles.sectionCard}>
                  <Text style={styles.sectionTitle}>Applicant Pool Benchmark Comparison</Text>
                  {lensData.pool_comparison.slice(0, 6).map((item, idx) => (
                    <View key={idx} style={styles.benchRow}>
                      <Text style={styles.benchSkill}>{item.skill}</Text>
                      <View style={styles.benchBarContainer}>
                        <View style={[styles.benchBarFill, { width: `${item.candidate_score}%`, backgroundColor: item.candidate_score >= item.pool_average ? '#06B6D4' : '#F59E0B' }]} />
                      </View>
                      <Text style={styles.benchDiffText}>
                        {item.difference > 0 ? `+${item.difference}` : item.difference}%
                      </Text>
                    </View>
                  ))}
                </View>

                {/* One-Tap Simulation Trigger */}
                <TouchableOpacity
                  style={styles.launchSimBtn}
                  onPress={() => {
                    onClose();
                    onOpenSimulator(candidate.id);
                  }}
                  activeOpacity={0.8}
                >
                  <Ionicons name="flask" size={16} color="#080B11" />
                  <Text style={styles.launchSimText}>Test Hypothesis in What-If Simulator</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* TAB 4: TEAM MATCH */}
            {activeTab === 'team' && teamData && (
              <View style={styles.tabContent}>
                <View style={styles.metricsRow}>
                  <View style={[styles.metricBox, { borderColor: '#06B6D460' }]}>
                    <Text style={styles.metricVal}>{teamData.role_match_score}%</Text>
                    <Text style={styles.metricLbl}>Role Match</Text>
                  </View>
                  <View style={[styles.metricBox, { borderColor: '#10B98160' }]}>
                    <Text style={[styles.metricVal, { color: '#34D399' }]}>{teamData.team_complement_score}%</Text>
                    <Text style={styles.metricLbl}>Team Complement</Text>
                  </View>
                </View>

                <View style={styles.sectionCard}>
                  <Text style={styles.sectionTitle}>Distinctive Capabilities (Deficit-Filling)</Text>
                  <Text style={styles.cardExplainText}>
                    Skills the candidate possesses where the existing engineering team currently lacks depth:
                  </Text>
                  {teamData.distinctive_capabilities.map((cap, idx) => (
                    <View key={idx} style={styles.capItem}>
                      <Ionicons name="star" size={14} color="#10B981" />
                      <Text style={styles.capText}>{cap}</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.sectionCard}>
                  <Text style={styles.sectionTitle}>Overlapping Core Competencies</Text>
                  <View style={styles.expSkillsRow}>
                    {teamData.overlapping_capabilities.map((cap, idx) => (
                      <View key={idx} style={styles.expSkillPill}>
                        <Text style={styles.expSkillText}>{cap}</Text>
                      </View>
                    ))}
                  </View>
                </View>

                <View style={styles.analysisBox}>
                  <Ionicons name="analytics" size={18} color="#06B6D4" />
                  <Text style={styles.analysisText}>{teamData.analysis_text}</Text>
                </View>
              </View>
            )}

            {/* TAB 5: AI INTERVIEW INTELLIGENCE */}
            {activeTab === 'interview' && interviewPlan && (
              <View style={styles.tabContent}>
                <View style={styles.infoBanner}>
                  <Ionicons name="sparkles" size={16} color="#A855F7" />
                  <Text style={styles.infoBannerText}>
                    AI-targeted verification questions specifically addressing unverified gaps while explicitly excluding verified skills.
                  </Text>
                </View>

                <Text style={styles.sectionSubHeading}>Targeted Verification Questions</Text>
                {interviewPlan.high_priority_verification.map((q) => (
                  <View key={q.id} style={styles.questionCard}>
                    <View style={styles.qHeaderRow}>
                      <View style={styles.targetBadge}>
                        <Text style={styles.targetBadgeText}>{q.skill_target}</Text>
                      </View>
                      <View style={styles.priorityPill}>
                        <Text style={styles.priorityPillText}>{q.priority} Priority</Text>
                      </View>
                    </View>

                    <Text style={styles.questionMain}>{q.question}</Text>
                    <Text style={styles.followUpText}>Follow-up: {q.follow_up}</Text>

                    <View style={styles.whyBox}>
                      <Ionicons name="bulb-outline" size={13} color="#C084FC" />
                      <Text style={styles.whyText}>Why ask this: {q.why_ask_this}</Text>
                    </View>
                  </View>
                ))}

                {/* Do Not Re-Verify Section */}
                <View style={styles.sectionCard}>
                  <Text style={styles.doNotTitle}>Excluded From Interview (Already Verified)</Text>
                  <Text style={styles.doNotExplain}>
                    Do NOT spend interview bandwidth on these competencies—evidence is already proven:
                  </Text>
                  {interviewPlan.low_priority_to_reverify.map((item, idx) => (
                    <View key={idx} style={styles.doNotItem}>
                      <Ionicons name="checkmark-done" size={14} color="#10B981" />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.doNotSkill}>{item.skill}</Text>
                        <Text style={styles.doNotReason}>{item.reason}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </ScrollView>
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#080B11',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
    backgroundColor: '#0F172A',
  },
  backBtn: {
    padding: 6,
    marginRight: 6,
  },
  headerTitleCol: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  headerSubtitle: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 2,
  },
  simHeaderBtn: {
    backgroundColor: '#2e1065',
    borderWidth: 1,
    borderColor: '#A855F7',
    padding: 8,
    borderRadius: 8,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#0F172A',
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  tabItem: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabItemActive: {
    borderBottomColor: '#06B6D4',
  },
  tabText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
  },
  tabTextActive: {
    color: '#38BDF8',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    padding: 20,
  },
  loadingText: {
    color: '#94A3B8',
    fontSize: 12,
    textAlign: 'center',
  },
  content: {
    flex: 1,
  },
  tabContent: {
    padding: 16,
    gap: 14,
  },
  passportBanner: {
    backgroundColor: '#082f4930',
    borderWidth: 1,
    borderColor: '#0284c750',
    borderRadius: 12,
    padding: 14,
    gap: 6,
  },
  passportBannerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  passportBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  passportBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#38BDF8',
    letterSpacing: 0.5,
  },
  versionText: {
    color: '#38BDF8',
    fontSize: 12,
    fontWeight: '800',
  },
  passportTargetRole: {
    color: '#E2E8F0',
    fontSize: 13,
    fontWeight: '700',
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  metricBox: {
    flex: 1,
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
  },
  metricVal: {
    fontSize: 18,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  metricLbl: {
    fontSize: 9,
    color: '#64748B',
    marginTop: 2,
    textAlign: 'center',
  },
  sectionCard: {
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 12,
    padding: 14,
    gap: 10,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  timelineItem: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  timelineBullet: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#06B6D4',
    marginTop: 4,
  },
  timelineContent: {
    flex: 1,
    gap: 2,
  },
  timelineHeaderRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  timelineVersion: {
    color: '#38BDF8',
    fontWeight: '800',
    fontSize: 11,
  },
  timelineAuthor: {
    color: '#94A3B8',
    fontSize: 10,
  },
  timelineDate: {
    color: '#64748B',
    fontSize: 9,
  },
  timelineSummary: {
    color: '#CBD5E1',
    fontSize: 11,
    lineHeight: 16,
  },
  expCard: {
    backgroundColor: '#131D33',
    padding: 10,
    borderRadius: 8,
    gap: 4,
  },
  expRole: {
    color: '#F8FAFC',
    fontWeight: '700',
    fontSize: 12,
  },
  expCompany: {
    color: '#94A3B8',
    fontSize: 11,
  },
  expSkillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginTop: 4,
  },
  expSkillPill: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  expSkillText: {
    color: '#94A3B8',
    fontSize: 9,
    fontWeight: '600',
  },
  infoBanner: {
    flexDirection: 'row',
    backgroundColor: '#082f4930',
    borderWidth: 1,
    borderColor: '#0284c740',
    borderRadius: 10,
    padding: 10,
    gap: 8,
    alignItems: 'center',
  },
  infoBannerText: {
    color: '#94A3B8',
    fontSize: 11,
    lineHeight: 16,
    flex: 1,
  },
  evidenceCard: {
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  evHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  evTitleCol: {
    flex: 1,
  },
  evSkillName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  evSourceTitle: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 1,
  },
  evScorePill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  evScoreText: {
    fontSize: 11,
    fontWeight: '800',
  },
  pillHigh: { backgroundColor: '#064e3b' },
  textHigh: { color: '#34D399' },
  pillMed: { backgroundColor: '#082f49' },
  textMed: { color: '#38BDF8' },
  pillLow: { backgroundColor: '#4c0519' },
  textLow: { color: '#FB7185' },
  quoteBox: {
    backgroundColor: '#131D33',
    padding: 8,
    borderRadius: 6,
    borderLeftWidth: 3,
    borderLeftColor: '#06B6D4',
  },
  quoteText: {
    color: '#CBD5E1',
    fontSize: 11,
    lineHeight: 16,
    fontStyle: 'italic',
  },
  evFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  classBadge: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  classBadgeText: {
    color: '#94A3B8',
    fontSize: 9,
    fontWeight: '700',
  },
  missingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  missingBadgeText: {
    color: '#F59E0B',
    fontSize: 9,
    fontWeight: '600',
  },
  lensHighlightBox: {
    backgroundColor: '#2e106530',
    borderWidth: 1,
    borderColor: '#A855F760',
    borderRadius: 12,
    padding: 14,
    gap: 8,
  },
  lensHighlightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  lensHighlightTitle: {
    color: '#E9D5FF',
    fontSize: 13,
    fontWeight: '700',
    flex: 1,
  },
  lensHighlightBody: {
    color: '#CBD5E1',
    fontSize: 11,
    lineHeight: 16,
  },
  penaltyRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  penaltyBadge: {
    backgroundColor: '#4c051940',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  penaltyText: {
    color: '#FB7185',
    fontSize: 10,
    fontWeight: '700',
  },
  recoverBadge: {
    backgroundColor: '#064e3b40',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  recoverText: {
    color: '#34D399',
    fontSize: 10,
    fontWeight: '700',
  },
  dualCardRow: {
    flexDirection: 'row',
    gap: 8,
  },
  halfCard: {
    flex: 1,
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    gap: 6,
  },
  cardColHeader: {
    fontSize: 11,
    fontWeight: '800',
    marginBottom: 4,
  },
  skillDiffRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  diffSkillName: {
    color: '#F1F5F9',
    fontSize: 11,
  },
  diffValue: {
    fontWeight: '700',
    fontSize: 11,
  },
  benchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  benchSkill: {
    width: 75,
    color: '#CBD5E1',
    fontSize: 11,
  },
  benchBarContainer: {
    flex: 1,
    height: 6,
    backgroundColor: '#1E293B',
    borderRadius: 3,
    overflow: 'hidden',
  },
  benchBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  benchDiffText: {
    width: 40,
    textAlign: 'right',
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '700',
  },
  launchSimBtn: {
    flexDirection: 'row',
    backgroundColor: '#06B6D4',
    borderRadius: 10,
    padding: 12,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  launchSimText: {
    color: '#080B11',
    fontWeight: '800',
    fontSize: 12,
  },
  cardExplainText: {
    color: '#94A3B8',
    fontSize: 11,
    lineHeight: 16,
  },
  capItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#064e3b20',
    padding: 8,
    borderRadius: 6,
  },
  capText: {
    color: '#34D399',
    fontSize: 11,
    fontWeight: '600',
    flex: 1,
  },
  analysisBox: {
    flexDirection: 'row',
    backgroundColor: '#082f4920',
    borderWidth: 1,
    borderColor: '#0284c740',
    borderRadius: 12,
    padding: 12,
    gap: 10,
  },
  analysisText: {
    color: '#CBD5E1',
    fontSize: 11,
    lineHeight: 16,
    flex: 1,
  },
  sectionSubHeading: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '700',
  },
  questionCard: {
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 12,
    padding: 12,
    gap: 6,
  },
  qHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  targetBadge: {
    backgroundColor: '#2e1065',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  targetBadgeText: {
    color: '#C084FC',
    fontSize: 10,
    fontWeight: '700',
  },
  priorityPill: {
    backgroundColor: '#4c0519',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  priorityPillText: {
    color: '#FB7185',
    fontSize: 9,
    fontWeight: '700',
  },
  questionMain: {
    color: '#F8FAFC',
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 17,
  },
  followUpText: {
    color: '#94A3B8',
    fontSize: 11,
    fontStyle: 'italic',
  },
  whyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1E293B',
    padding: 6,
    borderRadius: 6,
  },
  whyText: {
    color: '#C084FC',
    fontSize: 10,
    flex: 1,
  },
  doNotTitle: {
    color: '#10B981',
    fontSize: 12,
    fontWeight: '800',
  },
  doNotExplain: {
    color: '#64748B',
    fontSize: 10,
  },
  doNotItem: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: '#064e3b15',
    padding: 8,
    borderRadius: 6,
  },
  doNotSkill: {
    color: '#34D399',
    fontSize: 11,
    fontWeight: '700',
  },
  doNotReason: {
    color: '#CBD5E1',
    fontSize: 10,
    marginTop: 1,
  },
});
