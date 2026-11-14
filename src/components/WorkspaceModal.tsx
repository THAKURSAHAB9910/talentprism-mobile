import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface WorkspaceModalProps {
  visible: boolean;
  workspaceMode: 'production' | 'demo';
  candidateCount: number;
  onClose: () => void;
  onSwitchMode: (mode: 'production' | 'demo') => void;
  onClearSampleData: () => void;
  onClearAllCandidates: () => void;
  onTriggerInstallApp: () => void;
}

export const WorkspaceModal: React.FC<WorkspaceModalProps> = ({
  visible,
  workspaceMode,
  candidateCount,
  onClose,
  onSwitchMode,
  onClearSampleData,
  onClearAllCandidates,
  onTriggerInstallApp,
}) => {
  const isProduction = workspaceMode === 'production';

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={[styles.modeIndicator, isProduction ? styles.modeProd : styles.modeDemo]}>
                <Ionicons
                  name={isProduction ? 'shield-checkmark' : 'sparkles'}
                  size={14}
                  color={isProduction ? '#10B981' : '#A855F7'}
                />
              </View>
              <View>
                <Text style={styles.title}>Workspace Data Controls</Text>
                <Text style={styles.subtitle}>
                  Current: {isProduction ? 'Production (Real Data Only)' : 'Demo Mode (Benchmark Sample)'}
                </Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color="#94A3B8" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.scrollBody} showsVerticalScrollIndicator={false}>
            {/* Status Summary Banner */}
            <View style={[styles.statusBox, isProduction ? styles.statusBoxProd : styles.statusBoxDemo]}>
              <Ionicons
                name={isProduction ? 'checkmark-circle' : 'information-circle'}
                size={20}
                color={isProduction ? '#10B981' : '#A855F7'}
              />
              <View style={styles.statusTextCol}>
                <Text style={styles.statusTitle}>
                  {isProduction
                    ? 'Clean Production Workspace Active'
                    : 'Sample Demo Benchmark Active'}
                </Text>
                <Text style={styles.statusDesc}>
                  {isProduction
                    ? `You are working with zero fake data. Only real resumes you ingest are ranked (${candidateCount} active candidate${candidateCount === 1 ? '' : 's'}).`
                    : 'Elena Rostova and 29 pre-calibrated benchmark profiles are active for evaluation and demonstration.'}
                </Text>
              </View>
            </View>

            {/* Quick Actions */}
            <Text style={styles.sectionHeader}>DATA SETTINGS</Text>

            {/* Action 1: Switch to Clean Slate / Clear Sample Data */}
            <TouchableOpacity
              style={[styles.actionCard, isProduction && styles.actionCardSelected]}
              onPress={() => {
                onClearSampleData();
                onClose();
              }}
              activeOpacity={0.8}
            >
              <View style={styles.actionIconContainer}>
                <Ionicons name="trash-outline" size={20} color="#06B6D4" />
              </View>
              <View style={styles.actionTextCol}>
                <Text style={styles.actionTitle}>Clear Sample Data (Clean Slate)</Text>
                <Text style={styles.actionSubtitle}>
                  Wipe all 30 demo benchmark profiles. Keep only real ingested resumes.
                </Text>
              </View>
              {isProduction && (
                <View style={styles.activeBadge}>
                  <Text style={styles.activeBadgeText}>ACTIVE</Text>
                </View>
              )}
            </TouchableOpacity>

            {/* Action 2: Reset to Demo Dataset */}
            <TouchableOpacity
              style={[styles.actionCard, !isProduction && styles.actionCardSelected]}
              onPress={() => {
                onSwitchMode('demo');
                onClose();
              }}
              activeOpacity={0.8}
            >
              <View style={[styles.actionIconContainer, { backgroundColor: '#2e1065' }]}>
                <Ionicons name="refresh" size={20} color="#C084FC" />
              </View>
              <View style={styles.actionTextCol}>
                <Text style={styles.actionTitle}>Load 30 Sample Profiles (Demo Mode)</Text>
                <Text style={styles.actionSubtitle}>
                  Restore Elena Rostova, suppressed talent cases, and full benchmark set.
                </Text>
              </View>
              {!isProduction && (
                <View style={[styles.activeBadge, { backgroundColor: '#A855F7' }]}>
                  <Text style={styles.activeBadgeText}>ACTIVE</Text>
                </View>
              )}
            </TouchableOpacity>

            {/* Action 3: Wipe Everything */}
            <TouchableOpacity
              style={styles.actionCardDanger}
              onPress={() => {
                onClearAllCandidates();
                onClose();
              }}
              activeOpacity={0.8}
            >
              <View style={[styles.actionIconContainer, { backgroundColor: '#4c0519' }]}>
                <Ionicons name="close-circle-outline" size={20} color="#F43F5E" />
              </View>
              <View style={styles.actionTextCol}>
                <Text style={[styles.actionTitle, { color: '#F43F5E' }]}>Wipe All Requisition Candidates</Text>
                <Text style={styles.actionSubtitle}>
                  Completely empty current candidate pool (0 candidates).
                </Text>
              </View>
            </TouchableOpacity>

            {/* Install Mobile App Section */}
            <Text style={styles.sectionHeader}>MOBILE APPLICATION ACCESS</Text>
            <View style={styles.installBox}>
              <View style={styles.installTop}>
                <View style={styles.installIconCircle}>
                  <Ionicons name="phone-portrait-outline" size={22} color="#06B6D4" />
                </View>
                <View style={styles.installTextCol}>
                  <Text style={styles.installTitle}>Install App Directly on Phone</Text>
                  <Text style={styles.installDesc}>
                    Use TalentPrism AI full-screen without browser URL bars or chrome.
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.installButton}
                onPress={() => {
                  onClose();
                  onTriggerInstallApp();
                }}
                activeOpacity={0.8}
              >
                <Ionicons name="download-outline" size={16} color="#080B11" />
                <Text style={styles.installButtonText}>Download / Install App to Phone</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(5, 7, 11, 0.85)',
    justifyContent: 'flex-end',
  },
  card: {
    backgroundColor: '#0F172A',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderColor: '#1E293B',
    maxHeight: '85%',
    padding: 20,
    paddingBottom: 34,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  modeIndicator: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeProd: {
    backgroundColor: '#064e3b',
    borderWidth: 1,
    borderColor: '#10B981',
  },
  modeDemo: {
    backgroundColor: '#3b0764',
    borderWidth: 1,
    borderColor: '#A855F7',
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  subtitle: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 2,
  },
  closeBtn: {
    padding: 6,
  },
  scrollBody: {
    maxHeight: 480,
  },
  statusBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    borderRadius: 14,
    padding: 14,
    marginBottom: 18,
    borderWidth: 1,
  },
  statusBoxProd: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  statusBoxDemo: {
    backgroundColor: 'rgba(168, 85, 247, 0.1)',
    borderColor: 'rgba(168, 85, 247, 0.3)',
  },
  statusTextCol: {
    flex: 1,
  },
  statusTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#F8FAFC',
    marginBottom: 4,
  },
  statusDesc: {
    fontSize: 12,
    color: '#CBD5E1',
    lineHeight: 18,
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 1,
    marginBottom: 10,
    marginTop: 6,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#334155',
  },
  actionCardSelected: {
    borderColor: '#06B6D4',
    backgroundColor: '#0c2238',
  },
  actionCardDanger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 14,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#4c0519',
  },
  actionIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#082f49',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionTextCol: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  actionSubtitle: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 2,
    lineHeight: 16,
  },
  activeBadge: {
    backgroundColor: '#06B6D4',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  activeBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#080B11',
  },
  installBox: {
    backgroundColor: 'rgba(6, 182, 212, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(6, 182, 212, 0.25)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  installTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  installIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(6, 182, 212, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  installTextCol: {
    flex: 1,
  },
  installTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  installDesc: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 2,
    lineHeight: 16,
  },
  installButton: {
    backgroundColor: '#06B6D4',
    borderRadius: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  installButtonText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#080B11',
  },
});
