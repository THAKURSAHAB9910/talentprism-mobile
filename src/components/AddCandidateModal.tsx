import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { parseResumeText, ParsedResumeResult } from '../services/resumeParser';
import { mobileApi } from '../services/api';
import { pickAndParseDocument } from '../services/fileParser';

interface AddCandidateModalProps {
  visible: boolean;
  onClose: () => void;
  onCandidateAdded: () => void;
}

export const AddCandidateModal: React.FC<AddCandidateModalProps> = ({
  visible,
  onClose,
  onCandidateAdded,
}) => {
  const [entryMode, setEntryMode] = useState<'upload' | 'paste'>('upload');
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [uploadedFileSize, setUploadedFileSize] = useState(0);

  const [isExtracting, setIsExtracting] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [parseResult, setParseResult] = useState<ParsedResumeResult | null>(null);

  const sampleResume = `Senior Backend Engineer with 5 years of experience building high-scale Python microservices.
At CloudScale Systems, architected distributed REST APIs handling 30,000 req/sec with FastAPI and PostgreSQL.
Designed partitioned database schemas in SQL and optimized slow query plans, reducing 99th percentile query latency by 65%.
Integrated Redis distributed caching tier for rate limiting and session tokens.
Implemented Docker containerization and CI/CD pipelines with GitHub Actions.
Explored Kubernetes cluster orchestration and deployed custom stateful services.`;

  const handleUseSample = () => {
    setName('Alex Chen');
    setTitle('Senior Distributed Backend Engineer');
    setCompany('CloudScale Systems');
    setResumeText(sampleResume);
    setUploadedFileName('sample_alex_chen_resume.pdf');
    setUploadedFileSize(142000);
    setErrorMessage('');
  };

  const handleFileUpload = async () => {
    setErrorMessage('');
    setIsExtracting(true);
    try {
      const res = await pickAndParseDocument('resume');
      setUploadedFileName(res.fileName);
      setUploadedFileSize(res.fileSize);
      setResumeText(res.text);

      const detectedName = res.extractedMeta.name || name;
      const detectedTitle = res.extractedMeta.title || title;
      const detectedCompany = res.extractedMeta.company || company;

      setName(detectedName);
      setTitle(detectedTitle);
      setCompany(detectedCompany);

      // Automatically run SkillProof Evidence Analysis!
      setIsAnalyzing(true);
      setTimeout(() => {
        try {
          const result = parseResumeText(res.text, detectedName, undefined, detectedTitle, detectedCompany);
          setParseResult(result);
        } catch {
          setErrorMessage('Could not extract skill evidence from this document.');
        } finally {
          setIsAnalyzing(false);
        }
      }, 300);
    } catch (err: any) {
      if (err.message !== 'File selection cancelled') {
        setErrorMessage(err.message || 'Failed to read uploaded resume file.');
      }
    } finally {
      setIsExtracting(false);
    }
  };

  const handleAnalyzeResume = () => {
    setErrorMessage('');
    if (!name.trim() || !resumeText.trim()) {
      setErrorMessage('Please provide candidate name and resume text.');
      return;
    }

    setIsAnalyzing(true);
    setTimeout(() => {
      try {
        const result = parseResumeText(resumeText, name, undefined, title, company);
        setParseResult(result);
      } catch {
        setErrorMessage('Failed to parse resume text.');
      } finally {
        setIsAnalyzing(false);
      }
    }, 400);
  };

  const handleConfirmAdd = async () => {
    if (!parseResult) return;
    try {
      await mobileApi.addCandidate(parseResult.candidate);
      setSuccessMessage(`${parseResult.candidate.name} ingested successfully!`);
      setTimeout(() => {
        onCandidateAdded();
        handleClose();
      }, 700);
    } catch {
      setErrorMessage('Failed to save candidate to active pipeline.');
    }
  };

  const handleClose = () => {
    setName('');
    setTitle('');
    setCompany('');
    setResumeText('');
    setUploadedFileName('');
    setUploadedFileSize(0);
    setErrorMessage('');
    setSuccessMessage('');
    setParseResult(null);
    setEntryMode('upload');
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={handleClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <Ionicons name="document-attach" size={20} color="#06B6D4" />
              <Text style={styles.headerTitle}>Upload & Ingest Real Resume</Text>
            </View>
            <TouchableOpacity onPress={handleClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color="#94A3B8" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
            {/* Mode Switcher Tabs */}
            {!parseResult && (
              <View style={styles.modeTabs}>
                <TouchableOpacity
                  style={[styles.modeTab, entryMode === 'upload' && styles.modeTabActive]}
                  onPress={() => setEntryMode('upload')}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name="cloud-upload"
                    size={14}
                    color={entryMode === 'upload' ? '#080B11' : '#94A3B8'}
                  />
                  <Text style={[styles.modeTabText, entryMode === 'upload' && styles.modeTabTextActive]}>
                    Upload File (.pdf / .docx)
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.modeTab, entryMode === 'paste' && styles.modeTabActive]}
                  onPress={() => setEntryMode('paste')}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name="create-outline"
                    size={14}
                    color={entryMode === 'paste' ? '#080B11' : '#94A3B8'}
                  />
                  <Text style={[styles.modeTabText, entryMode === 'paste' && styles.modeTabTextActive]}>
                    Paste Resume Text
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Error Message */}
            {errorMessage.length > 0 && (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={16} color="#F43F5E" />
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            )}

            {/* Success Message */}
            {successMessage.length > 0 && (
              <View style={styles.successBanner}>
                <Ionicons name="checkmark-circle" size={18} color="#10B981" />
                <Text style={styles.successTitle}>{successMessage}</Text>
              </View>
            )}

            {!parseResult ? (
              <View style={styles.form}>
                {/* UPLOAD MODE */}
                {entryMode === 'upload' && (
                  <View style={styles.uploadSection}>
                    <TouchableOpacity
                      style={[styles.dropZone, isExtracting && styles.dropZoneActive]}
                      onPress={handleFileUpload}
                      activeOpacity={0.85}
                    >
                      <View style={styles.cloudIconCircle}>
                        {isExtracting ? (
                          <ActivityIndicator size="small" color="#06B6D4" />
                        ) : (
                          <Ionicons name="cloud-upload" size={32} color="#06B6D4" />
                        )}
                      </View>

                      <Text style={styles.dropZoneTitle}>
                        {isExtracting ? 'Extracting Resume Text...' : 'Tap to Upload Resume File'}
                      </Text>
                      <Text style={styles.dropZoneSub}>
                        Supports PDF (.pdf), Word (.docx, .doc), or Text (.txt, .rtf)
                      </Text>

                      <View style={styles.chooseFileBtn}>
                        <Ionicons name="folder-open-outline" size={14} color="#080B11" />
                        <Text style={styles.chooseFileBtnText}>Browse Device Files</Text>
                      </View>
                    </TouchableOpacity>

                    {uploadedFileName.length > 0 && (
                      <View style={styles.uploadedFilePill}>
                        <Ionicons name="document-text" size={16} color="#10B981" />
                        <View style={{ flex: 1 }}>
                          <Text style={styles.uploadedFileName} numberOfLines={1}>
                            {uploadedFileName}
                          </Text>
                          <Text style={styles.uploadedFileSize}>
                            {Math.round(uploadedFileSize / 1024)} KB • Extracted & Ready
                          </Text>
                        </View>
                        <Ionicons name="checkmark-circle" size={18} color="#10B981" />
                      </View>
                    )}

                    <View style={styles.orRow}>
                      <View style={styles.orLine} />
                      <Text style={styles.orText}>OR TEST WITH SAMPLE</Text>
                      <View style={styles.orLine} />
                    </View>

                    <TouchableOpacity onPress={handleUseSample} style={styles.fillSampleBtn}>
                      <Ionicons name="sparkles" size={13} color="#C084FC" />
                      <Text style={styles.fillSampleBtnText}>Auto-Fill Production Sample (Alex Chen)</Text>
                    </TouchableOpacity>
                  </View>
                )}

                {/* Candidate Metadata Input Fields */}
                <Text style={styles.fieldLabel}>Candidate Identity & Role</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Candidate Full Name (e.g. Devon Vance)"
                  placeholderTextColor="#64748B"
                  value={name}
                  onChangeText={setName}
                />

                <View style={styles.row}>
                  <TextInput
                    style={[styles.input, { flex: 1 }]}
                    placeholder="Title (e.g. Staff Backend Engineer)"
                    placeholderTextColor="#64748B"
                    value={title}
                    onChangeText={setTitle}
                  />
                  <TextInput
                    style={[styles.input, { flex: 1 }]}
                    placeholder="Current Company"
                    placeholderTextColor="#64748B"
                    value={company}
                    onChangeText={setCompany}
                  />
                </View>

                {/* PASTE MODE TEXT AREA */}
                {entryMode === 'paste' && (
                  <>
                    <View style={styles.sampleRow}>
                      <Text style={styles.fieldLabel}>Paste Resume Body</Text>
                      <TouchableOpacity onPress={handleUseSample} style={styles.sampleBtn}>
                        <Ionicons name="sparkles" size={11} color="#C084FC" />
                        <Text style={styles.sampleBtnText}>Fill Sample</Text>
                      </TouchableOpacity>
                    </View>

                    <TextInput
                      style={styles.textArea}
                      placeholder="Paste resume content, work experience, projects, and technologies..."
                      placeholderTextColor="#64748B"
                      value={resumeText}
                      onChangeText={setResumeText}
                      multiline
                      numberOfLines={8}
                    />
                  </>
                )}

                <TouchableOpacity
                  style={[styles.analyzeBtn, isAnalyzing && styles.btnDisabled]}
                  onPress={handleAnalyzeResume}
                  disabled={isAnalyzing || isExtracting}
                  activeOpacity={0.8}
                >
                  {isAnalyzing ? (
                    <ActivityIndicator size="small" color="#080B11" />
                  ) : (
                    <>
                      <Ionicons name="analytics" size={16} color="#080B11" />
                      <Text style={styles.analyzeBtnText}>
                        Run SkillProof Evidence Analysis
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            ) : (
              /* PARSED SKILLPROOF EVIDENCE PREVIEW */
              <View style={styles.preview}>
                <View style={styles.successBanner}>
                  <Ionicons name="checkmark-circle" size={18} color="#10B981" />
                  <Text style={styles.successTitle}>
                    Evidence Graph Corroborated ({parseResult.detectedSkills.length} Skills)
                  </Text>
                </View>

                {/* Candidate Overview Card */}
                <View style={styles.profileCard}>
                  <View style={styles.profileAvatar}>
                    <Text style={styles.profileAvatarText}>
                      {parseResult.candidate.name.charAt(0)}
                    </Text>
                  </View>
                  <View style={styles.profileInfo}>
                    <Text style={styles.profileName}>{parseResult.candidate.name}</Text>
                    <Text style={styles.profileTitle}>{parseResult.candidate.current_title}</Text>
                    <Text style={styles.profileCompany}>
                      {parseResult.candidate.current_company} • {parseResult.candidate.years_of_experience} yrs
                    </Text>
                  </View>
                  <View style={styles.overallEvidenceBox}>
                    <Text style={styles.overallEvidenceVal}>
                      {Math.round(parseResult.candidate.raw_evidence_strength)}%
                    </Text>
                    <Text style={styles.overallEvidenceLabel}>EVIDENCE</Text>
                  </View>
                </View>

                {/* Detected Skills Breakdown */}
                <Text style={styles.sectionTitle}>Multi-Source Corroborated Skills</Text>
                <View style={styles.skillsList}>
                  {parseResult.detectedSkills.map((sk) => {
                    const statusColor =
                      sk.classification === 'COMPANY_VALIDATED'
                        ? '#10B981'
                        : sk.classification === 'CONTEXTUALLY_SUPPORTED'
                        ? '#06B6D4'
                        : '#F59E0B';

                    return (
                      <View key={sk.skill} style={styles.skillItem}>
                        <View style={styles.skillItemTop}>
                          <Text style={styles.skillName}>{sk.skill}</Text>
                          <View style={[styles.statusBadge, { borderColor: statusColor }]}>
                            <Text style={[styles.statusText, { color: statusColor }]}>
                              {sk.classification.replace('_', ' ')}
                            </Text>
                          </View>
                        </View>

                        <View style={styles.evidenceTrack}>
                          <View
                            style={[
                              styles.evidenceFill,
                              { width: `${sk.score}%`, backgroundColor: statusColor },
                            ]}
                          />
                        </View>

                        <Text style={styles.contextSnippet} numberOfLines={2}>
                          "{sk.snippet}"
                        </Text>
                      </View>
                    );
                  })}
                </View>

                {/* Action Buttons */}
                <View style={styles.actionRow}>
                  <TouchableOpacity
                    style={styles.reEditBtn}
                    onPress={() => setParseResult(null)}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="arrow-back" size={14} color="#94A3B8" />
                    <Text style={styles.reEditBtnText}>Re-Edit</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.confirmBtn}
                    onPress={handleConfirmAdd}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="checkmark-done" size={16} color="#080B11" />
                    <Text style={styles.confirmBtnText}>Ingest into Candidate Pool</Text>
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
    backgroundColor: 'rgba(5, 7, 11, 0.85)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#0F172A',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderColor: '#1E293B',
    maxHeight: '90%',
    padding: 20,
    paddingBottom: 30,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  closeBtn: {
    padding: 6,
  },
  body: {
    maxHeight: 520,
  },
  modeTabs: {
    flexDirection: 'row',
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
    gap: 4,
  },
  modeTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: 8,
  },
  modeTabActive: {
    backgroundColor: '#06B6D4',
  },
  modeTabText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#94A3B8',
  },
  modeTabTextActive: {
    color: '#080B11',
    fontWeight: '800',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(244, 63, 94, 0.15)',
    borderWidth: 1,
    borderColor: '#F43F5E',
    padding: 10,
    borderRadius: 10,
    marginBottom: 14,
  },
  errorText: {
    color: '#F43F5E',
    fontSize: 12,
    flex: 1,
    fontWeight: '600',
  },
  uploadSection: {
    marginBottom: 14,
  },
  dropZone: {
    backgroundColor: '#0c2238',
    borderWidth: 2,
    borderColor: '#06B6D4',
    borderStyle: 'dashed',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  dropZoneActive: {
    backgroundColor: '#082f49',
  },
  cloudIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(6, 182, 212, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  dropZoneTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#F8FAFC',
    marginBottom: 4,
  },
  dropZoneSub: {
    fontSize: 11,
    color: '#94A3B8',
    marginBottom: 12,
    textAlign: 'center',
  },
  chooseFileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#06B6D4',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
  },
  chooseFileBtnText: {
    color: '#080B11',
    fontSize: 12,
    fontWeight: '800',
  },
  uploadedFilePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#10B981',
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
  },
  uploadedFileName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  uploadedFileSize: {
    fontSize: 10,
    color: '#94A3B8',
    marginTop: 1,
  },
  orRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginVertical: 10,
  },
  orLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#1E293B',
  },
  orText: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '700',
  },
  fillSampleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#A855F7',
    paddingVertical: 10,
    borderRadius: 10,
  },
  fillSampleBtnText: {
    color: '#E9D5FF',
    fontSize: 12,
    fontWeight: '700',
  },
  form: {
    gap: 10,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#94A3B8',
    marginTop: 4,
  },
  sampleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sampleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#2e1065',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  sampleBtnText: {
    color: '#C084FC',
    fontSize: 11,
    fontWeight: '700',
  },
  input: {
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#F8FAFC',
    fontSize: 13,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  textArea: {
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#F8FAFC',
    fontSize: 12,
    height: 110,
    textAlignVertical: 'top',
  },
  analyzeBtn: {
    backgroundColor: '#06B6D4',
    paddingVertical: 12,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 6,
  },
  btnDisabled: {
    opacity: 0.6,
  },
  analyzeBtnText: {
    color: '#080B11',
    fontWeight: '800',
    fontSize: 13,
  },
  preview: {
    gap: 14,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#064e3b',
    padding: 10,
    borderRadius: 10,
  },
  successTitle: {
    color: '#A7F3D0',
    fontSize: 12,
    fontWeight: '700',
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 12,
    gap: 12,
  },
  profileAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#06B6D4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileAvatarText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#080B11',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 15,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  profileTitle: {
    fontSize: 12,
    color: '#38BDF8',
    marginTop: 1,
  },
  profileCompany: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 2,
  },
  overallEvidenceBox: {
    alignItems: 'center',
    backgroundColor: '#082f49',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  overallEvidenceVal: {
    color: '#06B6D4',
    fontSize: 16,
    fontWeight: '800',
  },
  overallEvidenceLabel: {
    color: '#38BDF8',
    fontSize: 9,
    fontWeight: '700',
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  skillsList: {
    gap: 8,
  },
  skillItem: {
    backgroundColor: '#1E293B',
    borderRadius: 10,
    padding: 10,
    gap: 6,
  },
  skillItemTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  skillName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  statusBadge: {
    borderWidth: 1,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 9,
    fontWeight: '800',
  },
  evidenceTrack: {
    height: 4,
    backgroundColor: '#0F172A',
    borderRadius: 2,
    overflow: 'hidden',
  },
  evidenceFill: {
    height: '100%',
    borderRadius: 2,
  },
  contextSnippet: {
    fontSize: 10,
    color: '#94A3B8',
    fontStyle: 'italic',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  reEditBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#1E293B',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  reEditBtnText: {
    color: '#CBD5E1',
    fontWeight: '700',
    fontSize: 12,
  },
  confirmBtn: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#06B6D4',
    paddingVertical: 12,
    borderRadius: 12,
  },
  confirmBtnText: {
    color: '#080B11',
    fontWeight: '800',
    fontSize: 13,
  },
});
