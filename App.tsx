import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { User, JobRole, RankedCandidate, ScoringWeights } from './src/types';
import { mobileStorage } from './src/services/storage';
import { mobileApi } from './src/services/api';
import { DEFAULT_PRESET_ROLES } from './src/data/seedData';

// Components & Screens
import { Header } from './src/components/Header';
import { RoleSelectorModal } from './src/components/RoleSelectorModal';
import { DemoTourModal } from './src/components/DemoTourModal';
import { CandidateExplorerModal } from './src/components/CandidateExplorerModal';
import { AddCandidateModal } from './src/components/AddCandidateModal';
import { AddJDModal } from './src/components/AddJDModal';
import { ConfirmModal } from './src/components/ConfirmModal';
import { WorkspaceModal } from './src/components/WorkspaceModal';

import { LoginScreen } from './src/screens/LoginScreen';
import { DashboardScreen } from './src/screens/DashboardScreen';
import { RankingScreen } from './src/screens/RankingScreen';
import { TalentLensScreen } from './src/screens/TalentLensScreen';
import { WhatIfSimulatorScreen } from './src/screens/WhatIfSimulatorScreen';
import { IntelligenceHubScreen } from './src/screens/IntelligenceHubScreen';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'ranking' | 'talent_lens' | 'what_if' | 'hub'>('dashboard');

  const [currentRoleId, setCurrentRoleId] = useState<string>('job_backend_core');
  const [availableRoles, setAvailableRoles] = useState<JobRole[]>(DEFAULT_PRESET_ROLES);
  const [candidates, setCandidates] = useState<RankedCandidate[]>([]);
  const [workspaceMode, setWorkspaceMode] = useState<'production' | 'demo'>('production');
  const [loading, setLoading] = useState(true);

  // Modals
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [isDemoTourOpen, setIsDemoTourOpen] = useState(false);
  const [isAddCandidateOpen, setIsAddCandidateOpen] = useState(false);
  const [isAddJDOpen, setIsAddJDOpen] = useState(false);
  const [isWorkspaceModalOpen, setIsWorkspaceModalOpen] = useState(false);
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);
  const [simulatorCandidateId, setSimulatorCandidateId] = useState<string>('cand_elena');

  // Unified Confirm Modal state (works 100% on web and mobile!)
  const [confirmConfig, setConfirmConfig] = useState<{
    visible: boolean;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    isDestructive?: boolean;
    onConfirm: () => Promise<void> | void;
  }>({
    visible: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  // Load initial persistent state
  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    setLoading(true);
    try {
      const user = await mobileStorage.getCurrentUser();
      if (user) setCurrentUser(user);

      const mode = await mobileStorage.getWorkspaceMode();
      setWorkspaceMode(mode);

      const roles = await mobileStorage.getAllRoles();
      setAvailableRoles(roles);

      const storedRoleId = await mobileStorage.getCurrentRoleId();
      setCurrentRoleId(storedRoleId);

      const ranked = await mobileApi.getCandidates(storedRoleId);
      setCandidates(ranked);
    } catch (e) {
      console.error('Initialization error:', e);
    } finally {
      setLoading(false);
    }
  };

  const reloadCandidates = async (roleId: string = currentRoleId) => {
    try {
      const ranked = await mobileApi.getCandidates(roleId);
      setCandidates(ranked);
    } catch (e) {
      console.error('Reload candidates error:', e);
    }
  };

  const handleSelectRole = async (roleId: string) => {
    setCurrentRoleId(roleId);
    await mobileStorage.setCurrentRoleId(roleId);
    setLoading(true);
    try {
      const ranked = await mobileApi.getCandidates(roleId);
      setCandidates(ranked);
    } catch (e) {
      console.error('Role switch error:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleAddCustomRole = async (newRole: JobRole) => {
    await mobileStorage.saveCustomRole(newRole);
    const updated = await mobileStorage.getAllRoles();
    setAvailableRoles(updated);
    await handleSelectRole(newRole.id);
  };

  const handleCandidateAdded = async () => {
    await reloadCandidates(currentRoleId);
  };

  const handleDeleteCandidate = (candidateId: string) => {
    const target = candidates.find((c) => c.id === candidateId);
    const name = target?.name || 'this candidate';

    setConfirmConfig({
      visible: true,
      title: 'Remove Candidate',
      message: `Are you sure you want to dismiss ${name} from active rankings?`,
      confirmText: 'Remove',
      isDestructive: true,
      onConfirm: async () => {
        await mobileApi.deleteCandidate(candidateId);
        await reloadCandidates(currentRoleId);
        setConfirmConfig((prev) => ({ ...prev, visible: false }));
      },
    });
  };

  const handleClearSampleData = () => {
    setConfirmConfig({
      visible: true,
      title: 'Clear Sample Data',
      message: 'This will wipe all 30 demo benchmark profiles and switch to a clean production workspace. Real candidates you ingested will remain.',
      confirmText: 'Clear Sample Data',
      isDestructive: true,
      onConfirm: async () => {
        await mobileApi.clearAllSampleData();
        setWorkspaceMode('production');
        await reloadCandidates(currentRoleId);
        setConfirmConfig((prev) => ({ ...prev, visible: false }));
      },
    });
  };

  const handleClearAllCandidates = () => {
    setConfirmConfig({
      visible: true,
      title: 'Wipe All Candidates',
      message: 'Are you sure you want to completely empty the candidate pool (0 candidates)?',
      confirmText: 'Wipe All',
      isDestructive: true,
      onConfirm: async () => {
        await mobileApi.clearAllCandidates();
        setWorkspaceMode('production');
        await reloadCandidates(currentRoleId);
        setConfirmConfig((prev) => ({ ...prev, visible: false }));
      },
    });
  };

  const handleLoadDemoData = async () => {
    await mobileApi.resetToDemoData();
    setWorkspaceMode('demo');
    await reloadCandidates(currentRoleId);
  };

  const handleSwitchWorkspaceMode = async (mode: 'production' | 'demo') => {
    if (mode === 'production') {
      handleClearSampleData();
    } else {
      await handleLoadDemoData();
    }
  };

  const handleTriggerInstallApp = () => {
    if (typeof window !== 'undefined' && (window as any).triggerInstallApp) {
      (window as any).triggerInstallApp();
    } else {
      setConfirmConfig({
        visible: true,
        title: 'Install TalentPrism AI App',
        message: 'To install on your mobile device:\n\n• Android Chrome: Tap the top menu (⋮) and select "Install App" or "Add to Home screen"\n• iPhone Safari: Tap the Share button at the bottom and select "Add to Home Screen"\n\nThe app will launch in standalone fullscreen with zero browser address bars!',
        confirmText: 'Understood',
        isDestructive: false,
        onConfirm: () => {
          setConfirmConfig((prev) => ({ ...prev, visible: false }));
        },
      });
    }
  };

  const handleOpenSimulator = (candidateId?: string) => {
    if (candidateId) setSimulatorCandidateId(candidateId);
    setActiveTab('what_if');
  };

  const handleSelectCandidate = (candidateId: string) => {
    setSelectedCandidateId(candidateId);
  };

  const handleLogin = async (user: User) => {
    await mobileStorage.setCurrentUser(user);
    setCurrentUser(user);
  };

  const handleLogout = async () => {
    await mobileStorage.setCurrentUser(null);
    setCurrentUser(null);
  };

  const handleOpenUserProfile = () => {
    if (!currentUser) return;
    setConfirmConfig({
      visible: true,
      title: currentUser.name,
      message: `${currentUser.role}\n${currentUser.organization}\nDepartment: ${currentUser.department || 'Talent Acquisition'}\n\nWould you like to logout and switch persona?`,
      confirmText: 'Logout',
      cancelText: 'Stay',
      isDestructive: true,
      onConfirm: async () => {
        await handleLogout();
        setConfirmConfig((prev) => ({ ...prev, visible: false }));
      },
    });
  };

  const handleApplyWeights = async (newWeights: ScoringWeights) => {
    await mobileStorage.saveWeights(newWeights);
    const ranked = await mobileApi.getCandidates(currentRoleId, newWeights);
    setCandidates(ranked);
  };

  const currentRole = availableRoles.find((r) => r.id === currentRoleId) || null;

  // Unauthenticated screen
  if (!currentUser) {
    return (
      <SafeAreaProvider>
        <StatusBar barStyle="light-content" backgroundColor="#080B11" />
        <LoginScreen onLogin={handleLogin} />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="light-content" backgroundColor="#080B11" />

        {/* Global Application Header */}
        <Header
          currentRole={currentRole}
          currentUser={currentUser}
          applicantCount={candidates.length}
          workspaceMode={workspaceMode}
          onOpenRoleSelector={() => setIsRoleModalOpen(true)}
          onOpenDemoTour={() => setIsDemoTourOpen(true)}
          onOpenAddCandidate={() => setIsAddCandidateOpen(true)}
          onOpenAddJD={() => setIsAddJDOpen(true)}
          onOpenWorkspace={() => setIsWorkspaceModalOpen(true)}
          onTriggerInstallApp={handleTriggerInstallApp}
          onOpenUserProfile={handleOpenUserProfile}
        />

        {/* Active Screen Content */}
        <View style={styles.mainContent}>
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#06B6D4" />
              <Text style={styles.loadingText}>Calibrating Multi-Source Intelligence...</Text>
            </View>
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <DashboardScreen
                  currentRole={currentRole}
                  candidates={candidates}
                  workspaceMode={workspaceMode}
                  onSelectCandidate={handleSelectCandidate}
                  onOpenSimulator={handleOpenSimulator}
                  onNavigateTab={(tab) => setActiveTab(tab as any)}
                  onOpenDemoTour={() => setIsDemoTourOpen(true)}
                  onOpenAddCandidate={() => setIsAddCandidateOpen(true)}
                  onOpenAddJD={() => setIsAddJDOpen(true)}
                  onDeleteCandidate={handleDeleteCandidate}
                  onOpenWorkspace={() => setIsWorkspaceModalOpen(true)}
                  onClearSampleData={handleClearSampleData}
                  onLoadDemoData={handleLoadDemoData}
                />
              )}

              {activeTab === 'ranking' && (
                <RankingScreen
                  candidates={candidates}
                  currentRole={currentRole}
                  workspaceMode={workspaceMode}
                  onSelectCandidate={handleSelectCandidate}
                  onOpenSimulator={handleOpenSimulator}
                  onDeleteCandidate={handleDeleteCandidate}
                  onOpenAddCandidate={() => setIsAddCandidateOpen(true)}
                  onLoadDemoData={handleLoadDemoData}
                  onClearSampleData={handleClearSampleData}
                />
              )}

              {activeTab === 'talent_lens' && (
                <TalentLensScreen
                  candidates={candidates}
                  onSelectCandidate={handleSelectCandidate}
                  onOpenSimulator={handleOpenSimulator}
                  onOpenAddCandidate={() => setIsAddCandidateOpen(true)}
                  onLoadDemoData={handleLoadDemoData}
                />
              )}

              {activeTab === 'what_if' && (
                <WhatIfSimulatorScreen
                  candidates={candidates}
                  currentRole={currentRole}
                  initialCandidateId={simulatorCandidateId}
                  onSelectCandidate={handleSelectCandidate}
                  onApplyWeights={handleApplyWeights}
                  onOpenAddCandidate={() => setIsAddCandidateOpen(true)}
                  onLoadDemoData={handleLoadDemoData}
                />
              )}

              {activeTab === 'hub' && (
                <IntelligenceHubScreen
                  candidates={candidates}
                  currentRole={currentRole}
                  onSelectCandidate={handleSelectCandidate}
                  onOpenSimulator={handleOpenSimulator}
                />
              )}
            </>
          )}
        </View>

        {/* Bottom Tab Navigation Bar */}
        <View style={styles.bottomBar}>
          <TouchableOpacity
            style={[styles.bottomTab, activeTab === 'dashboard' && styles.bottomTabActive]}
            onPress={() => setActiveTab('dashboard')}
            activeOpacity={0.8}
          >
            <Ionicons
              name={activeTab === 'dashboard' ? 'grid' : 'grid-outline'}
              size={20}
              color={activeTab === 'dashboard' ? '#06B6D4' : '#64748B'}
            />
            <Text style={[styles.bottomTabText, activeTab === 'dashboard' && styles.bottomTabTextActive]}>
              Dashboard
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.bottomTab, activeTab === 'ranking' && styles.bottomTabActive]}
            onPress={() => setActiveTab('ranking')}
            activeOpacity={0.8}
          >
            <Ionicons
              name={activeTab === 'ranking' ? 'trophy' : 'trophy-outline'}
              size={20}
              color={activeTab === 'ranking' ? '#06B6D4' : '#64748B'}
            />
            <Text style={[styles.bottomTabText, activeTab === 'ranking' && styles.bottomTabTextActive]}>
              Rankings
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.bottomTab, activeTab === 'talent_lens' && styles.bottomTabActive]}
            onPress={() => setActiveTab('talent_lens')}
            activeOpacity={0.8}
          >
            <Ionicons
              name={activeTab === 'talent_lens' ? 'sparkles' : 'sparkles-outline'}
              size={20}
              color={activeTab === 'talent_lens' ? '#A855F7' : '#64748B'}
            />
            <Text
              style={[
                styles.bottomTabText,
                activeTab === 'talent_lens' && { color: '#C084FC', fontWeight: '800' },
              ]}
            >
              Talent Lens
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.bottomTab, activeTab === 'what_if' && styles.bottomTabActive]}
            onPress={() => setActiveTab('what_if')}
            activeOpacity={0.8}
          >
            <Ionicons
              name={activeTab === 'what_if' ? 'flask' : 'flask-outline'}
              size={20}
              color={activeTab === 'what_if' ? '#06B6D4' : '#64748B'}
            />
            <Text style={[styles.bottomTabText, activeTab === 'what_if' && styles.bottomTabTextActive]}>
              What-If Lab
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.bottomTab, activeTab === 'hub' && styles.bottomTabActive]}
            onPress={() => setActiveTab('hub')}
            activeOpacity={0.8}
          >
            <Ionicons
              name={activeTab === 'hub' ? 'layers' : 'layers-outline'}
              size={20}
              color={activeTab === 'hub' ? '#06B6D4' : '#64748B'}
            />
            <Text style={[styles.bottomTabText, activeTab === 'hub' && styles.bottomTabTextActive]}>
              Intel Hub
            </Text>
          </TouchableOpacity>
        </View>

        {/* Global Modals */}
        <RoleSelectorModal
          visible={isRoleModalOpen}
          currentRoleId={currentRoleId}
          roles={availableRoles}
          onClose={() => setIsRoleModalOpen(false)}
          onSelectRole={handleSelectRole}
          onAddCustomRole={handleAddCustomRole}
        />

        <DemoTourModal
          visible={isDemoTourOpen}
          onClose={() => setIsDemoTourOpen(false)}
          onOpenCandidate={handleSelectCandidate}
          onOpenSimulator={handleOpenSimulator}
        />

        <CandidateExplorerModal
          visible={!!selectedCandidateId}
          candidateId={selectedCandidateId}
          onClose={() => setSelectedCandidateId(null)}
          onOpenSimulator={handleOpenSimulator}
        />

        <AddCandidateModal
          visible={isAddCandidateOpen}
          onClose={() => setIsAddCandidateOpen(false)}
          onCandidateAdded={handleCandidateAdded}
        />

        <AddJDModal
          visible={isAddJDOpen}
          onClose={() => setIsAddJDOpen(false)}
          onRoleCreated={handleAddCustomRole}
        />

        <WorkspaceModal
          visible={isWorkspaceModalOpen}
          workspaceMode={workspaceMode}
          candidateCount={candidates.length}
          onClose={() => setIsWorkspaceModalOpen(false)}
          onSwitchMode={handleSwitchWorkspaceMode}
          onClearSampleData={handleClearSampleData}
          onClearAllCandidates={handleClearAllCandidates}
          onTriggerInstallApp={handleTriggerInstallApp}
        />

        <ConfirmModal
          visible={confirmConfig.visible}
          title={confirmConfig.title}
          message={confirmConfig.message}
          confirmText={confirmConfig.confirmText}
          cancelText={confirmConfig.cancelText}
          isDestructive={confirmConfig.isDestructive}
          onConfirm={confirmConfig.onConfirm}
          onCancel={() => setConfirmConfig((prev) => ({ ...prev, visible: false }))}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#080B11',
  },
  mainContent: {
    flex: 1,
    backgroundColor: '#080B11',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    color: '#94A3B8',
    fontSize: 12,
  },
  bottomBar: {
    flexDirection: 'row',
    backgroundColor: '#0F172A',
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
    paddingVertical: 6,
    paddingBottom: 8,
  },
  bottomTab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    gap: 3,
  },
  bottomTabActive: {},
  bottomTabText: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '600',
  },
  bottomTabTextActive: {
    color: '#38BDF8',
    fontWeight: '800',
  },
});
