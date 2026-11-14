import AsyncStorage from '@react-native-async-storage/async-storage';
import { JobRole, JobRequirement, ScoringWeights, User, CandidateDataModel } from '../types';
import { DEFAULT_PRESET_ROLES, SEED_CANDIDATES } from '../data/seedData';
import { DEFAULT_WEIGHTS } from './scoringEngine';

const STORAGE_KEYS = {
  CURRENT_ROLE_ID: 'tp_mobile_role_id',
  CUSTOM_ROLES: 'tp_mobile_custom_roles',
  USER: 'tp_mobile_user',
  CALIBRATED_REQS: 'tp_mobile_calibrated_reqs_',
  WEIGHTS: 'tp_mobile_weights',
  ACTIVE_TAB: 'tp_mobile_active_tab',
  CUSTOM_CANDIDATES: 'tp_mobile_custom_candidates',
  DELETED_CANDIDATE_IDS: 'tp_mobile_deleted_cand_ids',
  WORKSPACE_MODE: 'tp_mobile_workspace_mode', // 'production' | 'demo'
};

const memoryCache: Record<string, string> = {
  [STORAGE_KEYS.CURRENT_ROLE_ID]: 'job_backend_core',
  [STORAGE_KEYS.ACTIVE_TAB]: 'dashboard',
  [STORAGE_KEYS.WORKSPACE_MODE]: 'production', // Default to clean PRODUCTION workspace (no fake data!)
  [STORAGE_KEYS.USER]: JSON.stringify({
    name: 'Vishesh (Recruiter)',
    email: 'recruiter@talentprism.ai',
    role: 'Talent Acquisition Lead',
    organization: 'Prism Global Tech',
    badge: 'CORE RECRUITER',
    department: 'Engineering Hiring',
  }),
};

