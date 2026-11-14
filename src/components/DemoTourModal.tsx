import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface DemoTourModalProps {
  visible: boolean;
  onClose: () => void;
  onOpenCandidate: (candidateId: string) => void;
  onOpenSimulator: (candidateId: string) => void;
}

export const DemoTourModal: React.FC<DemoTourModalProps> = ({
  visible,
  onClose,
  onOpenCandidate,
  onOpenSimulator,
}) => {
  const [currentStep, setCurrentStep] = useState(1);

  const steps = [
    {
      step: 1,
      badge: 'THE RECRUITMENT DILEMMA',
      title: 'Elena Rostova: Elite Talent Hidden at #14',
      subtitle: 'Why standard ATS percentage aggregators eliminate top candidates',
      content:
        'Elena Rostova applied for Senior Backend Engineer. She has world-class verified evidence in Python (94%), FastAPI (95%), and SQL (92%). Yet traditional ATS algorithms rank her #14 (74% match) and mark her for auto-rejection because of Docker (31%).',
      icon: 'alert-circle',
      accentColor: '#F59E0B',
      stats: [
        { label: 'Current Rank', val: '#14', alert: true },
        { label: 'Overall Match', val: '74%', alert: false },
        { label: 'Python / FastAPI', val: '94%+', alert: false },
      ],
    },
    {
      step: 2,
      badge: 'EXPLAINABLE NLP TELEMETRY',
      title: 'SkillProof: Why Is She Ranked #14?',
      subtitle: 'Drilling past flat scores into deep contextual evidence',
      content:
        'SkillProof explains the ranking mechanism: Docker was listed in Elena\'s skills section (31%), but no production deployment artifact or telemetry was detected in her work history. Standard ATS assumes this is fatal; TalentPrism flags this as an isolatable uncertainty.',
      icon: 'finger-print',
      accentColor: '#06B6D4',
      stats: [
        { label: 'Python Strength', val: '94% (Verified)', alert: false },
        { label: 'FastAPI Evidence', val: '95% (Artifact)', alert: false },
        { label: 'Docker Evidence', val: '31% (Claimed)', alert: true },
      ],
    },
    {
      step: 3,
      badge: 'SIGNATURE ARCHITECTURE',
      title: 'Talent Lens: De-Averaging Aggregate Scores',
      subtitle: 'Separating core engineering brilliance from peripheral keywords',
      content:
        'Talent Lens benchmarks Elena against 30 applicant pool peers. Her core backend capability sits in the top 4% of all applicants. Her suppressors are localized strictly to Docker and AWS. Talent Lens calculates an estimated rank penalty of -14.5% and sounds a suppression alert.',
      icon: 'sparkles',
      accentColor: '#A855F7',
      stats: [
        { label: 'Core Strengths', val: 'Top 4% Pool', alert: false },
        { label: 'Score Penalty', val: '-14.5%', alert: true },
        { label: 'Profile Type', val: 'Specialist', alert: false },
      ],
    },
    {
      step: 4,
      badge: 'SIMULATION LABORATORY',
      title: 'What-If: Rank Jumps from #14 to #3 (+11 Spots!)',
      subtitle: 'Test candidate hypotheses before making human interview decisions',
      content:
        'In the What-If Simulator, the recruiter asks: "What if Elena verifies Docker at 75% during a targeted interview?" In real-time simulation, Elena\'s score surges to 88.5%, launching her from #14 directly into the Top 3 candidates (+11 positions)!',
      icon: 'trending-up',
      accentColor: '#10B981',
      stats: [
        { label: 'Before Sim', val: 'Rank #14', alert: false },
        { label: 'After Docker 75%', val: 'Rank #3', alert: false },
        { label: 'Net Gain', val: '+11 Positions', alert: false },
      ],
    },
    {
      step: 5,
      badge: 'INTERVIEW & TEAM INTELLIGENCE',
      title: 'Team Complement & AI Verification Plan',
      subtitle: 'Closing team blindspots while optimizing interview bandwidth',
      content:
        'Team Matching reveals Elena brings Kafka (88%) and Kubernetes (82%), filling the existing team\'s two biggest capability deficits. AI Interview Intelligence automatically produces targeted verification questions for Docker containerization while explicitly telling the interviewer to avoid wasting time testing Python and FastAPI.',
      icon: 'checkmark-circle',
      accentColor: '#38BDF8',
      stats: [
        { label: 'Team Complement', val: '98% (High)', alert: false },
        { label: 'Deficits Filled', val: 'Kafka + K8s', alert: false },
        { label: 'Interview Action', val: 'Verify Docker', alert: false },
      ],
    },
  ];

  const current = steps[currentStep - 1];

  const handleNext = () => {
    if (currentStep < 5) {
      setCurrentStep(currentStep + 1);
    } else {
      onClose();
      onOpenCandidate('cand_elena');
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.dialogCard}>
          {/* Header */}
          <View style={styles.topRow}>
            <View style={styles.stepBadge}>
              <Text style={styles.stepBadgeText}>STEP {currentStep} OF 5</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color="#94A3B8" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} style={styles.bodyScroll}>
            {/* Category / Pillar */}
            <View style={[styles.categoryBadge, { borderColor: `${current.accentColor}60` }]}>
              <Ionicons name={current.icon as any} size={14} color={current.accentColor} />
              <Text style={[styles.categoryText, { color: current.accentColor }]}>{current.badge}</Text>
            </View>

            <Text style={styles.titleText}>{current.title}</Text>
            <Text style={styles.subtitleText}>{current.subtitle}</Text>

            {/* Narrative Box */}
            <View style={styles.narrativeBox}>
              <Text style={styles.narrativeText}>{current.content}</Text>
            </View>

            {/* Stats Row */}
            <View style={styles.statsRow}>
              {current.stats.map((st, i) => (
                <View key={i} style={[styles.statBox, st.alert && styles.statBoxAlert]}>
                  <Text style={[styles.statVal, st.alert && styles.statValAlert]}>{st.val}</Text>
                  <Text style={styles.statLbl}>{st.label}</Text>
                </View>
              ))}
            </View>
          </ScrollView>

          {/* Stepper Dots */}
          <View style={styles.stepperDotsRow}>
            {[1, 2, 3, 4, 5].map((s) => (
              <View
                key={s}
                style={[
                  styles.dot,
                  s === currentStep && { backgroundColor: current.accentColor, width: 22 },
                ]}
              />
            ))}
          </View>

          {/* Footer Controls */}
          <View style={styles.footerRow}>
            {currentStep > 1 ? (
              <TouchableOpacity style={styles.prevBtn} onPress={handlePrev} activeOpacity={0.8}>
                <Ionicons name="arrow-back" size={16} color="#94A3B8" />
                <Text style={styles.prevBtnText}>Previous</Text>
              </TouchableOpacity>
            ) : (
              <View style={{ flex: 1 }} />
            )}

            {currentStep === 4 && (
              <TouchableOpacity
                style={styles.openSimBtn}
                onPress={() => {
                  onClose();
                  onOpenSimulator('cand_elena');
                }}
                activeOpacity={0.8}
              >
                <Ionicons name="flask" size={14} color="#C084FC" />
                <Text style={styles.openSimBtnText}>Try Simulator</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[styles.nextBtn, { backgroundColor: current.accentColor }]}
              onPress={handleNext}
              activeOpacity={0.8}
            >
              <Text style={styles.nextBtnText}>
                {currentStep === 5 ? 'Inspect Elena Passport' : 'Next Step'}
              </Text>
              <Ionicons name="arrow-forward" size={16} color="#080B11" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  dialogCard: {
    backgroundColor: '#0F172A',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#1E293B',
    width: '100%',
    maxHeight: '90%',
    padding: 20,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  stepBadge: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 6,
  },
  stepBadgeText: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '800',
  },
  closeBtn: {
    padding: 4,
  },
  bodyScroll: {
    marginBottom: 14,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#131D33',
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 6,
    marginBottom: 8,
  },
  categoryText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  titleText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#F8FAFC',
    lineHeight: 24,
  },
  subtitleText: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 4,
    marginBottom: 14,
  },
  narrativeBox: {
    backgroundColor: '#131D33',
    borderRadius: 12,
    padding: 14,
    borderLeftWidth: 3,
    borderLeftColor: '#06B6D4',
    marginBottom: 14,
  },
  narrativeText: {
    color: '#E2E8F0',
    fontSize: 13,
    lineHeight: 20,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#080B11',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
  },
  statBoxAlert: {
    borderColor: '#F59E0B60',
    backgroundColor: '#451a0320',
  },
  statVal: {
    fontSize: 15,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  statValAlert: {
    color: '#F59E0B',
  },
  statLbl: {
    fontSize: 9,
    color: '#64748B',
    marginTop: 2,
    textAlign: 'center',
  },
  stepperDotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginVertical: 12,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#334155',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
  },
  prevBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  prevBtnText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '700',
  },
  openSimBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2e1065',
    borderWidth: 1,
    borderColor: '#A855F7',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    gap: 4,
  },
  openSimBtnText: {
    color: '#E9D5FF',
    fontSize: 11,
    fontWeight: '700',
  },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    gap: 6,
  },
  nextBtnText: {
    color: '#080B11',
    fontWeight: '800',
    fontSize: 12,
  },
});
