import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RankedCandidate } from '../types';

interface CandidateCardProps {
  candidate: RankedCandidate;
  onSelectCandidate: (candidateId: string) => void;
  onOpenSimulator: (candidateId: string) => void;
  onDeleteCandidate?: (candidateId: string) => void;
}

export const CandidateCard: React.FC<CandidateCardProps> = ({
  candidate,
  onSelectCandidate,
  onOpenSimulator,
  onDeleteCandidate,
}) => {
  const isElena = candidate.id === 'cand_elena';

  const getScoreColor = (score: number) => {
    if (score >= 85) return '#10B981'; // Emerald
    if (score >= 70) return '#06B6D4'; // Cyan
    if (score >= 50) return '#F59E0B'; // Amber
    return '#F43F5E'; // Rose
  };

  const scoreColor = getScoreColor(candidate.overall_match);

  return (
    <View style={[styles.card, candidate.has_talent_lens_alert && styles.cardAlert]}>
      {/* Top Row: Rank, Delta, Name, Role, Match Gauge */}
      <View style={styles.topRow}>
        <View style={styles.rankContainer}>
          <View style={[styles.rankBadge, isElena && styles.rankBadgeElena]}>
            <Text style={[styles.rankText, isElena && styles.rankTextElena]}>
              #{candidate.rank}
            </Text>
          </View>
          {candidate.rank_delta !== 0 && (
            <View
              style={[
                styles.deltaBadge,
                candidate.rank_delta > 0 ? styles.deltaPositive : styles.deltaNegative,
              ]}
            >
              <Ionicons
                name={candidate.rank_delta > 0 ? 'arrow-up' : 'arrow-down'}
                size={9}
                color={candidate.rank_delta > 0 ? '#10B981' : '#F43F5E'}
              />
              <Text
                style={[
                  styles.deltaText,
                  { color: candidate.rank_delta > 0 ? '#10B981' : '#F43F5E' },
                ]}
              >
                {Math.abs(candidate.rank_delta)}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.infoCol}>
          <TouchableOpacity onPress={() => onSelectCandidate(candidate.id)} activeOpacity={0.8}>
            <Text style={styles.candidateName}>{candidate.name}</Text>
          </TouchableOpacity>
          <Text style={styles.candidateTitle} numberOfLines={1}>
            {candidate.current_title}
          </Text>
          <Text style={styles.companyText}>
            {candidate.current_company} • {candidate.years_of_experience} yrs
          </Text>
        </View>

        {/* Overall Match Gauge */}
        <View style={[styles.scoreGauge, { borderColor: scoreColor }]}>
          <Text style={[styles.scoreValue, { color: scoreColor }]}>
            {Math.round(candidate.overall_match)}%
          </Text>
          <Text style={styles.scoreLabel}>MATCH</Text>
        </View>
      </View>

      {/* Talent Lens Suppression Banner */}
      {candidate.has_talent_lens_alert && (
        <TouchableOpacity
          style={styles.lensBanner}
          onPress={() => onSelectCandidate(candidate.id)}
          activeOpacity={0.8}
        >
          <Ionicons name="sparkles" size={13} color="#C084FC" />
          <View style={styles.lensBannerTextCol}>
            <Text style={styles.lensBannerTitle}>Talent Lens Alert: Rank Suppressed</Text>
            <Text style={styles.lensBannerSub}>
              Top 5% core skills (Python/FastAPI/SQL) suppressed by unverified Docker gap.
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={14} color="#C084FC" />
        </TouchableOpacity>
      )}

      {/* Coverage Progress Bars */}
      <View style={styles.coverageSection}>
        {/* Required Coverage */}
        <View style={styles.coverageRow}>
          <View style={styles.coverageLabelRow}>
            <Text style={styles.coverageLabel}>Required Coverage</Text>
            <Text style={styles.coverageValue}>{Math.round(candidate.required_coverage)}% ({candidate.required_ratio})</Text>
          </View>
          <View style={styles.progressBarBg}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${Math.min(100, candidate.required_coverage)}%`, backgroundColor: '#06B6D4' },
              ]}
            />
          </View>
        </View>

        {/* Preferred Coverage */}
        <View style={styles.coverageRow}>
          <View style={styles.coverageLabelRow}>
            <Text style={styles.coverageLabel}>Preferred Coverage</Text>
            <Text style={styles.coverageValue}>{Math.round(candidate.preferred_coverage)}% ({candidate.preferred_ratio})</Text>
          </View>
          <View style={styles.progressBarBg}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${Math.min(100, candidate.preferred_coverage)}%`, backgroundColor: '#8B5CF6' },
              ]}
            />
          </View>
        </View>
      </View>

      {/* Tags and Archetype */}
      <View style={styles.tagsRow}>
        <View style={styles.archetypeBadge}>
          <Text style={styles.archetypeText}>
            {candidate.profile_archetype.replace('-LIKE EVIDENCE PROFILE', '')}
          </Text>
        </View>

        <View style={styles.evidenceBadge}>
          <Ionicons name="shield-checkmark" size={11} color="#10B981" />
          <Text style={styles.evidenceText}>Evidence: {Math.round(candidate.evidence_strength)}%</Text>
        </View>

        {candidate.resume_language !== 'en' && (
          <View style={styles.langBadge}>
            <Text style={styles.langText}>{candidate.resume_language.toUpperCase()}</Text>
          </View>
        )}
      </View>

      {/* Action Footer */}
      <View style={styles.actionFooter}>
        <TouchableOpacity
          style={styles.detailsBtn}
          onPress={() => onSelectCandidate(candidate.id)}
          activeOpacity={0.8}
        >
          <Ionicons name="document-text-outline" size={14} color="#06B6D4" />
          <Text style={styles.detailsBtnText}>Passport Deep Dive</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.simBtn}
          onPress={() => onOpenSimulator(candidate.id)}
          activeOpacity={0.8}
        >
          <Ionicons name="flask-outline" size={14} color="#A855F7" />
          <Text style={styles.simBtnText}>What-If Simulator</Text>
        </TouchableOpacity>

        {onDeleteCandidate && (
          <TouchableOpacity
            style={styles.dismissBtn}
            onPress={() => onDeleteCandidate(candidate.id)}
            activeOpacity={0.8}
          >
            <Ionicons name="trash-outline" size={14} color="#64748B" />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#0F172A',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#1E293B',
    padding: 14,
    marginBottom: 12,
  },
  cardAlert: {
    borderColor: '#A855F750',
    backgroundColor: '#131127',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  rankContainer: {
    alignItems: 'center',
    marginRight: 12,
  },
  rankBadge: {
    backgroundColor: '#1E293B',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: '#334155',
    minWidth: 36,
    alignItems: 'center',
  },
  rankBadgeElena: {
    backgroundColor: '#2e1065',
    borderColor: '#A855F7',
  },
  rankText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#94A3B8',
  },
  rankTextElena: {
    color: '#E9D5FF',
  },
  deltaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 4,
  },
  deltaPositive: {
    backgroundColor: '#064e3b',
  },
  deltaNegative: {
    backgroundColor: '#4c0519',
  },
  deltaText: {
    fontSize: 9,
    fontWeight: '700',
    marginLeft: 2,
  },
  infoCol: {
    flex: 1,
    marginRight: 8,
  },
  candidateName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  candidateTitle: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 1,
  },
  companyText: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  scoreGauge: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    backgroundColor: '#080B11',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scoreValue: {
    fontSize: 15,
    fontWeight: '800',
  },
  scoreLabel: {
    fontSize: 8,
    fontWeight: '700',
    color: '#64748B',
    marginTop: -2,
  },
  lensBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2e106530',
    borderWidth: 1,
    borderColor: '#A855F760',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 10,
    gap: 8,
  },
  lensBannerTextCol: {
    flex: 1,
  },
  lensBannerTitle: {
    color: '#E9D5FF',
    fontSize: 11,
    fontWeight: '700',
  },
  lensBannerSub: {
    color: '#C084FC',
    fontSize: 10,
  },
  coverageSection: {
    marginBottom: 10,
    gap: 6,
  },
  coverageRow: {
    gap: 3,
  },
  coverageLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  coverageLabel: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '600',
  },
  coverageValue: {
    fontSize: 10,
    color: '#94A3B8',
    fontWeight: '600',
  },
  progressBarBg: {
    height: 5,
    backgroundColor: '#1E293B',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 12,
  },
  archetypeBadge: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  archetypeText: {
    fontSize: 10,
    color: '#94A3B8',
    fontWeight: '600',
  },
  evidenceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#064e3b30',
    borderWidth: 1,
    borderColor: '#10B98140',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 4,
  },
  evidenceText: {
    fontSize: 10,
    color: '#34D399',
    fontWeight: '600',
  },
  langBadge: {
    backgroundColor: '#312e8130',
    borderWidth: 1,
    borderColor: '#6366F140',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
  },
  langText: {
    fontSize: 9,
    color: '#818CF8',
    fontWeight: '700',
  },
  actionFooter: {
    flexDirection: 'row',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
    paddingTop: 10,
  },
  detailsBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#082f4940',
    borderWidth: 1,
    borderColor: '#06B6D450',
    borderRadius: 8,
    paddingVertical: 7,
    gap: 6,
  },
  detailsBtnText: {
    color: '#38BDF8',
    fontSize: 11,
    fontWeight: '700',
  },
  simBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2e106540',
    borderWidth: 1,
    borderColor: '#A855F750',
    borderRadius: 8,
    paddingVertical: 7,
    gap: 6,
  },
  simBtnText: {
    color: '#C084FC',
    fontSize: 11,
    fontWeight: '700',
  },
  dismissBtn: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 8,
    borderRadius: 8,
    backgroundColor: '#1E293B',
  },
});
