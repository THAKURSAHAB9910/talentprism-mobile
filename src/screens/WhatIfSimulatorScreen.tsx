import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { JobRole, RankedCandidate, ScoringWeights } from '../types';
import { mobileApi } from '../services/api';
import { DEFAULT_WEIGHTS, scoringService } from '../services/scoringEngine';

interface WhatIfSimulatorScreenProps {
  candidates: RankedCandidate[];
  currentRole: JobRole | null;
  initialCandidateId?: string;
  onSelectCandidate: (candidateId: string) => void;
  onApplyWeights?: (newWeights: ScoringWeights) => void;
  onOpenAddCandidate?: () => void;
  onLoadDemoData?: () => void;
}

export const WhatIfSimulatorScreen: React.FC<WhatIfSimulatorScreenProps> = ({
  candidates,
  currentRole,
  initialCandidateId,
  onSelectCandidate,
  onApplyWeights,
  onOpenAddCandidate,
  onLoadDemoData,
}) => {
  const [activeMode, setActiveMode] = useState<'candidate_skill' | 'recruiter_weights'>('candidate_skill');

  // Candidate Skill Mode State
  const [selectedCandidateId, setSelectedCandidateId] = useState<string>(
    initialCandidateId && candidates.some((c) => c.id === initialCandidateId)
      ? initialCandidateId
      : candidates.find((c) => c.id === 'cand_elena')?.id || candidates[0]?.id || ''
  );

  useEffect(() => {
    if (initialCandidateId && candidates.some((c) => c.id === initialCandidateId)) {
      setSelectedCandidateId(initialCandidateId);
    }
  }, [initialCandidateId, candidates]);

  const [weights, setWeights] = useState<ScoringWeights>(DEFAULT_WEIGHTS);
  const [simResult, setSimResult] = useState<{ newRank: number; newOverallMatch: number } | null>(null);

  const currentCandidate = candidates.find((c) => c.id === selectedCandidateId) || candidates[0];

  // Dynamically resolve target requirements to adjust in What-If Simulator
  const roleReqs = currentRole?.requirements || [];
  const candReqs = roleReqs.map((r) => ({
    name: r.name,
    category: r.category,
    score: currentCandidate ? scoringService.getCandidateSkillScore(currentCandidate, r.name) : 50,
  })).sort((a, b) => a.score - b.score);

  const skill1Name = candReqs[0]?.name || 'Primary Skill';
  const skill2Name = candReqs[1]?.name || 'Secondary Skill';

  // Skill overrides
  const [skill1Score, setSkill1Score] = useState<number>(35);
  const [skill2Score, setSkill2Score] = useState<number>(40);

  useEffect(() => {
    if (candReqs.length > 0) {
      setSkill1Score(Math.round(candReqs[0].score));
      if (candReqs.length > 1) {
        setSkill2Score(Math.round(candReqs[1].score));
      }
    }
  }, [selectedCandidateId, currentRole]);

  useEffect(() => {
    runCandidateSimulation();
  }, [selectedCandidateId, skill1Score, skill2Score, currentRole]);

  const runCandidateSimulation = async () => {
    if (!currentCandidate || !currentRole) return;
    const roleId = currentRole.id;
    const overrides: Record<string, number> = {
      [skill1Name]: skill1Score,
      [skill2Name]: skill2Score,
    };
    const res = await mobileApi.simulateSkill(selectedCandidateId, roleId, overrides, weights);
    setSimResult(res);
  };

  const handlePresetVerify = () => {
    setSkill1Score(85);
    setSkill2Score(75);
  };

  const handleResetSkills = () => {
    if (candReqs.length > 0) {
      setSkill1Score(Math.round(candReqs[0].score));
      if (candReqs.length > 1) {
        setSkill2Score(Math.round(candReqs[1].score));
      }
    }
  };

  const rankDelta = currentCandidate && simResult ? currentCandidate.rank - simResult.newRank : 0;

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Simulation Lab Banner */}
      <View style={styles.banner}>
        <View style={styles.badgeRow}>
          <View style={styles.bannerBadge}>
            <Ionicons name="flask" size={12} color="#06B6D4" />
            <Text style={styles.bannerBadgeText}>WHAT-IF SIMULATION LABORATORY</Text>
          </View>
        </View>

        <Text style={styles.bannerTitle}>Test Hypotheses Without Altering Real Data</Text>
        <Text style={styles.bannerSub}>
          Simulate candidate interview verification or calibrate recruiter weight distributions to preview instant rank impacts.
        </Text>

        {/* Mode Switcher */}
        <View style={styles.modeTabs}>
          <TouchableOpacity
            style={[styles.modeTab, activeMode === 'candidate_skill' && styles.modeTabActive]}
            onPress={() => setActiveMode('candidate_skill')}
            activeOpacity={0.8}
          >
            <Ionicons
              name="person"
              size={13}
              color={activeMode === 'candidate_skill' ? '#080B11' : '#94A3B8'}
            />
            <Text style={[styles.modeTabText, activeMode === 'candidate_skill' && styles.modeTabTextActive]}>
              Candidate Skill Verification
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.modeTab, activeMode === 'recruiter_weights' && styles.modeTabActive]}
            onPress={() => setActiveMode('recruiter_weights')}
            activeOpacity={0.8}
          >
            <Ionicons
              name="options"
              size={13}
              color={activeMode === 'recruiter_weights' ? '#080B11' : '#94A3B8'}
            />
            <Text style={[styles.modeTabText, activeMode === 'recruiter_weights' && styles.modeTabTextActive]}>
              Scoring Weights
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* MODE 1: CANDIDATE SKILL SIMULATION */}
      {activeMode === 'candidate_skill' && (
        <View style={styles.modeContent}>
          {candidates.length === 0 ? (
            <View style={[styles.resultCard, { alignItems: 'center', padding: 24 }]}>
              <Ionicons name="flask-outline" size={36} color="#06B6D4" style={{ marginBottom: 12 }} />
              <Text style={{ fontSize: 16, fontWeight: '800', color: '#F8FAFC', marginBottom: 6 }}>
                No Candidates Available to Simulate
              </Text>
              <Text style={{ fontSize: 12, color: '#94A3B8', textAlign: 'center', lineHeight: 18, marginBottom: 20 }}>
                Ingest real candidate resumes or load the 30 benchmark demo profiles to test how verifying technical evidence alters real-time candidate rankings.
              </Text>

              <View style={{ width: '100%', gap: 10 }}>
                {onOpenAddCandidate && (
                  <TouchableOpacity
                    style={{ backgroundColor: '#06B6D4', paddingVertical: 12, borderRadius: 12, alignItems: 'center' }}
                    onPress={onOpenAddCandidate}
                    activeOpacity={0.8}
                  >
                    <Text style={{ color: '#080B11', fontWeight: '800', fontSize: 13 }}>+ Ingest Candidate Resume</Text>
                  </TouchableOpacity>
                )}

                {onLoadDemoData && (
                  <TouchableOpacity
                    style={{ backgroundColor: '#1E293B', borderWidth: 1, borderColor: '#A855F7', paddingVertical: 12, borderRadius: 12, alignItems: 'center' }}
                    onPress={onLoadDemoData}
                    activeOpacity={0.8}
                  >
                    <Text style={{ color: '#E9D5FF', fontWeight: '700', fontSize: 12 }}>Load 30 Sample Profiles (Demo Mode)</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ) : (
            <>
              {/* Candidate Selector */}
              <Text style={styles.sectionLabel}>Select Candidate to Simulate:</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.candSelectorScroll}>
                {candidates.slice(0, 15).map((c) => {
                  const isSelected = c.id === selectedCandidateId;
                  const isElena = c.id === 'cand_elena';

                  return (
                    <TouchableOpacity
                      key={c.id}
                      style={[
                        styles.candPill,
                        isSelected && styles.candPillActive,
                        c.has_talent_lens_alert && styles.candPillAlert,
                      ]}
                      onPress={() => {
                        setSelectedCandidateId(c.id);
                      }}
                      activeOpacity={0.8}
                    >
                      <Text style={[styles.candPillRank, isElena && styles.elenaRank]}>#{c.rank}</Text>
                      <Text style={[styles.candPillName, isSelected && styles.candPillNameActive]}>{c.name}</Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

          {/* Real-Time Rank Impact Card */}
          {currentCandidate && simResult && (
            <View style={styles.resultCard}>
              <View style={styles.resultHeader}>
                <View>
                  <Text style={styles.resultCandidate}>{currentCandidate.name}</Text>
                  <Text style={styles.resultRole}>{currentCandidate.current_title}</Text>
                </View>
                <TouchableOpacity
                  onPress={() => onSelectCandidate(currentCandidate.id)}
                  style={styles.viewPassBtn}
                >
                  <Text style={styles.viewPassText}>Passport</Text>
                  <Ionicons name="arrow-forward" size={11} color="#06B6D4" />
                </TouchableOpacity>
              </View>

              <View style={styles.comparisonRow}>
                {/* Baseline */}
                <View style={styles.compBox}>
                  <Text style={styles.compVal}>#{currentCandidate.rank}</Text>
                  <Text style={styles.compSub}>{currentCandidate.overall_match}%</Text>
                  <Text style={styles.compLabel}>BASELINE RANK</Text>
                </View>

                {/* Arrow */}
                <View style={styles.arrowBox}>
                  <Ionicons name="arrow-forward" size={20} color="#06B6D4" />
                  {rankDelta > 0 && (
                    <View style={styles.deltaPill}>
                      <Text style={styles.deltaPillText}>+{rankDelta} Spots!</Text>
                    </View>
                  )}
                </View>

                {/* Simulated */}
                <View style={[styles.compBox, styles.compBoxActive]}>
                  <Text style={[styles.compVal, { color: '#38BDF8' }]}>#{simResult.newRank}</Text>
                  <Text style={[styles.compSub, { color: '#38BDF8' }]}>{simResult.newOverallMatch}%</Text>
                  <Text style={[styles.compLabel, { color: '#38BDF8' }]}>SIMULATED RANK</Text>
                </View>
              </View>
            </View>
          )}

          {/* Quick Preset: Verification Simulation */}
          <View style={styles.demoPresetCard}>
            <View style={styles.presetTop}>
              <Ionicons name="flash" size={16} color="#F59E0B" />
              <Text style={styles.presetTitle}>Targeted Interview Verification</Text>
            </View>
            <Text style={styles.presetText}>
              Hypothesis: Verify {currentCandidate?.name || 'Candidate'}'s {skill1Name} evidence at 85% in a focused technical assessment.
            </Text>
            <View style={styles.presetBtnRow}>
              <TouchableOpacity style={styles.presetActionBtn} onPress={handlePresetVerify}>
                <Ionicons name="play" size={12} color="#080B11" />
                <Text style={styles.presetActionText}>Simulate {skill1Name} @ 85%</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.resetBtn} onPress={handleResetSkills}>
                <Ionicons name="refresh" size={12} color="#94A3B8" />
                <Text style={styles.resetBtnText}>Reset</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Skill Sliders / Steppers */}
          <View style={styles.steppersCard}>
            <Text style={styles.steppersTitle}>Interactive Capability Adjuster</Text>

            {/* Skill 1 Stepper */}
            <View style={styles.stepperItem}>
              <View style={styles.stepperLabelRow}>
                <View style={styles.stepperNameCol}>
                  <Text style={styles.stepperSkill}>{skill1Name}</Text>
                  <Text style={styles.stepperType}>{candReqs[0]?.category || 'REQUIRED'} • Primary Target</Text>
                </View>
                <Text style={styles.stepperScoreVal}>{skill1Score}%</Text>
              </View>

              <View style={styles.stepperControls}>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => setSkill1Score((s) => Math.max(10, s - 10))}
                >
                  <Ionicons name="remove" size={16} color="#F8FAFC" />
                </TouchableOpacity>

                <View style={styles.sliderTrack}>
                  <View style={[styles.sliderFill, { width: `${skill1Score}%`, backgroundColor: '#06B6D4' }]} />
                </View>

                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => setSkill1Score((s) => Math.min(100, s + 10))}
                >
                  <Ionicons name="add" size={16} color="#F8FAFC" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Skill 2 Stepper */}
            {candReqs.length > 1 && (
              <View style={styles.stepperItem}>
                <View style={styles.stepperLabelRow}>
                  <View style={styles.stepperNameCol}>
                    <Text style={styles.stepperSkill}>{skill2Name}</Text>
                    <Text style={styles.stepperType}>{candReqs[1]?.category || 'PREFERRED'} • Secondary Target</Text>
                  </View>
                  <Text style={styles.stepperScoreVal}>{skill2Score}%</Text>
                </View>

                <View style={styles.stepperControls}>
                  <TouchableOpacity
                    style={styles.stepBtn}
                    onPress={() => setSkill2Score((s) => Math.max(10, s - 10))}
                  >
                    <Ionicons name="remove" size={16} color="#F8FAFC" />
                  </TouchableOpacity>

                  <View style={styles.sliderTrack}>
                    <View style={[styles.sliderFill, { width: `${skill2Score}%`, backgroundColor: '#8B5CF6' }]} />
                  </View>

                  <TouchableOpacity
                    style={styles.stepBtn}
                    onPress={() => setSkill2Score((s) => Math.min(100, s + 10))}
                  >
                    <Ionicons name="add" size={16} color="#F8FAFC" />
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        </>
      )}
    </View>
  )}

      {/* MODE 2: RECRUITER SCORING WEIGHTS */}
      {activeMode === 'recruiter_weights' && (
        <View style={styles.modeContent}>
          <View style={styles.weightsInfoCard}>
            <Ionicons name="information-circle" size={16} color="#06B6D4" />
            <Text style={styles.weightsInfoText}>
              Adjust global weight distribution across all scoring dimensions. Real-time ranking delta will update immediately.
            </Text>
          </View>

          <View style={styles.steppersCard}>
            {/* Required Skills Weight */}
            <View style={styles.stepperItem}>
              <View style={styles.stepperLabelRow}>
                <Text style={styles.stepperSkill}>Required Core Skills</Text>
                <Text style={styles.stepperScoreVal}>{Math.round(weights.required_skills * 100)}%</Text>
              </View>
              <View style={styles.stepperControls}>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => setWeights((w) => ({ ...w, required_skills: Math.max(0.1, Math.round((w.required_skills - 0.05) * 100) / 100) }))}
                >
                  <Ionicons name="remove" size={16} color="#F8FAFC" />
                </TouchableOpacity>
                <View style={styles.sliderTrack}>
                  <View style={[styles.sliderFill, { width: `${weights.required_skills * 100}%`, backgroundColor: '#06B6D4' }]} />
                </View>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => setWeights((w) => ({ ...w, required_skills: Math.min(0.8, Math.round((w.required_skills + 0.05) * 100) / 100) }))}
                >
                  <Ionicons name="add" size={16} color="#F8FAFC" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Evidence Strength Weight */}
            <View style={styles.stepperItem}>
              <View style={styles.stepperLabelRow}>
                <Text style={styles.stepperSkill}>Evidence Strength</Text>
                <Text style={styles.stepperScoreVal}>{Math.round(weights.evidence_strength * 100)}%</Text>
              </View>
              <View style={styles.stepperControls}>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => setWeights((w) => ({ ...w, evidence_strength: Math.max(0.05, Math.round((w.evidence_strength - 0.05) * 100) / 100) }))}
                >
                  <Ionicons name="remove" size={16} color="#F8FAFC" />
                </TouchableOpacity>
                <View style={styles.sliderTrack}>
                  <View style={[styles.sliderFill, { width: `${weights.evidence_strength * 100}%`, backgroundColor: '#10B981' }]} />
                </View>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => setWeights((w) => ({ ...w, evidence_strength: Math.min(0.6, Math.round((w.evidence_strength + 0.05) * 100) / 100) }))}
                >
                  <Ionicons name="add" size={16} color="#F8FAFC" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Experience Weight */}
            <View style={styles.stepperItem}>
              <View style={styles.stepperLabelRow}>
                <Text style={styles.stepperSkill}>Relevant Experience</Text>
                <Text style={styles.stepperScoreVal}>{Math.round(weights.relevant_experience * 100)}%</Text>
              </View>
              <View style={styles.stepperControls}>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => setWeights((w) => ({ ...w, relevant_experience: Math.max(0.05, Math.round((w.relevant_experience - 0.05) * 100) / 100) }))}
                >
                  <Ionicons name="remove" size={16} color="#F8FAFC" />
                </TouchableOpacity>
                <View style={styles.sliderTrack}>
                  <View style={[styles.sliderFill, { width: `${weights.relevant_experience * 100}%`, backgroundColor: '#3B82F6' }]} />
                </View>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => setWeights((w) => ({ ...w, relevant_experience: Math.min(0.5, Math.round((w.relevant_experience + 0.05) * 100) / 100) }))}
                >
                  <Ionicons name="add" size={16} color="#F8FAFC" />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Reset Weights / Apply Button */}
          <TouchableOpacity
            style={styles.applyWeightsBtn}
            onPress={() => {
              if (onApplyWeights) onApplyWeights(weights);
            }}
            activeOpacity={0.8}
          >
            <Ionicons name="checkmark-done" size={16} color="#080B11" />
            <Text style={styles.applyWeightsText}>Apply Calibrated Weights to Live Ranking</Text>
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
  banner: {
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
  },
  badgeRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  bannerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#082f49',
    borderWidth: 1,
    borderColor: '#0284c7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 4,
  },
  bannerBadgeText: {
    color: '#38BDF8',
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
    marginBottom: 12,
  },
  modeTabs: {
    flexDirection: 'row',
    backgroundColor: '#080B11',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 10,
    padding: 3,
  },
  modeTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    borderRadius: 8,
    gap: 6,
  },
  modeTabActive: {
    backgroundColor: '#06B6D4',
  },
  modeTabText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#94A3B8',
  },
  modeTabTextActive: {
    color: '#080B11',
  },
  modeContent: {
    gap: 14,
    marginBottom: 24,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#94A3B8',
  },
  candSelectorScroll: {
    flexDirection: 'row',
  },
  candPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginRight: 6,
    gap: 6,
  },
  candPillActive: {
    borderColor: '#06B6D4',
    backgroundColor: '#082f4940',
  },
  candPillAlert: {
    borderColor: '#A855F750',
  },
  candPillRank: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '800',
  },
  elenaRank: {
    color: '#C084FC',
  },
  candPillName: {
    color: '#F1F5F9',
    fontSize: 12,
    fontWeight: '600',
  },
  candPillNameActive: {
    color: '#38BDF8',
    fontWeight: '800',
  },
  resultCard: {
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#06B6D450',
    borderRadius: 14,
    padding: 14,
    gap: 12,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  resultCandidate: {
    fontSize: 15,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  resultRole: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 1,
  },
  viewPassBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#082f4940',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  viewPassText: {
    color: '#38BDF8',
    fontSize: 11,
    fontWeight: '700',
  },
  comparisonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  compBox: {
    flex: 1,
    backgroundColor: '#080B11',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
  },
  compBoxActive: {
    borderColor: '#06B6D4',
    backgroundColor: '#082f4920',
  },
  compVal: {
    fontSize: 20,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  compSub: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '600',
  },
  compLabel: {
    fontSize: 8,
    color: '#64748B',
    fontWeight: '700',
    marginTop: 4,
  },
  arrowBox: {
    alignItems: 'center',
    paddingHorizontal: 8,
    gap: 4,
  },
  deltaPill: {
    backgroundColor: '#064e3b',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  deltaPillText: {
    color: '#34D399',
    fontSize: 9,
    fontWeight: '800',
  },
  demoPresetCard: {
    backgroundColor: '#1c1305',
    borderWidth: 1,
    borderColor: '#F59E0B60',
    borderRadius: 14,
    padding: 12,
    gap: 8,
  },
  presetTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  presetTitle: {
    color: '#F59E0B',
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  presetText: {
    color: '#E2E8F0',
    fontSize: 11,
    lineHeight: 16,
  },
  presetBtnRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  presetActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#06B6D4',
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  presetActionText: {
    color: '#080B11',
    fontWeight: '800',
    fontSize: 11,
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    paddingHorizontal: 12,
    borderRadius: 8,
    gap: 4,
  },
  resetBtnText: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '600',
  },
  steppersCard: {
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 14,
    padding: 14,
    gap: 14,
  },
  steppersTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  stepperItem: {
    gap: 6,
  },
  stepperLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stepperNameCol: {
    flex: 1,
  },
  stepperSkill: {
    color: '#F8FAFC',
    fontSize: 12,
    fontWeight: '700',
  },
  stepperType: {
    color: '#64748B',
    fontSize: 10,
  },
  stepperScoreVal: {
    fontSize: 14,
    fontWeight: '800',
    color: '#38BDF8',
  },
  stepperControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stepBtn: {
    backgroundColor: '#1E293B',
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sliderTrack: {
    flex: 1,
    height: 6,
    backgroundColor: '#1E293B',
    borderRadius: 3,
    overflow: 'hidden',
  },
  sliderFill: {
    height: '100%',
    borderRadius: 3,
  },
  weightsInfoCard: {
    flexDirection: 'row',
    backgroundColor: '#082f4930',
    borderWidth: 1,
    borderColor: '#0284c740',
    borderRadius: 10,
    padding: 10,
    gap: 8,
    alignItems: 'center',
  },
  weightsInfoText: {
    color: '#94A3B8',
    fontSize: 11,
    lineHeight: 16,
    flex: 1,
  },
  applyWeightsBtn: {
    flexDirection: 'row',
    backgroundColor: '#10B981',
    paddingVertical: 12,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  applyWeightsText: {
    color: '#080B11',
    fontWeight: '800',
    fontSize: 12,
  },
});