export const mobileStorage = {
  async getItem(key: string): Promise<string | null> {
    try {
      const val = await AsyncStorage.getItem(key);
      if (val !== null) {
        memoryCache[key] = val;
        return val;
      }
      return memoryCache[key] || null;
    } catch {
      return memoryCache[key] || null;
    }
  },

  async setItem(key: string, value: string): Promise<void> {
    memoryCache[key] = value;
    try {
      await AsyncStorage.setItem(key, value);
    } catch (e) {
      console.warn('Storage setItem warning:', e);
    }
  },

  async removeItem(key: string): Promise<void> {
    delete memoryCache[key];
    try {
      await AsyncStorage.removeItem(key);
    } catch (e) {
      console.warn('Storage removeItem warning:', e);
    }
  },

  // Workspace Mode: 'production' (Real data only) vs 'demo' (Pre-loaded 30 demo candidates)
  async getWorkspaceMode(): Promise<'production' | 'demo'> {
    const raw = await this.getItem(STORAGE_KEYS.WORKSPACE_MODE);
    if (!raw) {
      await this.setItem(STORAGE_KEYS.WORKSPACE_MODE, 'production');
      return 'production';
    }
    return (raw as 'production' | 'demo') || 'production';
  },

  async setWorkspaceMode(mode: 'production' | 'demo'): Promise<void> {
    await this.setItem(STORAGE_KEYS.WORKSPACE_MODE, mode);
  },

  async clearAllSampleData(): Promise<void> {
    await this.setWorkspaceMode('production');
    await this.setItem(STORAGE_KEYS.DELETED_CANDIDATE_IDS, JSON.stringify([]));
  },

  async resetToDemoData(): Promise<void> {
    await this.setWorkspaceMode('demo');
    await this.setItem(STORAGE_KEYS.DELETED_CANDIDATE_IDS, JSON.stringify([]));
  },

  async getCurrentUser(): Promise<User | null> {
    const raw = await this.getItem(STORAGE_KEYS.USER);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },

  async setCurrentUser(user: User | null): Promise<void> {
    if (!user) {
      await this.removeItem(STORAGE_KEYS.USER);
    } else {
      await this.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    }
  },

  async getCurrentRoleId(): Promise<string> {
    return (await this.getItem(STORAGE_KEYS.CURRENT_ROLE_ID)) || 'job_backend_core';
  },

  async setCurrentRoleId(roleId: string): Promise<void> {
    await this.setItem(STORAGE_KEYS.CURRENT_ROLE_ID, roleId);
  },

  async getCustomRoles(): Promise<JobRole[]> {
    const raw = await this.getItem(STORAGE_KEYS.CUSTOM_ROLES);
    if (!raw) return [];
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  },

  async saveCustomRole(role: JobRole): Promise<void> {
    const roles = await this.getCustomRoles();
    const existingIdx = roles.findIndex((r) => r.id === role.id);
    if (existingIdx >= 0) {
      roles[existingIdx] = role;
    } else {
      roles.push(role);
    }
    await this.setItem(STORAGE_KEYS.CUSTOM_ROLES, JSON.stringify(roles));
  },

  async getAllRoles(): Promise<JobRole[]> {
    const custom = await this.getCustomRoles();
    const map = new Map<string, JobRole>();
    DEFAULT_PRESET_ROLES.forEach((r) => map.set(r.id, r));
    custom.forEach((r) => map.set(r.id, r));
    return Array.from(map.values());
  },

  async getCustomCandidates(): Promise<CandidateDataModel[]> {
    const raw = await this.getItem(STORAGE_KEYS.CUSTOM_CANDIDATES);
    if (!raw) return [];
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  },

  async saveCustomCandidate(candidate: CandidateDataModel): Promise<void> {
    const list = await this.getCustomCandidates();
    const idx = list.findIndex((c) => c.id === candidate.id);
    if (idx >= 0) {
      list[idx] = candidate;
    } else {
      list.unshift(candidate);
    }
    await this.setItem(STORAGE_KEYS.CUSTOM_CANDIDATES, JSON.stringify(list));
  },

  async getDeletedCandidateIds(): Promise<string[]> {
    const raw = await this.getItem(STORAGE_KEYS.DELETED_CANDIDATE_IDS);
    if (!raw) return [];
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  },

  async deleteCandidateId(candidateId: string): Promise<void> {
    // Remove from custom candidates if present
    const custom = await this.getCustomCandidates();
    const updatedCustom = custom.filter((c) => c.id !== candidateId);
    await this.setItem(STORAGE_KEYS.CUSTOM_CANDIDATES, JSON.stringify(updatedCustom));

    // Also record in deletedIds
    const ids = await this.getDeletedCandidateIds();
    if (!ids.includes(candidateId)) {
      ids.push(candidateId);
      await this.setItem(STORAGE_KEYS.DELETED_CANDIDATE_IDS, JSON.stringify(ids));
    }
  },

  async clearAllCandidates(): Promise<void> {
    await this.setItem(STORAGE_KEYS.CUSTOM_CANDIDATES, JSON.stringify([]));
    await this.setItem(STORAGE_KEYS.DELETED_CANDIDATE_IDS, JSON.stringify([]));
    await this.setWorkspaceMode('production');
  },

  async getAllCandidates(): Promise<CandidateDataModel[]> {
    const mode = await this.getWorkspaceMode();
    const custom = await this.getCustomCandidates();
    const deletedIds = await this.getDeletedCandidateIds();

    let pool: CandidateDataModel[] = [];
    if (mode === 'production') {
      // Clean slate: ONLY real user-uploaded candidates! Zero fake demo candidates!
      pool = custom;
    } else {
      // Demo mode: custom candidates + seed candidates
      pool = [...custom, ...SEED_CANDIDATES];
    }

    return pool.filter((c) => !deletedIds.includes(c.id));
  },

  async getWeights(): Promise<ScoringWeights> {
    const raw = await this.getItem(STORAGE_KEYS.WEIGHTS);
    if (!raw) return DEFAULT_WEIGHTS;
    try {
      return JSON.parse(raw);
    } catch {
      return DEFAULT_WEIGHTS;
    }
  },

  async saveWeights(weights: ScoringWeights): Promise<void> {
    await this.setItem(STORAGE_KEYS.WEIGHTS, JSON.stringify(weights));
  },
};
