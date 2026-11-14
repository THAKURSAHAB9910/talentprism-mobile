import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { User } from '../types';

interface LoginScreenProps {
  onLogin: (user: User) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');

  const demoPersonas: User[] = [
    {
      name: 'Vishesh (Recruiter)',
      email: 'recruiter@talentprism.ai',
      role: 'Talent Acquisition Lead',
      organization: 'Prism Global Tech',
      badge: 'CORE RECRUITER',
      department: 'Engineering Hiring',
    },
    {
      name: 'Marcus Vance',
      email: 'marcus.vance@apexsystems.io',
      role: 'Hiring Manager & Tech Lead',
      organization: 'Apex Core Platform',
      badge: 'HIRING MANAGER',
      department: 'Backend Infrastructure',
    },
    {
      name: 'Sarah Jenkins',
      email: 'sarah.jenkins@stripeway.io',
      role: 'Senior Technical Interviewer',
      organization: 'Stripeway Systems',
      badge: 'INTERVIEWER',
      department: 'Platform Architecture',
    },
    {
      name: 'Admin System',
      email: 'admin@talentprism.ai',
      role: 'System Architect',
      organization: 'Prism AI Network',
      badge: 'ADMIN',
      department: 'Platform Operations',
    },
  ];

  const handleCustomLogin = () => {
    if (!name.trim()) return;
    onLogin({
      name: name.trim(),
      email: email.trim() || `${name.toLowerCase().replace(/\s+/g, '.')}@talentprism.ai`,
      role: 'Talent Acquisition Partner',
      organization: 'Prism Enterprise',
      badge: 'RECRUITER',
      department: 'Talent Intelligence',
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Brand Header */}
      <View style={styles.brandBox}>
        <View style={styles.logoBadge}>
          <Ionicons name="prism" size={32} color="#06B6D4" />
        </View>
        <View style={styles.titleRow}>
          <Text style={styles.titleText}>TalentPrism</Text>
          <Text style={styles.titleAiText}>AI</Text>
        </View>
        <Text style={styles.subtitleText}>SkillProof Recruitment Intelligence Mobile</Text>
      </View>

      {/* Narrative Card */}
      <View style={styles.quoteCard}>
        <Text style={styles.quoteText}>
          “A resume tells us what a candidate claims. SkillProof shows where the evidence comes from, what remains uncertain, and what an aggregate score may be hiding.”
        </Text>
      </View>

      {/* Quick 1-Tap Personas */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>1-Tap Demo Role Login</Text>
        <Text style={styles.sectionSub}>Select a pre-configured recruiter persona to enter:</Text>

        <View style={styles.personaList}>
          {demoPersonas.map((persona, idx) => (
            <TouchableOpacity
              key={idx}
              style={styles.personaCard}
              onPress={() => onLogin(persona)}
              activeOpacity={0.8}
            >
              <View style={styles.personaAvatar}>
                <Text style={styles.avatarLetter}>{persona.name.charAt(0)}</Text>
              </View>
              <View style={styles.personaInfo}>
                <Text style={styles.personaName}>{persona.name}</Text>
                <Text style={styles.personaRole}>{persona.role}</Text>
                <Text style={styles.personaOrg}>{persona.organization}</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color="#06B6D4" />
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Custom Recruiter Input */}
      <View style={styles.customForm}>
        <Text style={styles.customTitle}>Or Sign In as Custom Recruiter</Text>
        <TextInput
          style={styles.input}
          placeholder="Recruiter Full Name"
          placeholderTextColor="#64748B"
          value={name}
          onChangeText={setName}
        />
        <TextInput
          style={styles.input}
          placeholder="Corporate Email (optional)"
          placeholderTextColor="#64748B"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <TouchableOpacity
          style={[styles.customLoginBtn, !name.trim() && styles.btnDisabled]}
          onPress={handleCustomLogin}
          disabled={!name.trim()}
          activeOpacity={0.8}
        >
          <Text style={styles.customLoginBtnText}>Enter Candidate Intelligence</Text>
          <Ionicons name="arrow-forward" size={16} color="#080B11" />
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#080B11',
  },
  content: {
    padding: 20,
    paddingTop: 40,
    gap: 16,
  },
  brandBox: {
    alignItems: 'center',
    gap: 6,
  },
  logoBadge: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: '#082f49',
    borderWidth: 1.5,
    borderColor: '#06B6D4',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  titleText: {
    fontSize: 26,
    fontWeight: '800',
    color: '#F8FAFC',
    letterSpacing: -0.5,
  },
  titleAiText: {
    fontSize: 26,
    fontWeight: '800',
    color: '#06B6D4',
    marginLeft: 4,
  },
  subtitleText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  quoteCard: {
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 14,
    padding: 14,
    borderLeftWidth: 3,
    borderLeftColor: '#06B6D4',
  },
  quoteText: {
    color: '#CBD5E1',
    fontSize: 12,
    lineHeight: 18,
    fontStyle: 'italic',
  },
  sectionCard: {
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  sectionSub: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: -4,
    marginBottom: 4,
  },
  personaList: {
    gap: 8,
  },
  personaCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#131D33',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 12,
    padding: 12,
    gap: 12,
  },
  personaAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#06B6D4',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarLetter: {
    color: '#080B11',
    fontWeight: '800',
    fontSize: 16,
  },
  personaInfo: {
    flex: 1,
  },
  personaName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  personaRole: {
    fontSize: 11,
    color: '#38BDF8',
  },
  personaOrg: {
    fontSize: 10,
    color: '#64748B',
  },
  customForm: {
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    gap: 10,
    marginBottom: 30,
  },
  customTitle: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '700',
  },
  input: {
    backgroundColor: '#131D33',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 10,
    color: '#F8FAFC',
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 13,
  },
  customLoginBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#06B6D4',
    paddingVertical: 12,
    borderRadius: 10,
    gap: 8,
    marginTop: 4,
  },
  btnDisabled: {
    opacity: 0.5,
  },
  customLoginBtnText: {
    color: '#080B11',
    fontWeight: '800',
    fontSize: 13,
  },
});
