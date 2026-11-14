import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { JobRole, RankedCandidate } from '../types';
import { MetricCard } from '../components/MetricCard';
import { CandidateCard } from '../components/CandidateCard';

interface DashboardScreenProps {
  currentRole: JobRole | null;
  candidates: RankedCandidate[];
  workspaceMode?: 'production' | 'demo';
  onSelectCandidate: (candidateId: string) => void;
  onOpenSimulator: (candidateId: string) => void;
  onNavigateTab: (tabKey: string) => void;
  onOpenDemoTour: () => void;
  onOpenAddCandidate?: () => void;
  onOpenAddJD?: () => void;
  onDeleteCandidate?: (candidateId: string) => void;
  onOpenWorkspace?: () => void;
  onClearSampleData?: () => void;
  onLoadDemoData?: () => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  currentRole,
  candidates,
  workspaceMode = 'production',
  onSelectCandidate,
  onOpenSimulator,
  onNavigateTab,
  onOpenDemoTour,
  onOpenAddCandidate,
  onOpenAddJD,
  onDeleteCandidate,
  onOpenWorkspace,
  onClearSampleData,
  onLoadDemoData,
}) => {
  const isProduction = workspaceMode === 'production';
  const suppressedCount = candidates.filter((c) => c.has_talent_lens_alert).length;
  const highEvidenceCount = candidates.filter((c) => c.evidence_strength >= 80).length;
  const avgMatch = candidates.length > 0
    ? Math.round(candidates.reduce((a, b) => a + b.overall_match, 0) / candidates.length)
    : 0;

  const elenaCandidate = candidates.find((c) => c.id === 'cand_elena');
  const suppressedCandidate = candidates.find((c) => c.has_talent_lens_alert) || elenaCandidate;

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Top Banner: Signature Talent Intelligence */}
      <View style={styles.heroBanner}>
        <View style={styles.heroTop}>
          <View style={styles.heroBadge}>
            <Ionicons name="sparkles" size={12} color="#C084FC" />
            <Text style={styles.heroBadgeText}>EVIDENCE-BASED RECRUITMENT</Text>
          </View>
          <TouchableOpacity style={styles.tourPill} onPress={onOpenDemoTour} activeOpacity={0.8}>
            <Ionicons name="flash" size={11} color="#38BDF8" />
            <Text style={styles.tourPillText}>Take Demo Tour</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.heroTitle}>
          {currentRole ? currentRole.title.split('(')[0].trim() : 'Recruiter Intelligence Dashboard'}
        </Text>
        <Text style={styles.heroSub}>
          Real-time candidate ranking powered by deep contextual NLP evidence graphs and Talent Lens de-averaging.
        </Text>
      </View>

      {/* Workspace Status & Data Management Bar */}
      <View style={[styles.workspaceBar, isProduction ? styles.wsBarProd : styles.wsBarDemo]}>
        <View style={styles.wsBarLeft}>
          <Ionicons
            name={isProduction ? 'shield-checkmark' : 'sparkles'}
            size={16}
            color={isProduction ? '#10B981' : '#C084FC'}
          />
          <View>
            <Text style={[styles.wsBarTitle, isProduction ? styles.wsBarTitleProd : styles.wsBarTitleDemo]}>
              {isProduction ? 'Production Workspace: Real Data' : 'Demo Benchmark Active (30 Profiles)'}
            </Text>
            <Text style={styles.wsBarSub}>
              {isProduction
                ? 'Zero fake data. Showing only real recruiter-ingested candidates.'
                : 'Sample dataset loaded for evaluation & demonstration.'}
            </Text>
          </View>
        </View>

        <View style={styles.wsBarRight}>
          {isProduction ? (
            <TouchableOpacity style={styles.wsBtnSwitch} onPress={onLoadDemoData} activeOpacity={0.8}>
              <Text style={styles.wsBtnSwitchText}>Load Demo Data</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.wsBtnClear} onPress={onClearSampleData} activeOpacity={0.8}>
              <Ionicons name="trash-outline" size={12} color="#F43F5E" />
              <Text style={styles.wsBtnClearText}>Clear Sample Data</Text>
            </TouchableOpacity>
          )}

          {onOpenWorkspace && (
            <TouchableOpacity style={styles.wsBtnManage} onPress={onOpenWorkspace} activeOpacity={0.8}>
              <Ionicons name="options-outline" size={13} color="#06B6D4" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Quick Ingestion & Requisition Action Bar */}
      <View style={styles.quickActionBar}>
        {onOpenAddCandidate && (
          <TouchableOpacity style={styles.quickActionBtnPrimary} onPress={onOpenAddCandidate} activeOpacity={0.8}>
            <Ionicons name="cloud-upload" size={15} color="#080B11" />
            <Text style={styles.quickActionTextPrimary}>+ Upload Resume (.pdf / .docx)</Text>
          </TouchableOpacity>
        )}

        {onOpenAddJD && (
          <TouchableOpacity style={styles.quickActionBtnSecondary} onPress={onOpenAddJD} activeOpacity={0.8}>
            <Ionicons name="document-attach" size={15} color="#38BDF8" />
            <Text style={styles.quickActionTextSecondary}>+ Upload JD Spec</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* KPI Cards Grid */}
      <View style={styles.metricsGrid}>
        <View style={styles.metricsRow}>
          <MetricCard
            label="Total Candidates"
            value={candidates.length}
            subtext="Multi-source verified"
            iconName="people"
            color="#06B6D4"
          />
          <MetricCard
            label="Average Match"
            value={`${avgMatch}%`}
            subtext="Across active JD criteria"
            iconName="pie-chart"
            color="#3B82F6"
          />
        </View>
        <View style={styles.metricsRow}>
          <MetricCard
            label="Suppressed Talent"
            value={suppressedCount}
            subtext="Action needed before rejection"
            iconName="alert-circle"
            color="#A855F7"
            badge="ALERT"
          />
          <MetricCard
            label="High Evidence Pool"
            value={highEvidenceCount}
            subtext="Score ≥ 80% strength"
            iconName="shield-checkmark"
            color="#10B981"
          />
        </View>
      </View>

      {/* Signature Alert Banner: Dynamically detects any rank-suppressed talent */}
      {suppressedCandidate && (
        <TouchableOpacity
          style={styles.suppressionCard}
          onPress={() => onSelectCandidate(suppressedCandidate.id)}
          activeOpacity={0.8}
        >
          <View style={styles.suppressionHeader}>
            <View style={styles.suppressionLeft}>
              <View style={styles.suppressionIcon}>
                <Ionicons name="warning" size={18} color="#F59E0B" />
              </View>
              <View>
                <Text style={styles.suppressionTitle}>Rank Suppression Detected</Text>
                <Text style={styles.suppressionCandidate}>
                  {suppressedCandidate.name} • Rank #{suppressedCandidate.rank} ({Math.round(suppressedCandidate.overall_match)}% Match)
                </Text>
              </View>
            </View>
            <View style={styles.inspectBtn}>
              <Text style={styles.inspectBtnText}>Inspect</Text>
              <Ionicons name="chevron-forward" size={12} color="#080B11" />
            </View>
          </View>

          <Text style={styles.suppressionBody}>
            {suppressedCandidate.name} has world-class core skills, but aggregate rank is pulled down by {suppressedCandidate.major_gap || 'unverified secondary criteria'}. In What-If simulator, verifying this gap unlocks high-tier rank advancement!
          </Text>

          <View style={styles.suppressionActionRow}>
            <TouchableOpacity
              style={styles.actionBtnSecondary}
              onPress={() => onNavigateTab('talent_lens')}
            >
              <Ionicons name="sparkles" size={12} color="#C084FC" />
              <Text style={styles.actionBtnSecondaryText}>View Talent Lens</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionBtnPrimary}
              onPress={() => onOpenSimulator(suppressedCandidate.id)}
            >
              <Ionicons name="flask" size={12} color="#080B11" />
              <Text style={styles.actionBtnPrimaryText}>Simulate Verification Impact</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      )}

      {/* Role Calibration Summary */}
      {currentRole && (
        <View style={styles.calibratedCard}>
          <View style={styles.calibratedHeader}>
            <View style={styles.calibratedTitleRow}>
              <Ionicons name="options" size={16} color="#06B6D4" />
              <Text style={styles.calibratedTitle}>Role Requirements Calibrated</Text>
            </View>
            <Text style={styles.calibratedCount}>{currentRole.requirements.length} Criteria</Text>
          </View>

          <View style={styles.reqChipsRow}>
            {currentRole.requirements.map((req) => (
              <View
                key={req.id}
                style={[
                  styles.reqChip,
                  req.category === 'REQUIRED' ? styles.reqChipRequired : styles.reqChipPref,
                ]}
              >
                <Text
                  style={[
                    styles.reqChipText,
                    req.category === 'REQUIRED' ? styles.reqChipTextRequired : styles.reqChipTextPref,
                  ]}
                >
                  {req.name} ({req.weight}x)
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Top Matching Candidates Section */}
      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>
          {candidates.length > 0 ? 'Top Matching Talent' : 'Candidate Pipeline'}
        </Text>
        {candidates.length > 0 && (
          <TouchableOpacity onPress={() => onNavigateTab('ranking')} activeOpacity={0.8}>
            <Text style={styles.seeAllText}>View All ({candidates.length}) →</Text>
          </TouchableOpacity>
        )}
      </View>

      {candidates.length > 0 ? (
        <View style={styles.candidateList}>
          {candidates.slice(0, 3).map((candidate) => (
            <CandidateCard
              key={candidate.id}
              candidate={candidate}
              onSelectCandidate={onSelectCandidate}
              onOpenSimulator={onOpenSimulator}
              onDeleteCandidate={onDeleteCandidate}
            />
          ))}
        </View>
      ) : (
        /* Executive Clean Slate Empty State */
        <View style={styles.cleanSlateCard}>
          <View style={styles.cleanSlateIconWrap}>
            <Ionicons name="document-text-outline" size={32} color="#06B6D4" />
          </View>
          <Text style={styles.cleanSlateTitle}>Clean Slate: Production Workspace</Text>
          <Text style={styles.cleanSlateDesc}>
            No sample data loaded. Ingest real candidate resumes using the multi-source NLP parser or create custom job requisitions to generate live rankings and evidence graphs.
          </Text>

          <View style={styles.cleanSlateActions}>
            {onOpenAddCandidate && (
              <TouchableOpacity
                style={styles.cleanSlatePrimaryBtn}
                onPress={onOpenAddCandidate}
                activeOpacity={0.8}
              >
                <Ionicons name="cloud-upload" size={14} color="#080B11" />
                <Text style={styles.cleanSlatePrimaryBtnText}>+ Upload Candidate Resume (.pdf, .docx)</Text>
              </TouchableOpacity>
            )}

            {onOpenAddJD && (
              <TouchableOpacity
                style={[styles.cleanSlateSecondaryBtn, { borderColor: '#38BDF8' }]}
                onPress={onOpenAddJD}
                activeOpacity={0.8}
              >
                <Ionicons name="document-attach" size={13} color="#38BDF8" />
                <Text style={[styles.cleanSlateSecondaryBtnText, { color: '#38BDF8' }]}>+ Upload Job Description (JD)</Text>
              </TouchableOpacity>
            )}

            {onLoadDemoData && (
              <TouchableOpacity
                style={styles.cleanSlateSecondaryBtn}
                onPress={onLoadDemoData}
                activeOpacity={0.8}
              >
                <Ionicons name="sparkles" size={13} color="#C084FC" />
                <Text style={styles.cleanSlateSecondaryBtnText}>Load 30 Sample Profiles (Demo Mode)</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  heroBanner: {
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2e1065',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 5,
  },
  heroBadgeText: {
    color: '#C084FC',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  tourPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#082f49',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
    borderWidth: 1,
    borderColor: '#0284C7',
  },
  tourPillText: {
    color: '#38BDF8',
    fontSize: 10,
    fontWeight: '700',
  },
  heroTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#F8FAFC',
    marginBottom: 6,
  },
  heroSub: {
    fontSize: 12,
    color: '#94A3B8',
    lineHeight: 18,
  },
  workspaceBar: {
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
  },
  wsBarProd: {
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  wsBarDemo: {
    backgroundColor: 'rgba(168, 85, 247, 0.08)',
    borderColor: 'rgba(168, 85, 247, 0.3)',
  },
  wsBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  wsBarTitle: {
    fontSize: 12,
    fontWeight: '800',
  },
  wsBarTitleProd: {
    color: '#10B981',
  },
  wsBarTitleDemo: {
    color: '#C084FC',
  },
  wsBarSub: {
    fontSize: 10,
    color: '#94A3B8',
    marginTop: 1,
  },
  wsBarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  wsBtnSwitch: {
    backgroundColor: 'rgba(168, 85, 247, 0.2)',
    borderWidth: 1,
    borderColor: '#A855F7',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
  },
  wsBtnSwitchText: {
    color: '#E9D5FF',
    fontSize: 10,
    fontWeight: '700',
  },
  wsBtnClear: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(244, 63, 94, 0.15)',
    borderWidth: 1,
    borderColor: '#F43F5E',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
  },
  wsBtnClearText: {
    color: '#F43F5E',
    fontSize: 10,
    fontWeight: '700',
  },
  wsBtnManage: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
  },
  quickActionBar: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  quickActionBtnPrimary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#06B6D4',
    paddingVertical: 10,
    borderRadius: 10,
  },
  quickActionTextPrimary: {
    color: '#080B11',
    fontWeight: '800',
    fontSize: 12,
  },
  quickActionBtnSecondary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    paddingVertical: 10,
    borderRadius: 10,
  },
  quickActionTextSecondary: {
    color: '#38BDF8',
    fontWeight: '700',
    fontSize: 12,
  },
  metricsGrid: {
    marginBottom: 14,
    gap: 8,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  suppressionCard: {
    backgroundColor: '#1c1917',
    borderWidth: 1,
    borderColor: '#F59E0B',
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
  },
  suppressionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  suppressionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  suppressionIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#451a03',
    justifyContent: 'center',
    alignItems: 'center',
  },
  suppressionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#F59E0B',
  },
  suppressionCandidate: {
    fontSize: 11,
    color: '#E2E8F0',
    marginTop: 2,
  },
  inspectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F59E0B',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 2,
  },
  inspectBtnText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#080B11',
  },
  suppressionBody: {
    fontSize: 11,
    color: '#CBD5E1',
    lineHeight: 16,
    marginBottom: 12,
  },
  suppressionActionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtnSecondary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: '#2e1065',
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#7e22ce',
  },
  actionBtnSecondaryText: {
    color: '#E9D5FF',
    fontSize: 10,
    fontWeight: '700',
  },
  actionBtnPrimary: {
    flex: 1.2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: '#F59E0B',
    paddingVertical: 7,
    borderRadius: 8,
  },
  actionBtnPrimaryText: {
    color: '#080B11',
    fontSize: 10,
    fontWeight: '800',
  },
  calibratedCard: {
    backgroundColor: '#0F172A',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#1E293B',
    padding: 14,
    marginBottom: 14,
  },
  calibratedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  calibratedTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  calibratedTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  calibratedCount: {
    fontSize: 11,
    color: '#38BDF8',
    fontWeight: '700',
  },
  reqChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  reqChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  reqChipRequired: {
    backgroundColor: '#082f49',
    borderWidth: 1,
    borderColor: '#0284C7',
  },
  reqChipPref: {
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
  },
  reqChipText: {
    fontSize: 10,
    fontWeight: '600',
  },
  reqChipTextRequired: {
    color: '#38BDF8',
  },
  reqChipTextPref: {
    color: '#94A3B8',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  seeAllText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#06B6D4',
  },
  candidateList: {
    marginBottom: 20,
  },
  cleanSlateCard: {
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 30,
  },
  cleanSlateIconWrap: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(6, 182, 212, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(6, 182, 212, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  cleanSlateTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#F8FAFC',
    marginBottom: 6,
    textAlign: 'center',
  },
  cleanSlateDesc: {
    fontSize: 12,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 20,
    maxWidth: 320,
  },
  cleanSlateActions: {
    width: '100%',
    gap: 10,
  },
  cleanSlatePrimaryBtn: {
    backgroundColor: '#06B6D4',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
  },
  cleanSlatePrimaryBtnText: {
    color: '#080B11',
    fontSize: 13,
    fontWeight: '800',
  },
  cleanSlateSecondaryBtn: {
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#A855F7',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
  },
  cleanSlateSecondaryBtnText: {
    color: '#E9D5FF',
    fontSize: 12,
    fontWeight: '700',
  },
});
