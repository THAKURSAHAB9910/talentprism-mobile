import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { User, JobRole } from '../types';

interface HeaderProps {
  currentRole: JobRole | null;
  currentUser: User | null;
  applicantCount: number;
  workspaceMode?: 'production' | 'demo';
  onOpenRoleSelector: () => void;
  onOpenDemoTour: () => void;
  onOpenUserProfile: () => void;
  onOpenAddCandidate: () => void;
  onOpenAddJD: () => void;
  onOpenWorkspace?: () => void;
  onTriggerInstallApp?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentRole,
  currentUser,
  applicantCount,
  workspaceMode = 'production',
  onOpenRoleSelector,
  onOpenDemoTour,
  onOpenUserProfile,
  onOpenAddCandidate,
  onOpenAddJD,
  onOpenWorkspace,
  onTriggerInstallApp,
}) => {
  const roleTitle = currentRole ? currentRole.title.split('(')[0].trim() : 'No Active JD (Disconnected)';
  const isProduction = workspaceMode === 'production';

  return (
    <View style={styles.header}>
      {/* Top Bar: Brand, Workspace Mode, Action Shortcuts, Profile */}
      <View style={styles.topRow}>
        <View style={styles.brandContainer}>
          <View style={styles.logoBadge}>
            <Ionicons name="prism" size={16} color="#06B6D4" />
          </View>
          <View>
            <View style={styles.titleRow}>
              <Text style={styles.title}>TalentPrism</Text>
              <Text style={styles.titleAI}>AI</Text>
            </View>
            {onOpenWorkspace ? (
              <TouchableOpacity
                style={[styles.workspacePill, isProduction ? styles.wsProd : styles.wsDemo]}
                onPress={onOpenWorkspace}
                activeOpacity={0.8}
              >
                <Ionicons
                  name={isProduction ? 'shield-checkmark' : 'sparkles'}
                  size={9}
                  color={isProduction ? '#10B981' : '#C084FC'}
                />
                <Text style={[styles.workspacePillText, isProduction ? styles.wsTextProd : styles.wsTextDemo]}>
                  {isProduction ? 'PROD (REAL DATA)' : 'DEMO BENCHMARK'}
                </Text>
              </TouchableOpacity>
            ) : (
              <Text style={styles.subBrand}>SkillProof Engine</Text>
            )}
          </View>
        </View>

        <View style={styles.actionsContainer}>
          {/* Quick Add Candidate Action */}
          <TouchableOpacity style={styles.addBtn} onPress={onOpenAddCandidate} activeOpacity={0.8}>
            <Ionicons name="person-add" size={12} color="#080B11" />
            <Text style={styles.addBtnText}>+ Resume</Text>
          </TouchableOpacity>

          {/* Quick Add JD Action */}
          <TouchableOpacity style={styles.addJdBtn} onPress={onOpenAddJD} activeOpacity={0.8}>
            <Ionicons name="add" size={13} color="#38BDF8" />
            <Text style={styles.addJdBtnText}>+ JD</Text>
          </TouchableOpacity>

          {/* Quick Workspace Switcher / Clear Sample Data */}
          {onOpenWorkspace && (
            <TouchableOpacity style={styles.workspaceBtn} onPress={onOpenWorkspace} activeOpacity={0.8}>
              <Ionicons name="layers-outline" size={14} color="#06B6D4" />
            </TouchableOpacity>
          )}

          {/* Recruiter Avatar */}
          <TouchableOpacity style={styles.profileButton} onPress={onOpenUserProfile} activeOpacity={0.8}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'V'}
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {/* Role Selector Pill */}
      <TouchableOpacity
        style={[styles.rolePill, !currentRole && styles.rolePillDisconnected]}
        onPress={onOpenRoleSelector}
        activeOpacity={0.8}
      >
        <View style={styles.roleLeft}>
          <Ionicons
            name={currentRole ? 'briefcase' : 'alert-circle'}
            size={14}
            color={currentRole ? '#06B6D4' : '#F59E0B'}
          />
          <Text style={styles.roleTitle} numberOfLines={1}>
            {roleTitle}
          </Text>
        </View>

        <View style={styles.roleRight}>
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{applicantCount} Applicants</Text>
          </View>
          <Ionicons name="chevron-down" size={14} color="#94A3B8" />
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#080B11',
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoBadge: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#082f49',
    borderWidth: 1,
    borderColor: '#06B6D4',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: '#F8FAFC',
    letterSpacing: -0.3,
  },
  titleAI: {
    fontSize: 16,
    fontWeight: '900',
    color: '#06B6D4',
    marginLeft: 2,
  },
  subBrand: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  workspacePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 2,
    alignSelf: 'flex-start',
  },
  wsProd: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.4)',
  },
  wsDemo: {
    backgroundColor: 'rgba(168, 85, 247, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(168, 85, 247, 0.4)',
  },
  workspacePillText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  wsTextProd: {
    color: '#10B981',
  },
  wsTextDemo: {
    color: '#C084FC',
  },
  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#06B6D4',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
  },
  addBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#080B11',
  },
  addJdBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#38BDF8',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
  },
  addJdBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#38BDF8',
  },
  workspaceBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileButton: {
    padding: 2,
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#2563EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  rolePill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  rolePillDisconnected: {
    borderColor: '#F59E0B',
  },
  roleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    marginRight: 8,
  },
  roleTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#F8FAFC',
    flex: 1,
  },
  roleRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  countBadge: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  countText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#38BDF8',
  },
});
