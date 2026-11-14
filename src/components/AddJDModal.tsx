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
import { JobRole } from '../types';
import { parseJDText } from '../services/jdParser';
import { pickAndParseDocument } from '../services/fileParser';

interface AddJDModalProps {
  visible: boolean;
  onClose: () => void;
  onRoleCreated: (role: JobRole) => void;
}

export const AddJDModal: React.FC<AddJDModalProps> = ({
  visible,
  onClose,
  onRoleCreated,
}) => {
  const [entryMode, setEntryMode] = useState<'upload' | 'paste'>('upload');
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState('');
  const [jdText, setJdText] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [uploadedFileSize, setUploadedFileSize] = useState(0);

  const [isExtracting, setIsExtracting] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [parsedRole, setParsedRole] = useState<JobRole | null>(null);

  const sampleJD = `We are seeking a Lead Backend Architect to scale our high-throughput payment settlement engine.
Requirements:
- 5+ years building distributed backend systems in Python and FastAPI.
- Deep expertise in PostgreSQL / SQL query optimization, partitioning, and relational database schema design.
- Hands-on experience designing resilient REST APIs with JWT rate limiting and idempotency.
Preferred:
- Experience deploying production containers using Docker and multi-stage builds.
- AWS cloud infrastructure provisioning (ECS, VPC, IAM).
- In-memory caching and session clustering using Redis.
Bonus:
- Apache Kafka event streaming and Kubernetes cluster orchestration.`;

  const handleUseSample = () => {
    setTitle('Lead Backend Architect (Settlement Engine)');
    setDepartment('Payment Systems');
    setJdText(sampleJD);
    setUploadedFileName('sample_lead_backend_jd.pdf');
    setUploadedFileSize(98000);
    setErrorMessage('');
  };

  const handleFileUpload = async () => {
    setErrorMessage('');
    setIsExtracting(true);
    try {
      const res = await pickAndParseDocument('jd');
      setUploadedFileName(res.fileName);
      setUploadedFileSize(res.fileSize);
      setJdText(res.text);

      const detectedTitle = res.extractedMeta.title || title;
      const detectedDept = res.extractedMeta.department || department;

      setTitle(detectedTitle);
      setDepartment(detectedDept);

      // Automatically parse requirements!
      setIsParsing(true);
      setTimeout(() => {
        try {
          const role = parseJDText(res.text, detectedTitle, detectedDept || 'Engineering');
          setParsedRole(role);
        } catch {
          setErrorMessage('Could not extract requirements from this document.');
        } finally {
          setIsParsing(false);
        }
      }, 300);
    } catch (err: any) {
      if (err.message !== 'File selection cancelled') {
        setErrorMessage(err.message || 'Failed to read uploaded JD file.');
      }
    } finally {
      setIsExtracting(false);
    }
  };

  const handleParseJD = () => {
    setErrorMessage('');
    if (!title.trim() || !jdText.trim()) {
      setErrorMessage('Please enter a job title and paste JD content.');
      return;
    }

    setIsParsing(true);
    setTimeout(() => {
      try {
        const role = parseJDText(jdText, title, department || 'Engineering');
        setParsedRole(role);
      } catch {
        setErrorMessage('Failed to extract requirements from JD.');
      } finally {
        setIsParsing(false);
      }
    }, 300);
  };

  const handleConfirmRole = () => {
    if (!parsedRole) return;
    onRoleCreated(parsedRole);
    setSuccessMessage(`Job requisition "${parsedRole.title}" is now active!`);
    setTimeout(() => {
      handleClose();
    }, 700);
  };

  const handleClose = () => {
    setTitle('');
    setDepartment('');
    setJdText('');
    setUploadedFileName('');
    setUploadedFileSize(0);
    setErrorMessage('');
    setSuccessMessage('');
    setParsedRole(null);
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
              <Ionicons name="briefcase" size={20} color="#38BDF8" />
              <Text style={styles.headerTitle}>Upload & Calibrate Job Requisition</Text>
            </View>
            <TouchableOpacity onPress={handleClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color="#94A3B8" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
            {/* Mode Tabs */}
            {!parsedRole && (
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
                    Upload JD File (.pdf / .docx)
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
                    Paste JD Text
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

            {!parsedRole ? (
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
                          <ActivityIndicator size="small" color="#38BDF8" />
                        ) : (
                          <Ionicons name="cloud-upload" size={32} color="#38BDF8" />
                        )}
                      </View>

                      <Text style={styles.dropZoneTitle}>
                        {isExtracting ? 'Extracting Job Requirements...' : 'Tap to Upload Job Description File'}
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
                      <Ionicons name="sparkles" size={13} color="#38BDF8" />
                      <Text style={styles.fillSampleBtnText}>Auto-Fill Lead Architect Sample</Text>
                    </TouchableOpacity>
                  </View>
                )}

                {/* Job Title & Dept Fields */}
                <Text style={styles.fieldLabel}>Requisition Title & Department</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Job Title (e.g. Lead Backend Architect)"
                  placeholderTextColor="#64748B"
                  value={title}
                  onChangeText={setTitle}
                />

                <TextInput
                  style={styles.input}
                  placeholder="Department (e.g. Core Systems / Platform)"
                  placeholderTextColor="#64748B"
                  value={department}
                  onChangeText={setDepartment}
                />

                {/* PASTE MODE TEXT AREA */}
                {entryMode === 'paste' && (
                  <>
                    <View style={styles.sampleRow}>
                      <Text style={styles.fieldLabel}>Paste Complete Job Specification</Text>
                      <TouchableOpacity onPress={handleUseSample} style={styles.sampleBtn}>
                        <Ionicons name="sparkles" size={11} color="#C084FC" />
                        <Text style={styles.sampleBtnText}>Fill Real JD</Text>
                      </TouchableOpacity>
                    </View>

                    <TextInput
                      style={styles.textArea}
                      placeholder="Paste complete job specification or requirements here..."
                      placeholderTextColor="#64748B"
                      value={jdText}
                      onChangeText={setJdText}
                      multiline
                      numberOfLines={8}
                    />
                  </>
                )}

                <TouchableOpacity
                  style={[styles.parseBtn, isParsing && styles.btnDisabled]}
                  onPress={handleParseJD}
                  disabled={isParsing || isExtracting}
                  activeOpacity={0.8}
                >
                  {isParsing ? (
                    <ActivityIndicator size="small" color="#080B11" />
                  ) : (
                    <>
                      <Ionicons name="options" size={16} color="#080B11" />
                      <Text style={styles.parseBtnText}>Extract Requirements & Calibrate</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            ) : (
              /* EXTRACTED REQUIREMENTS PREVIEW */
              <View style={styles.preview}>
                <View style={styles.successBanner}>
                  <Ionicons name="checkmark-circle" size={18} color="#10B981" />
                  <Text style={styles.successTitle}>
                    Requirements Extracted ({parsedRole.requirements.length} Criteria)
                  </Text>
                </View>

                {/* Role Details Card */}
                <View style={styles.roleSummaryCard}>
                  <Text style={styles.roleSummaryTitle}>{parsedRole.title}</Text>
                  <Text style={styles.roleSummaryDept}>{parsedRole.department}</Text>
                  <Text style={styles.roleSummaryDesc} numberOfLines={3}>
                    {parsedRole.description}
                  </Text>
                </View>

                {/* Criteria List */}
                <Text style={styles.sectionTitle}>Calibrated Criteria Weights</Text>
                <View style={styles.reqList}>
                  {parsedRole.requirements.map((req) => (
                    <View key={req.id} style={styles.reqItem}>
                      <View style={styles.reqLeft}>
                        <View
                          style={[
                            styles.catBadge,
                            req.category === 'REQUIRED' ? styles.catReq : styles.catPref,
                          ]}
                        >
                          <Text
                            style={[
                              styles.catText,
                              req.category === 'REQUIRED' ? styles.catTextReq : styles.catTextPref,
                            ]}
                          >
                            {req.category}
                          </Text>
                        </View>
                        <Text style={styles.reqName}>{req.name}</Text>
                      </View>

                      <View style={styles.weightBadge}>
                        <Text style={styles.weightText}>{req.weight}x Weight</Text>
                      </View>
                    </View>
                  ))}
                </View>

                {/* Action Buttons */}
                <View style={styles.actionRow}>
                  <TouchableOpacity
                    style={styles.reEditBtn}
                    onPress={() => setParsedRole(null)}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="arrow-back" size={14} color="#94A3B8" />
                    <Text style={styles.reEditBtnText}>Re-Edit</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.confirmBtn}
                    onPress={handleConfirmRole}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="checkmark-circle" size={16} color="#080B11" />
                    <Text style={styles.confirmBtnText}>Activate Requisition</Text>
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
    backgroundColor: '#38BDF8',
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
    backgroundColor: '#082f49',
    borderWidth: 2,
    borderColor: '#38BDF8',
    borderStyle: 'dashed',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  dropZoneActive: {
    backgroundColor: '#0c4a6e',
  },
  cloudIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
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
    backgroundColor: '#38BDF8',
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
    borderColor: '#38BDF8',
    paddingVertical: 10,
    borderRadius: 10,
  },
  fillSampleBtnText: {
    color: '#38BDF8',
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
  textArea: {
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#F8FAFC',
    fontSize: 12,
    height: 120,
    textAlignVertical: 'top',
  },
  parseBtn: {
    backgroundColor: '#38BDF8',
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
  parseBtnText: {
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
  roleSummaryCard: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },
  roleSummaryTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  roleSummaryDept: {
    fontSize: 11,
    color: '#38BDF8',
    fontWeight: '700',
  },
  roleSummaryDesc: {
    fontSize: 11,
    color: '#94A3B8',
    lineHeight: 16,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  reqList: {
    gap: 8,
  },
  reqItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 10,
    padding: 10,
  },
  reqLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  catBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  catReq: {
    backgroundColor: '#082f49',
    borderWidth: 1,
    borderColor: '#0284C7',
  },
  catPref: {
    backgroundColor: '#2e1065',
    borderWidth: 1,
    borderColor: '#7e22ce',
  },
  catText: {
    fontSize: 9,
    fontWeight: '800',
  },
  catTextReq: {
    color: '#38BDF8',
  },
  catTextPref: {
    color: '#C084FC',
  },
  reqName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#F8FAFC',
  },
  weightBadge: {
    backgroundColor: '#0F172A',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  weightText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#94A3B8',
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
    backgroundColor: '#38BDF8',
    paddingVertical: 12,
    borderRadius: 12,
  },
  confirmBtnText: {
    color: '#080B11',
    fontWeight: '800',
    fontSize: 13,
  },
});
