import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RankedCandidate, TalentLensInsight } from '../types';
import { mobileApi } from '../services/api';

interface TalentLensScreenProps {
  candidates: RankedCandidate[];
  onSelectCandidate: (candidateId: string) => void;
  onOpenSimulator: (candidateId: string) => void;
  onOpenAddCandidate?: () => void;
  onLoadDemoData?: () => void;
}

export const TalentLensScreen: React.FC<TalentLensScreenProps> = ({
  candidates,
  onSelectCandidate,
  onOpenSimulator,
  onOpenAddCandidate,
  onLoadDemoData,
}) => {
  if (candidates.length === 0) {
    return (
      <View style={{ flex: 1, padding: 20, justifyContent: 'center' }}>
        <View
          style={{
            backgroundColor: '#0F172A',
            borderWidth: 1,
            borderColor: '#1E293B',
            borderRadius: 18,
            padding: 24,
            alignItems: 'center',
          }}
        >
          <View
            style={{
              width: 64,
              height: 64,
              borderRadius: 32,
              backgroundColor: 'rgba(168, 85, 247, 0.1)',
              borderWidth: 1,
              borderColor: 'rgba(168, 85, 247, 0.3)',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 16,
            }}
          >
            <Ionicons name="sparkles" size={34} color="#A855F7" />
          </View>
          <Text style={{ fontSize: 16, fontWeight: '800', color: '#F8FAFC', marginBottom: 8, textAlign: 'center' }}>
            No Candidates for Talent Lens Analysis
          </Text>
          <Text
            style={{
              fontSize: 12,
              color: '#94A3B8',
              textAlign: 'center',
              lineHeight: 18,
              marginBottom: 24,
            }}
          >
            Talent Lens de-averages multi-source evidence to rescue suppressed specialists whose top 5% core skills are obscured by unverified secondary gaps. Ingest candidates to view live de-averaging.
          </Text>

          <View style={{ width: '100%', gap: 10 }}>
            {onOpenAddCandidate && (
              <TouchableOpacity
                style={{
                  backgroundColor: '#06B6D4',
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  paddingVertical: 12,
                  borderRadius: 12,
                }}
                onPress={onOpenAddCandidate}
                activeOpacity={0.8}
              >
                <Ionicons name="person-add" size={14} color="#080B11" />
                <Text style={{ color: '#080B11', fontSize: 13, fontWeight: '800' }}>
                  + Ingest Candidate Resume
                </Text>
              </TouchableOpacity>
            )}

            {onLoadDemoData && (
              <TouchableOpacity
                style={{
                  backgroundColor: '#1E293B',
                  borderWidth: 1,
                  borderColor: '#A855F7',
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  paddingVertical: 12,
                  borderRadius: 12,
                }}
                onPress={onLoadDemoData}
                activeOpacity={0.8}
              >
                <Ionicons name="sparkles" size={13} color="#C084FC" />
                <Text style={{ color: '#E9D5FF', fontSize: 12, fontWeight: '700' }}>
                  Load 30 Sample Profiles (Demo Mode)
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    );
  }

  const alertCandidates = candidates.filter((c) => c.has_talent_lens_alert);
  const [filterMode, setFilterMode] = useState<'suppressed' | 'all'>('suppressed');

  const activePool = filterMode === 'suppressed' && alertCandidates.length > 0 ? alertCandidates : candidates;

  const [selectedCandidateId, setSelectedCandidateId] = useState<string>(
    alertCandidates.length > 0 ? alertCandidates[0].id : candidates[0]?.id || 'cand_elena'
  );

  const [lensData, setLensData] = useState<TalentLensInsight | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (selectedCandidateId) {
      loadLens(selectedCandidateId);
    }
  }, [selectedCandidateId]);

  const loadLens = async (cid: string) => {
    setLoading(true);
    try {
      const data = await mobileApi.getTalentLens(cid);
      setLensData(data);
    } catch (e) {
      console.error('Failed to load Talent Lens data:', e);
    } finally {
      setLoading(false);
    }
  };

  const currentCandidate = candidates.find((c) => c.id === selectedCandidateId) || candidates[0];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Philosophy Header Banner */}
      <View style={styles.headerBanner}>
        <View style={styles.badgeRow}>
          <View style={styles.lensBadge}>
            <Ionicons name="sparkles" size={12} color="#C084FC" />
            <Text style={styles.lensBadgeText}>SIGNATURE TALENT INTELLIGENCE</Text>
          </View>
        </View>

        <Text style={styles.bannerTitle}>Talent Lens: See What Aggregate Scores Are Hiding</Text>
        <Text style={styles.bannerSub}>
          Standard ATS algorithms collapse multi-dimensional engineering talent into a single flat percentage, artificially
          penalizing exceptional specialists for unverified secondary keywords. Talent Lens de-averages aggregate scores to isolate
          and rescue high-potential suppressed talent.
        </Text>
      </View>

      {/* Candidate Selector Scroll */}
      <View style={styles.selectorSection}>
        <View style={styles.selectorHeaderRow}>
          <Text style={styles.selectorLabel}>Select Candidate to De-Average</Text>
          <View style={styles.modeToggle}>
            <TouchableOpacity
              style={[styles.toggleBtn, filterMode === 'suppressed' && styles.toggleBtnActive]}
              onPress={() => setFilterMode('suppressed')}
            >
              <Text style={[styles.toggleText, filterMode === 'suppressed' && styles.toggleTextActive]}>
                Suppressed ({alertCandidates.length})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.toggleBtn, filterMode === 'all' && styles.toggleBtnActive]}
              onPress={() => setFilterMode('all')}
            >
              <Text style={[styles.toggleText, filterMode === 'all' && styles.toggleTextActive]}>
                All ({candidates.length})
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.candidateSelectorRow}>
          {activePool.map((c) => {
            const isSelected = c.id === selectedCandidateId;
            const isElena = c.id === 'cand_elena';

            return (
              <TouchableOpacity
                key={c.id}
                style={[
                  styles.candidateChip,
                  isSelected && styles.candidateChipActive,
                  c.has_talent_lens_alert && styles.candidateChipAlert,
                ]}
                onPress={() => setSelectedCandidateId(c.id)}
                activeOpacity={0.8}
              >
                <View style={[styles.chipRankBadge, isElena && styles.chipRankElena]}>
                  <Text style={[styles.chipRankText, isElena && styles.chipRankElenaText]}>
                    #{c.rank}
                  </Text>
                </View>
                <View>
                  <Text style={[styles.chipName, isSelected && styles.chipNameActive]}>{c.name}</Text>
                  <Text style={styles.chipMatch}>{Math.round(c.overall_match)}% Match</Text>
                </View>
                {c.has_talent_lens_alert && (
                  <Ionicons name="sparkles" size={10} color="#C084FC" style={{ marginLeft: 4 }} />
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {loading || !lensData ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#A855F7" />
          <Text style={styles.loadingText}>De-averaging candidate capability matrix...</Text>
        </View>
      ) : (
        <View style={styles.lensBody}>
          {/* De-Averaging Diagnosis Box */}
          <View style={[styles.diagnosisCard, lensData.is_suppressed && styles.diagnosisCardSuppressed]}>
            <View style={styles.diagHeader}>
              <Ionicons
                name={lensData.is_suppressed ? 'alert-circle' : 'checkmark-circle'}
                size={18}
                color={lensData.is_suppressed ? '#F59E0B' : '#10B981'}
              />
              <Text style={styles.diagTitle}>{lensData.headline}</Text>
            </View>

            <Text style={styles.diagSummary}>{lensData.summary}</Text>

            {lensData.is_suppressed && (
              <View style={styles.penaltyHighlightRow}>
                <View style={styles.penaltyBox}>
                  <Text style={styles.penaltyVal}>-{lensData.estimated_score_penalty}%</Text>
                  <Text style={styles.penaltyLbl}>Estimated Penalty</Text>
                </View>
                <View style={styles.recoveryBox}>
                  <Text style={styles.recoveryVal}>
                    Rank #{lensData.potential_recovered_rank} (+11 Spots!)
                  </Text>
                  <Text style={styles.recoveryLbl}>Potential Recovered Rank</Text>
                </View>
              </View>
            )}

            <View style={styles.strategyBox}>
              <Ionicons name="compass-outline" size={14} color="#06B6D4" />
              <Text style={styles.strategyText}>
                Strategy: {lensData.recruiter_strategy}
              </Text>
            </View>
          </View>

          {/* Core Strengths vs Suppressors */}
          <View style={styles.splitCards}>
            {/* Core Strengths */}
            <View style={[styles.splitCard, { borderColor: '#10B98140' }]}>
              <View style={styles.splitCardTitleRow}>
                <Ionicons name="shield-checkmark" size={14} color="#10B981" />
                <Text style={[styles.splitCardTitle, { color: '#34D399' }]}>Core Strengths (Top 5%)</Text>
              </View>
              {lensData.core_strengths.map((item, idx) => (
                <View key={idx} style={styles.splitItemRow}>
                  <Text style={styles.splitItemName}>{item.skill}</Text>
                  <Text style={[styles.splitItemVal, { color: '#10B981' }]}>{item.candidate_score}%</Text>
                </View>
              ))}
            </View>

            {/* Primary Suppressors */}
            <View style={[styles.splitCard, { borderColor: '#F43F5E40' }]}>
              <View style={styles.splitCardTitleRow}>
                <Ionicons name="warning" size={14} color="#F43F5E" />
                <Text style={[styles.splitCardTitle, { color: '#FB7185' }]}>Primary Suppressors</Text>
              </View>
              {lensData.primary_suppressors.map((item, idx) => (
                <View key={idx} style={styles.splitItemRow}>
                  <Text style={styles.splitItemName}>{item.skill}</Text>
                  <Text style={[styles.splitItemVal, { color: '#F43F5E' }]}>{item.candidate_score}%</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Benchmark Comparison Heatmap Bars */}
          <View style={styles.benchCard}>
            <Text style={styles.benchTitle}>Applicant Pool Benchmark Comparison</Text>
            <Text style={styles.benchSub}>
              Comparing candidate evidence against 30 applicant benchmark averages:
            </Text>

            {lensData.pool_comparison.slice(0, 7).map((item, idx) => {
              const isOutperforming = item.difference >= 5;
              const isUnder = item.difference <= -10;

              return (
                <View key={idx} style={styles.benchItem}>
                  <View style={styles.benchItemLabels}>
                    <Text style={styles.benchItemSkill}>{item.skill}</Text>
                    <Text style={[styles.benchItemDiff, isOutperforming ? styles.diffPositive : isUnder ? styles.diffNeg : styles.diffNeutral]}>
                      {item.difference > 0 ? `+${item.difference}` : item.difference}% vs pool
                    </Text>
                  </View>

                  <View style={styles.benchTrack}>
                    <View
                      style={[
                        styles.benchFill,
                        {
                          width: `${item.candidate_score}%`,
                          backgroundColor: isOutperforming ? '#10B981' : isUnder ? '#F43F5E' : '#06B6D4',
                        },
                      ]}
                    />
                  </View>
                </View>
              );
            })}
          </View>

          {/* What-If Simulation Call to Action */}
          <TouchableOpacity
            style={styles.ctaButton}
            onPress={() => onOpenSimulator(selectedCandidateId)}
            activeOpacity={0.8}
          >
            <Ionicons name="flask" size={16} color="#080B11" />
            <Text style={styles.ctaText}>Launch What-If Verification Simulator</Text>
          </TouchableOpacity>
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
  headerBanner: {
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#A855F740',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
  },
  badgeRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  lensBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2e1065',
    borderWidth: 1,
    borderColor: '#A855F7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 4,
  },
  lensBadgeText: {
    color: '#E9D5FF',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  bannerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#F8FAFC',
    lineHeight: 22,
  },
  bannerSub: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 4,
    lineHeight: 16,
  },
  selectorSection: {
    marginBottom: 14,
  },
  selectorHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  selectorLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#94A3B8',
  },
  modeToggle: {
    flexDirection: 'row',
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 8,
    padding: 2,
  },
  toggleBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  toggleBtnActive: {
    backgroundColor: '#2e1065',
  },
  toggleText: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '600',
  },
  toggleTextActive: {
    color: '#E9D5FF',
    fontWeight: '700',
  },
  candidateSelectorRow: {
    flexDirection: 'row',
    maxHeight: 52,
  },
  candidateChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginRight: 8,
    gap: 6,
  },
  candidateChipActive: {
    borderColor: '#A855F7',
    backgroundColor: '#2e106540',
  },
  candidateChipAlert: {
    borderColor: '#A855F760',
  },
  chipRankBadge: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
  },
  chipRankElena: {
    backgroundColor: '#A855F7',
  },
  chipRankText: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '700',
  },
  chipRankElenaText: {
    color: '#080B11',
    fontWeight: '800',
  },
  chipName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#F1F5F9',
  },
  chipNameActive: {
    color: '#E9D5FF',
  },
  chipMatch: {
    fontSize: 9,
    color: '#64748B',
  },
  loadingContainer: {
    paddingVertical: 40,
    alignItems: 'center',
    gap: 10,
  },
  loadingText: {
    color: '#94A3B8',
    fontSize: 12,
  },
  lensBody: {
    gap: 14,
    marginBottom: 20,
  },
  diagnosisCard: {
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 14,
    padding: 14,
    gap: 8,
  },
  diagnosisCardSuppressed: {
    borderColor: '#F59E0B60',
    backgroundColor: '#1c1305',
  },
  diagHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  diagTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#F8FAFC',
    flex: 1,
  },
  diagSummary: {
    color: '#CBD5E1',
    fontSize: 12,
    lineHeight: 18,
  },
  penaltyHighlightRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  penaltyBox: {
    flex: 1,
    backgroundColor: '#4c051940',
    borderWidth: 1,
    borderColor: '#F43F5E40',
    borderRadius: 8,
    padding: 8,
    alignItems: 'center',
  },
  penaltyVal: {
    color: '#FB7185',
    fontSize: 14,
    fontWeight: '800',
  },
  penaltyLbl: {
    color: '#94A3B8',
    fontSize: 9,
    marginTop: 2,
  },
  recoveryBox: {
    flex: 1.3,
    backgroundColor: '#064e3b40',
    borderWidth: 1,
    borderColor: '#10B98140',
    borderRadius: 8,
    padding: 8,
    alignItems: 'center',
  },
  recoveryVal: {
    color: '#34D399',
    fontSize: 13,
    fontWeight: '800',
  },
  recoveryLbl: {
    color: '#94A3B8',
    fontSize: 9,
    marginTop: 2,
  },
  strategyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#082f4930',
    padding: 8,
    borderRadius: 8,
    marginTop: 2,
  },
  strategyText: {
    color: '#38BDF8',
    fontSize: 10,
    fontWeight: '600',
    flex: 1,
  },
  splitCards: {
    flexDirection: 'row',
    gap: 8,
  },
  splitCard: {
    flex: 1,
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    gap: 4,
  },
  splitCardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  splitCardTitle: {
    fontSize: 11,
    fontWeight: '800',
  },
  splitItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  splitItemName: {
    color: '#CBD5E1',
    fontSize: 11,
  },
  splitItemVal: {
    fontSize: 11,
    fontWeight: '700',
  },
  benchCard: {
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 14,
    padding: 14,
    gap: 8,
  },
  benchTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  benchSub: {
    fontSize: 10,
    color: '#64748B',
    marginBottom: 4,
  },
  benchItem: {
    gap: 4,
    marginBottom: 6,
  },
  benchItemLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  benchItemSkill: {
    fontSize: 11,
    color: '#E2E8F0',
    fontWeight: '600',
  },
  benchItemDiff: {
    fontSize: 10,
    fontWeight: '700',
  },
  diffPositive: { color: '#10B981' },
  diffNeg: { color: '#F43F5E' },
  diffNeutral: { color: '#94A3B8' },
  benchTrack: {
    height: 5,
    backgroundColor: '#1E293B',
    borderRadius: 3,
    overflow: 'hidden',
  },
  benchFill: {
    height: '100%',
    borderRadius: 3,
  },
  ctaButton: {
    flexDirection: 'row',
    backgroundColor: '#06B6D4',
    paddingVertical: 14,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  ctaText: {
    color: '#080B11',
    fontWeight: '800',
    fontSize: 13,
  },
});
