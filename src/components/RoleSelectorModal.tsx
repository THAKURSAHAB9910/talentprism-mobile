import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { JobRole } from '../types';

interface RoleSelectorModalProps {
  visible: boolean;
  currentRoleId: string;
  roles: JobRole[];
  onClose: () => void;
  onSelectRole: (roleId: string) => void;
  onAddCustomRole?: (role: JobRole) => void;
}

export const RoleSelectorModal: React.FC<RoleSelectorModalProps> = ({
  visible,
  currentRoleId,
  roles,
  onClose,
  onSelectRole,
  onAddCustomRole,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDept, setNewDept] = useState('');
  const [newSkills, setNewSkills] = useState('');

  const handleCreateRole = () => {
    if (!newTitle.trim()) return;
    const skills = newSkills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const newRole: JobRole = {
      id: `custom_role_${Date.now()}`,
      title: newTitle.trim(),
      department: newDept.trim() || 'Engineering',
      description: 'Custom recruiter calibrated job specification.',
      requirements: skills.map((s, idx) => ({
        id: `req_custom_${idx}`,
        name: s,
        category: idx < 3 ? 'REQUIRED' : 'PREFERRED',
        priority: idx === 0 ? 'Critical' : 'High',
        weight: idx < 3 ? 1.2 : 0.8,
        canonical_skill: s,
      })),
    };

    if (onAddCustomRole) {
      onAddCustomRole(newRole);
    }
    onSelectRole(newRole.id);
    setShowAddForm(false);
    setNewTitle('');
    setNewDept('');
    setNewSkills('');
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheetContainer}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <View style={styles.modalHeaderLeft}>
              <Ionicons name="briefcase" size={20} color="#06B6D4" />
              <Text style={styles.modalTitle}>Select Job Specification</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color="#94A3B8" />
            </TouchableOpacity>
          </View>

          <Text style={styles.modalSubtitle}>
            Switch target role to recalibrate candidate rankings, evidence coverage, and Talent Lens alerts in real-time.
          </Text>

          <ScrollView style={styles.roleList} showsVerticalScrollIndicator={false}>
            {roles.map((role) => {
              const isSelected = role.id === currentRoleId;
              return (
                <TouchableOpacity
                  key={role.id}
                  style={[styles.roleCard, isSelected && styles.roleCardActive]}
                  onPress={() => {
                    onSelectRole(role.id);
                    onClose();
                  }}
                  activeOpacity={0.8}
                >
                  <View style={styles.roleHeaderRow}>
                    <Text style={[styles.roleCardTitle, isSelected && styles.roleCardTitleActive]}>
                      {role.title}
                    </Text>
                    {isSelected && (
                      <View style={styles.activeCheck}>
                        <Ionicons name="checkmark-circle" size={18} color="#06B6D4" />
                      </View>
                    )}
                  </View>

                  <Text style={styles.roleCardDept}>{role.department}</Text>

                  <View style={styles.skillsRow}>
                    {role.requirements.slice(0, 5).map((req) => (
                      <View key={req.id} style={styles.skillPill}>
                        <Text style={styles.skillPillText}>{req.name}</Text>
                      </View>
                    ))}
                    {role.requirements.length > 5 && (
                      <Text style={styles.moreSkillsText}>+{role.requirements.length - 5} more</Text>
                    )}
                  </View>
                </TouchableOpacity>
              );
            })}

            {/* Disconnect JD option */}
            <TouchableOpacity
              style={[styles.roleCard, currentRoleId === 'none' && styles.roleCardActive]}
              onPress={() => {
                onSelectRole('none');
                onClose();
              }}
              activeOpacity={0.8}
            >
              <View style={styles.roleHeaderRow}>
                <Text style={styles.disconnectTitle}>Disconnect Active JD</Text>
                {currentRoleId === 'none' && (
                  <Ionicons name="checkmark-circle" size={18} color="#F59E0B" />
                )}
              </View>
              <Text style={styles.disconnectSub}>
                View raw candidate evidence strength independently of role requirements.
              </Text>
            </TouchableOpacity>

            {/* Add Custom JD Button or Form */}
            {!showAddForm ? (
              <TouchableOpacity
                style={styles.addRoleBtn}
                onPress={() => setShowAddForm(true)}
                activeOpacity={0.8}
              >
                <Ionicons name="add-circle-outline" size={18} color="#A855F7" />
                <Text style={styles.addRoleText}>Calibrate New Custom Role</Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.addForm}>
                <Text style={styles.formTitle}>Define Custom Role</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Role Title (e.g. Senior Mobile Lead)"
                  placeholderTextColor="#64748B"
                  value={newTitle}
                  onChangeText={setNewTitle}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Department (e.g. Mobile Apps)"
                  placeholderTextColor="#64748B"
                  value={newDept}
                  onChangeText={setNewDept}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Core Skills (comma separated: React Native, TypeScript, GraphQL)"
                  placeholderTextColor="#64748B"
                  value={newSkills}
                  onChangeText={setNewSkills}
                />
                <View style={styles.formActions}>
                  <TouchableOpacity
                    style={styles.cancelBtn}
                    onPress={() => setShowAddForm(false)}
                  >
                    <Text style={styles.cancelText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.createBtn} onPress={handleCreateRole}>
                    <Text style={styles.createText}>Create & Calibrate</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    backgroundColor: '#0F172A',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1,
    borderColor: '#1E293B',
    maxHeight: '85%',
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  closeBtn: {
    padding: 4,
  },
  modalSubtitle: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 6,
    marginBottom: 16,
    lineHeight: 18,
  },
  roleList: {
    marginBottom: 10,
  },
  roleCard: {
    backgroundColor: '#131D33',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
  },
  roleCardActive: {
    borderColor: '#06B6D4',
    backgroundColor: '#082f4940',
  },
  roleHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  roleCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#F1F5F9',
    flex: 1,
    marginRight: 8,
  },
  roleCardTitleActive: {
    color: '#38BDF8',
  },
  activeCheck: {
    marginLeft: 6,
  },
  roleCardDept: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
    marginBottom: 8,
  },
  skillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    alignItems: 'center',
  },
  skillPill: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  skillPillText: {
    fontSize: 10,
    color: '#94A3B8',
    fontWeight: '600',
  },
  moreSkillsText: {
    fontSize: 10,
    color: '#64748B',
    fontStyle: 'italic',
  },
  disconnectTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#F59E0B',
  },
  disconnectSub: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 4,
  },
  addRoleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2e106530',
    borderWidth: 1,
    borderColor: '#A855F760',
    borderRadius: 12,
    padding: 14,
    marginTop: 6,
    marginBottom: 20,
    gap: 8,
  },
  addRoleText: {
    color: '#C084FC',
    fontWeight: '700',
    fontSize: 13,
  },
  addForm: {
    backgroundColor: '#131D33',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#A855F740',
    marginTop: 6,
    marginBottom: 20,
    gap: 8,
  },
  formTitle: {
    color: '#F8FAFC',
    fontWeight: '700',
    fontSize: 13,
    marginBottom: 4,
  },
  input: {
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 8,
    color: '#F8FAFC',
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 12,
  },
  formActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 6,
  },
  cancelBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  cancelText: {
    color: '#94A3B8',
    fontSize: 12,
  },
  createBtn: {
    backgroundColor: '#06B6D4',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  createText: {
    color: '#080B11',
    fontWeight: '700',
    fontSize: 12,
  },
});
