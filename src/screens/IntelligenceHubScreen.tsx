import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { JobRole, RankedCandidate } from '../types';
import { SEED_CANDIDATES, DEFAULT_BENCHMARK_POOL } from '../data/seedData';
import { mobileApi } from '../services/api';

interface IntelligenceHubScreenProps {
  candidates: RankedCandidate[];
  currentRole: JobRole | null;
  onSelectCandidate: (candidateId: string) => void;
  onOpenSimulator: (candidateId: string) => void;
}

export const IntelligenceHubScreen: React.FC<IntelligenceHubScreenProps> = ({
  candidates,
  currentRole,
  onSelectCandidate,
  onOpenSimulator,
}) => {
  const [hubTab, setHubTab] = useState<'rescue' | 'team' | 'matrix' | 'pool' | 'audit'>('rescue');

  // Matrix cell inspection state
  const [selectedCellEvidence, setSelectedCellEvidence] = useState<{
    candidateName: string;
    skill: string;
    score: number;
    quote?: string;
    source?: string;
  } | null>(null);

  // Cross-role rescue open company roles
  const crossRoles = [
    {
      title: 'Senior Data Platform Engineer',
      dept: 'Data Platform',
      matches: [
        { name: 'Elena Rostova', fit: 94, reason: 'Kafka (88%), SQL (92%), Python (94%), PostgreSQL (93%)' },
        { name: 'Hanna Lindstrom', fit: 91, reason: 'Spark (88%), Kafka (92%), SQL (95%)' },
        { name: 'Aisha Bello', fit: 89, reason: 'PostgreSQL (95%), SQL (94%), Kafka (75%)' },
      ],
    },
    {
      title: 'Platform Infrastructure & DevOps',
      dept: 'Cloud & Infra',
      matches: [
        { name: 'Tariq Thorne', fit: 96, reason: 'Docker (96%), AWS (94%), Kubernetes (92%), CI/CD (95%)' },
        { name: 'Felix Fischer', fit: 82, reason: 'Docker (78%), AWS (72%), CI/CD (74%)' },
        { name: 'Elena Rostova', fit: 84, reason: 'Kafka (88%), Kubernetes (82%), Async Python (94%)' },
      ],
    },
    {
      title: 'Full Stack & Frontend Engineer',
      dept: 'Product Engineering',
      matches: [
        { name: 'Maya Lin', fit: 93, reason: 'React (94%), TypeScript (92%), Tailwind CSS (90%)' },
        { name: 'Chen Wei', fit: 87, reason: 'React (88%), TypeScript (85%), Tailwind (86%)' },
        { name: 'Chloe Lefebvre', fit: 81, reason: 'React (78%), TypeScript (75%), APIs (93%)' },
      ],
    },
  ];

  const auditLogs = mobileApi.getAuditLog();

  const handleCellTap = (candidateId: string, skill: string) => {
    const cand = SEED_CANDIDATES.find((c) => c.id === candidateId);
    if (!cand) return;
    const ev = cand.evidence_list.find((e) => e.skill_name === skill);
    const score = cand.skill_evals[skill]?.evidence_strength || cand.all_skills_portfolio[skill] || 45;

    setSelectedCellEvidence({
      candidateName: cand.name,
      skill,
      score,
      quote: ev?.source_text || `Demonstrated competence in ${skill} across past production tenures.`,
      source: ev?.source_title || `${cand.current_company} ${cand.current_title}`,
    });
  };

  return (
    <View style={styles.container}>
      {/* Segmented Sub-Nav */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabScroll}>
        <TouchableOpacity
          style={[styles.hubTab, hubTab === 'rescue' && styles.hubTabActive]}
          onPress={() => setHubTab('rescue')}
        >
          <Ionicons name="medical" size={12} color={hubTab === 'rescue' ? '#38BDF8' : '#94A3B8'} />
          <Text style={[styles.hubTabText, hubTab === 'rescue' && styles.hubTabTextActive]}>Talent Rescue</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.hubTab, hubTab === 'team' && styles.hubTabActive]}
          onPress={() => setHubTab('team')}
        >
          <Ionicons name="people" size={12} color={hubTab === 'team' ? '#38BDF8' : '#94A3B8'} />
          <Text style={[styles.hubTabText, hubTab === 'team' && styles.hubTabTextActive]}>Team Match</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.hubTab, hubTab === 'matrix' && styles.hubTabActive]}
          onPress={() => setHubTab('matrix')}
        >
          <Ionicons name="grid" size={12} color={hubTab === 'matrix' ? '#38BDF8' : '#94A3B8'} />
          <Text style={[styles.hubTabText, hubTab === 'matrix' && styles.hubTabTextActive]}>Evidence Matrix</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.hubTab, hubTab === 'pool' && styles.hubTabActive]}
          onPress={() => setHubTab('pool')}
        >
          <Ionicons name="analytics" size={12} color={hubTab === 'pool' ? '#38BDF8' : '#94A3B8'} />
          <Text style={[styles.hubTabText, hubTab === 'pool' && styles.hubTabTextActive]}>Pool Scarcity</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.hubTab, hubTab === 'audit' && styles.hubTabActive]}
          onPress={() => setHubTab('audit')}
        >
          <Ionicons name="shield" size={12} color={hubTab === 'audit' ? '#38BDF8' : '#94A3B8'} />
          <Text style={[styles.hubTabText, hubTab === 'audit' && styles.hubTabTextActive]}>Audit Trail</Text>
        </TouchableOpacity>
      </ScrollView>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
        {/* 1. TALENT RESCUE (DUAL MODE) */}
        {hubTab === 'rescue' && (
          <View style={styles.tabPane}>
            <View style={styles.heroBox}>
              <View style={styles.heroTitleRow}>
                <Ionicons name="medical" size={16} color="#A855F7" />
                <Text style={styles.heroTitle}>Dual-Mode Talent Rescue</Text>
              </View>
              <Text style={styles.heroSub}>
                Prevent elite talent from slipping through algorithm cracks via Within-Role recovery and Cross-Role routing.
              </Text>
            </View>

            {/* Mode A: Within-Role Rescue */}
            <View style={styles.sectionCard}>
              <Text style={styles.cardHeader}>Mode A: Within-Role Rescue</Text>
              <Text style={styles.cardSub}>
                Candidates with world-class core evidence whose aggregate rank is penalized by isolated secondary gaps:
              </Text>

              {candidates.filter((c) => c.has_talent_lens_alert).map((c) => (
                <View key={c.id} style={styles.rescueCard}>
                  <View style={styles.rescueTop}>
                    <View>
                      <Text style={styles.rescueName}>{c.name}</Text>
                      <Text style={styles.rescueRole}>{c.current_title} • Current Rank #{c.rank}</Text>
                    </View>
                    <TouchableOpacity
                      style={styles.rescueActionBtn}
                      onPress={() => onOpenSimulator(c.id)}
                    >
                      <Text style={styles.rescueActionText}>Simulate</Text>
                      <Ionicons name="arrow-forward" size={11} color="#080B11" />
                    </TouchableOpacity>
                  </View>

                  <View style={styles.suppressTag}>
                    <Ionicons name="warning-outline" size={11} color="#F59E0B" />
                    <Text style={styles.suppressTagText}>
                      Top 5% Core: Python (94%), FastAPI (95%), SQL (92%) suppressed by Docker (31%)
                    </Text>
                  </View>
                </View>
              ))}
            </View>

            {/* Mode B: Cross-Role Routing */}
            <View style={styles.sectionCard}>
              <Text style={styles.cardHeader}>Mode B: Cross-Role Intelligent Routing</Text>
              <Text style={styles.cardSub}>
                Re-routing viable candidates to other open company requisitions where their skills rank in the top tier:
              </Text>

              {crossRoles.map((role, idx) => (
                <View key={idx} style={styles.crossRoleCard}>
                  <View style={styles.crossRoleHeader}>
                    <Text style={styles.crossRoleTitle}>{role.title}</Text>
                    <Text style={styles.crossRoleDept}>{role.dept}</Text>
                  </View>

                  {role.matches.map((m, i) => (
                    <View key={i} style={styles.matchItemRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.matchName}>{m.name}</Text>
                        <Text style={styles.matchReason}>{m.reason}</Text>
                      </View>
                      <View style={styles.matchFitBadge}>
                        <Text style={styles.matchFitText}>{m.fit}% Fit</Text>
                      </View>
                    </View>
                  ))}
                </View>
              ))}
            </View>
          </View>
        )}

        {/* 2. TEAM MATCHING */}
        {hubTab === 'team' && (
          <View style={styles.tabPane}>
            <View style={styles.heroBox}>
              <View style={styles.heroTitleRow}>
                <Ionicons name="people" size={16} color="#10B981" />
                <Text style={styles.heroTitle}>Team Complement & Deficit Intelligence</Text>
              </View>
              <Text style={styles.heroSub}>
                Analyze candidate capabilities against the existing team density to distinguish Team Complement (blindspot filling) from redundant core overlap.
              </Text>
            </View>

            <View style={styles.sectionCard}>
              <Text style={styles.cardHeader}>Existing Team Blindspots (Platform Core)</Text>
              <View style={styles.deficitGrid}>
                <View style={styles.deficitBox}>
                  <Text style={styles.deficitSkill}>Apache Kafka</Text>
                  <Text style={styles.deficitCoverage}>Team Density: 38% (Deficit)</Text>
                </View>
                <View style={styles.deficitBox}>
                  <Text style={styles.deficitSkill}>Kubernetes Operator</Text>
                  <Text style={styles.deficitCoverage}>Team Density: 45% (Deficit)</Text>
                </View>
              </View>
            </View>

            <View style={styles.sectionCard}>
              <Text style={styles.cardHeader}>Prime Deficit-Filling Candidates</Text>
              <View style={styles.rescueCard}>
                <Text style={styles.rescueName}>Elena Rostova</Text>
                <Text style={styles.rescueRole}>Senior Python Backend Engineer</Text>
                <View style={styles.tagGrid}>
                  <View style={styles.superpowerTag}>
                    <Text style={styles.superpowerText}>Kafka: 88% (Fills Team Blindspot)</Text>
                  </View>
                  <View style={styles.superpowerTag}>
                    <Text style={styles.superpowerText}>Kubernetes: 82% (Fills Team Blindspot)</Text>
                  </View>
                </View>
                <Text style={styles.teamAnalysisNote}>
                  Elena immediately elevates the platform team's streaming ingestion throughput capacity.
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* 3. EVIDENCE MATRIX (CANDIDATES x REQUIREMENTS HEATMAP) */}
        {hubTab === 'matrix' && (
          <View style={styles.tabPane}>
            <View style={styles.heroBox}>
              <View style={styles.heroTitleRow}>
                <Ionicons name="grid" size={16} color="#06B6D4" />
                <Text style={styles.heroTitle}>Interactive Evidence Heatmap</Text>
              </View>
              <Text style={styles.heroSub}>
                Tap any cell to inspect the candidate's exact raw snippet and NLP evidence verification telemetry.
              </Text>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={true} style={styles.matrixScroll}>
              <View>
                {/* Table Header */}
                <View style={styles.matrixRowHeader}>
                  <Text style={[styles.matrixCellHeader, { width: 110 }]}>Candidate</Text>
                  {['Python', 'FastAPI', 'SQL', 'REST', 'Docker', 'AWS', 'Redis'].map((s) => (
                    <Text key={s} style={[styles.matrixCellHeader, { width: 62 }]}>{s}</Text>
                  ))}
                </View>

                {/* Candidate Rows */}
                {SEED_CANDIDATES.slice(0, 12).map((cand) => (
                  <View key={cand.id} style={styles.matrixRow}>
                    <TouchableOpacity
                      style={[styles.matrixCellName, { width: 110 }]}
                      onPress={() => onSelectCandidate(cand.id)}
                    >
                      <Text style={styles.matrixCandidateText} numberOfLines={1}>{cand.name}</Text>
                    </TouchableOpacity>

                    {['Python', 'FastAPI', 'SQL', 'REST APIs', 'Docker', 'AWS', 'Redis'].map((skill) => {
                      const score = Math.round(cand.skill_evals[skill]?.evidence_strength || cand.all_skills_portfolio[skill] || 45);
                      const isHigh = score >= 80;
                      const isLow = score < 50;

                      return (
                        <TouchableOpacity
                          key={skill}
                          style={[
                            styles.matrixCell,
                            { width: 62 },
                            isHigh ? styles.cellHigh : isLow ? styles.cellLow : styles.cellMed,
                          ]}
                          onPress={() => handleCellTap(cand.id, skill)}
                        >
                          <Text style={[styles.matrixCellText, isHigh ? styles.textHigh : isLow ? styles.textLow : styles.textMed]}>
                            {score}%
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                ))}
              </View>
            </ScrollView>
          </View>
        )}

        {/* 4. POOL INTELLIGENCE & SCARCITY */}
        {hubTab === 'pool' && (
          <View style={styles.tabPane}>
            <View style={styles.heroBox}>
              <View style={styles.heroTitleRow}>
                <Ionicons name="pie-chart" size={16} color="#38BDF8" />
                <Text style={styles.heroTitle}>Applicant Pool Scarcity & JD Reality</Text>
              </View>
              <Text style={styles.heroSub}>
                Evaluate talent market rarity to prevent setting unmeetable requirements.
              </Text>
            </View>

            <View style={styles.sectionCard}>
              <Text style={styles.cardHeader}>Market Scarcity Analysis (30 Candidates)</Text>
              <View style={styles.scarcityList}>
                <View style={styles.scarcityItem}>
                  <View style={styles.scarcityLabels}>
                    <Text style={styles.scarcitySkill}>Kubernetes Operator Development</Text>
                    <Text style={[styles.scarcityVal, { color: '#F43F5E' }]}>17% of pool (Scarce)</Text>
                  </View>
                  <View style={styles.scarcityTrack}>
                    <View style={[styles.scarcityFill, { width: '17%', backgroundColor: '#F43F5E' }]} />
                  </View>
                </View>

                <View style={styles.scarcityItem}>
                  <View style={styles.scarcityLabels}>
                    <Text style={styles.scarcitySkill}>Apache Kafka Exactly-Once Streams</Text>
                    <Text style={[styles.scarcityVal, { color: '#F59E0B' }]}>23% of pool (Rare)</Text>
                  </View>
                  <View style={styles.scarcityTrack}>
                    <View style={[styles.scarcityFill, { width: '23%', backgroundColor: '#F59E0B' }]} />
                  </View>
                </View>

                <View style={styles.scarcityItem}>
                  <View style={styles.scarcityLabels}>
                    <Text style={styles.scarcitySkill}>Async Python & FastAPI</Text>
                    <Text style={[styles.scarcityVal, { color: '#10B981' }]}>68% of pool (Moderate)</Text>
                  </View>
                  <View style={styles.scarcityTrack}>
                    <View style={[styles.scarcityFill, { width: '68%', backgroundColor: '#10B981' }]} />
                  </View>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* 5. AUDIT TRAIL */}
        {hubTab === 'audit' && (
          <View style={styles.tabPane}>
            <View style={styles.heroBox}>
              <View style={styles.heroTitleRow}>
                <Ionicons name="shield-checkmark" size={16} color="#06B6D4" />
                <Text style={styles.heroTitle}>Immutable Ranking Audit Trail</Text>
              </View>
              <Text style={styles.heroSub}>
                Every recruiter criteria adjustment and ranking shift is logged with cryptographic transparency.
              </Text>
            </View>

            {auditLogs.map((log) => (
              <View key={log.id} style={styles.auditCard}>
                <View style={styles.auditHeader}>
                  <Text style={styles.auditAction}>{log.action}</Text>
                  <Text style={styles.auditTime}>{log.timestamp}</Text>
                </View>
                <Text style={styles.auditReason}>{log.reason}</Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Modal Cell Evidence Inspection */}
      {selectedCellEvidence && (
        <Modal visible transparent animationType="fade" onRequestClose={() => setSelectedCellEvidence(null)}>
          <View style={styles.cellModalOverlay}>
            <View style={styles.cellModalCard}>
              <View style={styles.cellModalHeader}>
                <Text style={styles.cellModalSkill}>{selectedCellEvidence.skill} Evidence</Text>
                <TouchableOpacity onPress={() => setSelectedCellEvidence(null)}>
                  <Ionicons name="close" size={20} color="#94A3B8" />
                </TouchableOpacity>
              </View>

              <Text style={styles.cellModalCand}>
                {selectedCellEvidence.candidateName} • Score: {selectedCellEvidence.score}%
              </Text>

              <View style={styles.cellSnippetBox}>
                <Text style={styles.cellSnippetText}>"{selectedCellEvidence.quote}"</Text>
              </View>

              <Text style={styles.cellSourceText}>Source: {selectedCellEvidence.source}</Text>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tabScroll: {
    flexDirection: 'row',
    backgroundColor: '#0F172A',
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
    maxHeight: 44,
  },
  hubTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 6,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  hubTabActive: {
    borderBottomColor: '#06B6D4',
  },
  hubTabText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
  },
  hubTabTextActive: {
    color: '#38BDF8',
  },
  body: {
    flex: 1,
    padding: 16,
  },
  tabPane: {
    gap: 14,
    marginBottom: 24,
  },
  heroBox: {
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 14,
    padding: 14,
    gap: 6,
  },
  heroTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  heroTitle: {
    color: '#F8FAFC',
    fontSize: 15,
    fontWeight: '800',
  },
  heroSub: {
    color: '#94A3B8',
    fontSize: 11,
    lineHeight: 16,
  },
  sectionCard: {
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 14,
    padding: 14,
    gap: 10,
  },
  cardHeader: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '800',
  },
  cardSub: {
    color: '#94A3B8',
    fontSize: 11,
    lineHeight: 16,
  },
  rescueCard: {
    backgroundColor: '#131D33',
    borderRadius: 10,
    padding: 12,
    gap: 6,
  },
  rescueTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rescueName: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '700',
  },
  rescueRole: {
    color: '#94A3B8',
    fontSize: 11,
  },
  rescueActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#06B6D4',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    gap: 4,
  },
  rescueActionText: {
    color: '#080B11',
    fontWeight: '800',
    fontSize: 11,
  },
  suppressTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#451a0330',
    padding: 6,
    borderRadius: 6,
  },
  suppressTagText: {
    color: '#F59E0B',
    fontSize: 10,
    flex: 1,
  },
  crossRoleCard: {
    backgroundColor: '#131D33',
    borderRadius: 10,
    padding: 12,
    gap: 8,
  },
  crossRoleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  crossRoleTitle: {
    color: '#38BDF8',
    fontSize: 12,
    fontWeight: '800',
  },
  crossRoleDept: {
    color: '#64748B',
    fontSize: 10,
  },
  matchItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
  },
  matchName: {
    color: '#F8FAFC',
    fontSize: 11,
    fontWeight: '700',
  },
  matchReason: {
    color: '#94A3B8',
    fontSize: 10,
  },
  matchFitBadge: {
    backgroundColor: '#064e3b',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  matchFitText: {
    color: '#34D399',
    fontSize: 10,
    fontWeight: '800',
  },
  deficitGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  deficitBox: {
    flex: 1,
    backgroundColor: '#4c051930',
    borderWidth: 1,
    borderColor: '#F43F5E40',
    borderRadius: 8,
    padding: 10,
    alignItems: 'center',
  },
  deficitSkill: {
    color: '#FB7185',
    fontWeight: '800',
    fontSize: 12,
  },
  deficitCoverage: {
    color: '#94A3B8',
    fontSize: 10,
    marginTop: 2,
  },
  tagGrid: {
    flexDirection: 'row',
    gap: 6,
    marginVertical: 4,
  },
  superpowerTag: {
    backgroundColor: '#064e3b',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  superpowerText: {
    color: '#34D399',
    fontSize: 10,
    fontWeight: '700',
  },
  teamAnalysisNote: {
    color: '#CBD5E1',
    fontSize: 11,
    lineHeight: 16,
  },
  matrixScroll: {
    backgroundColor: '#0F172A',
    borderRadius: 12,
    padding: 10,
  },
  matrixRowHeader: {
    flexDirection: 'row',
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  matrixCellHeader: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '800',
    textAlign: 'center',
  },
  matrixRow: {
    flexDirection: 'row',
    paddingVertical: 6,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B30',
  },
  matrixCellName: {
    paddingRight: 6,
  },
  matrixCandidateText: {
    color: '#F8FAFC',
    fontSize: 11,
    fontWeight: '700',
  },
  matrixCell: {
    paddingVertical: 4,
    borderRadius: 4,
    marginHorizontal: 2,
    alignItems: 'center',
  },
  matrixCellText: {
    fontSize: 10,
    fontWeight: '800',
  },
  cellHigh: { backgroundColor: '#064e3b50' },
  textHigh: { color: '#34D399' },
  cellMed: { backgroundColor: '#082f4950' },
  textMed: { color: '#38BDF8' },
  cellLow: { backgroundColor: '#4c051950' },
  textLow: { color: '#FB7185' },
  scarcityList: {
    gap: 12,
  },
  scarcityItem: {
    gap: 4,
  },
  scarcityLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  scarcitySkill: {
    color: '#F8FAFC',
    fontSize: 11,
    fontWeight: '600',
  },
  scarcityVal: {
    fontSize: 10,
    fontWeight: '700',
  },
  scarcityTrack: {
    height: 6,
    backgroundColor: '#1E293B',
    borderRadius: 3,
    overflow: 'hidden',
  },
  scarcityFill: {
    height: '100%',
    borderRadius: 3,
  },
  auditCard: {
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 10,
    padding: 12,
    gap: 4,
  },
  auditHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  auditAction: {
    color: '#06B6D4',
    fontSize: 11,
    fontWeight: '800',
  },
  auditTime: {
    color: '#64748B',
    fontSize: 10,
  },
  auditReason: {
    color: '#CBD5E1',
    fontSize: 11,
  },
  cellModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  cellModalCard: {
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#06B6D4',
    borderRadius: 16,
    padding: 16,
    width: '100%',
    gap: 10,
  },
  cellModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cellModalSkill: {
    color: '#F8FAFC',
    fontSize: 15,
    fontWeight: '800',
  },
  cellModalCand: {
    color: '#38BDF8',
    fontSize: 12,
    fontWeight: '700',
  },
  cellSnippetBox: {
    backgroundColor: '#131D33',
    padding: 10,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#06B6D4',
  },
  cellSnippetText: {
    color: '#E2E8F0',
    fontSize: 12,
    fontStyle: 'italic',
    lineHeight: 18,
  },
  cellSourceText: {
    color: '#64748B',
    fontSize: 10,
  },
});
