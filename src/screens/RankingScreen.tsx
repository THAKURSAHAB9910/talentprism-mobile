import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RankedCandidate, JobRole } from '../types';
import { CandidateCard } from '../components/CandidateCard';

interface RankingScreenProps {
  candidates: RankedCandidate[];
  currentRole: JobRole | null;
  workspaceMode?: 'production' | 'demo';
  onSelectCandidate: (candidateId: string) => void;
  onOpenSimulator: (candidateId: string) => void;
  onDeleteCandidate?: (candidateId: string) => void;
  onOpenAddCandidate?: () => void;
  onLoadDemoData?: () => void;
  onClearSampleData?: () => void;
}

export const RankingScreen: React.FC<RankingScreenProps> = ({
  candidates,
  currentRole,
  workspaceMode = 'production',
  onSelectCandidate,
  onOpenSimulator,
  onDeleteCandidate,
  onOpenAddCandidate,
  onLoadDemoData,
  onClearSampleData,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'alerts' | 'top' | 'experienced'>('all');
  const [sortBy, setSortBy] = useState<'match' | 'evidence' | 'experience'>('match');

  const filteredCandidates = useMemo(() => {
    let list = [...candidates];

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.current_title.toLowerCase().includes(q) ||
          (c.current_company && c.current_company.toLowerCase().includes(q))
      );
    }

    // Filter mode
    if (filterMode === 'alerts') {
      list = list.filter((c) => c.has_talent_lens_alert);
    } else if (filterMode === 'top') {
      list = list.filter((c) => c.overall_match >= 80);
    } else if (filterMode === 'experienced') {
      list = list.filter((c) => c.years_of_experience >= 4.0);
    }

    // Sorting
    if (sortBy === 'evidence') {
      list.sort((a, b) => b.evidence_strength - a.evidence_strength);
    } else if (sortBy === 'experience') {
      list.sort((a, b) => b.years_of_experience - a.years_of_experience);
    } else {
      list.sort((a, b) => b.overall_match - a.overall_match);
    }

    return list;
  }, [candidates, searchQuery, filterMode, sortBy]);

  if (candidates.length === 0) {
    return (
      <View style={styles.cleanSlateContainer}>
        <View style={styles.cleanSlateCard}>
          <View style={styles.cleanSlateIconWrap}>
            <Ionicons name="trophy-outline" size={34} color="#06B6D4" />
          </View>
          <Text style={styles.cleanSlateTitle}>No Candidates in Active Requisition</Text>
          <Text style={styles.cleanSlateDesc}>
            Your pipeline is completely clean. Ingest candidate resumes using the multi-source NLP corroboration parser to view calculated rankings, required/preferred coverage, and evidence strength.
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
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Search Input Bar */}
      <View style={styles.searchBar}>
        <Ionicons name="search" size={16} color="#64748B" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search candidates, companies, or titles..."
          placeholderTextColor="#64748B"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={16} color="#64748B" />
          </TouchableOpacity>
        )}
      </View>

      {/* Filter Chips Bar */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterBar}>
        <TouchableOpacity
          style={[styles.filterChip, filterMode === 'all' && styles.filterChipActive]}
          onPress={() => setFilterMode('all')}
        >
          <Text style={[styles.filterText, filterMode === 'all' && styles.filterTextActive]}>
            All ({candidates.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterChip,
            filterMode === 'alerts' && styles.filterChipActiveAlert,
          ]}
          onPress={() => setFilterMode('alerts')}
        >
          <Ionicons
            name="sparkles"
            size={12}
            color={filterMode === 'alerts' ? '#E9D5FF' : '#A855F7'}
          />
          <Text
            style={[
              styles.filterText,
              filterMode === 'alerts' && styles.filterTextActiveAlert,
            ]}
          >
            Talent Lens Alerts ({candidates.filter((c) => c.has_talent_lens_alert).length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filterChip, filterMode === 'top' && styles.filterChipActive]}
          onPress={() => setFilterMode('top')}
        >
          <Text style={[styles.filterText, filterMode === 'top' && styles.filterTextActive]}>
            Score ≥ 80%
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filterChip, filterMode === 'experienced' && styles.filterChipActive]}
          onPress={() => setFilterMode('experienced')}
        >
          <Text style={[styles.filterText, filterMode === 'experienced' && styles.filterTextActive]}>
            Exp ≥ 4 Yrs
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Summary Row with Sort selector */}
      <View style={styles.summaryRow}>
        <Text style={styles.summaryCount}>
          Showing {filteredCandidates.length} candidate{filteredCandidates.length === 1 ? '' : 's'}
        </Text>

        <View style={styles.sortContainer}>
          <Text style={styles.sortLabel}>Sort by:</Text>
          <TouchableOpacity
            onPress={() => {
              if (sortBy === 'match') setSortBy('evidence');
              else if (sortBy === 'evidence') setSortBy('experience');
              else setSortBy('match');
            }}
            style={styles.sortBtn}
          >
            <Text style={styles.sortBtnText}>
              {sortBy === 'match' ? 'Match %' : sortBy === 'evidence' ? 'Evidence' : 'Experience'}
            </Text>
            <Ionicons name="swap-vertical" size={12} color="#06B6D4" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Candidate List */}
      <ScrollView style={styles.listContainer} showsVerticalScrollIndicator={false}>
        {filteredCandidates.map((candidate) => (
          <CandidateCard
            key={candidate.id}
            candidate={candidate}
            onSelectCandidate={onSelectCandidate}
            onOpenSimulator={onOpenSimulator}
            onDeleteCandidate={onDeleteCandidate}
          />
        ))}

        {filteredCandidates.length === 0 && (
          <View style={styles.emptyContainer}>
            <Ionicons name="search-outline" size={36} color="#334155" />
            <Text style={styles.emptyTitle}>No matching candidates</Text>
            <Text style={styles.emptySub}>Try adjusting your search query or filter chips.</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    color: '#F8FAFC',
    fontSize: 12,
  },
  filterBar: {
    maxHeight: 34,
    marginBottom: 10,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: '#082f49',
    borderColor: '#06B6D4',
  },
  filterChipActiveAlert: {
    backgroundColor: '#3b0764',
    borderColor: '#A855F7',
  },
  filterText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#94A3B8',
  },
  filterTextActive: {
    color: '#38BDF8',
    fontWeight: '700',
  },
  filterTextActiveAlert: {
    color: '#E9D5FF',
    fontWeight: '700',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    paddingHorizontal: 2,
  },
  summaryCount: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },
  sortContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sortLabel: {
    fontSize: 11,
    color: '#64748B',
  },
  sortBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#0F172A',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  sortBtnText: {
    fontSize: 11,
    color: '#06B6D4',
    fontWeight: '700',
  },
  listContainer: {
    flex: 1,
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0F172A',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#1E293B',
    marginTop: 10,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#94A3B8',
    marginTop: 10,
  },
  emptySub: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 4,
  },
  cleanSlateContainer: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  cleanSlateCard: {
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 18,
    padding: 24,
    alignItems: 'center',
  },
  cleanSlateIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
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
    marginBottom: 8,
    textAlign: 'center',
  },
  cleanSlateDesc: {
    fontSize: 12,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 24,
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
