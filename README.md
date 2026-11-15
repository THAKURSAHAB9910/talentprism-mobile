# TalentPrism AI (SkillProof Mobile Engine)

[![Live Mobile App](https://img.shields.io/badge/Live_App-Open_TalentPrism_AI-06B6D4?style=for-the-badge&logo=expo&logoColor=white)](https://thakursahab9910.github.io/talentprism-mobile/)
[![GitHub Pages](https://img.shields.io/badge/Deployment-GitHub_Pages_24%2F7-10B981?style=for-the-badge&logo=github&logoColor=white)](https://thakursahab9910.github.io/talentprism-mobile/)

### 🌐 Live Application Link:
👉 **[https://thakursahab9910.github.io/talentprism-mobile/](https://thakursahab9910.github.io/talentprism-mobile/)**

> “A resume tells us what a candidate claims. SkillProof shows where the evidence comes from, what remains uncertain, and what an aggregate score may be hiding.”

**TalentPrism AI Mobile** is a production-grade, touch-optimized **React Native Expo** mobile recruitment intelligence app designed for recruiters, hiring managers, and technical interviewers on iOS, Android, and mobile web.

---

## 📱 Quick Start: Run on Mobile or Web

### 1. Run Metro Bundler & Scan on Phone
Open your terminal in `talentreact` and run:
```bash
npm start
# or double-click start.bat
```

1. **On Android**: Install **Expo Go** from Google Play, open it, and tap **Scan QR code** to scan the terminal QR code.
2. **On iOS**: Install **Expo Go** from the App Store, open your **Camera app**, and point it at the terminal QR code.

### 2. Run Directly on Mobile Web (Browser Preview)
```bash
npm run web
```
Open [http://localhost:8081](http://localhost:8081) in Chrome or Edge, press `F12` and click the **Device Toggle** (Phone icon or `Ctrl+Shift+M`) to view it in an iPhone 14/15 or Pixel frame!

---

## 🌟 Key Features & Architectural Pillars

### 1. ⚡ 5-Step Section 37 Signature Demo Tour
Accessible from the top navigation bar at any time:
1. **The Dilemma**: Candidate **Elena Rostova** applied for Senior Backend Engineer with elite 94%+ Python, 95% FastAPI, and 92% SQL, but ranks **#14** (74% match) because of Docker (31%).
2. **Why Not Higher?**: SkillProof explainable NLP telemetry reveals Docker was only listed in the resume skills section with no production deployment artifact detected.
3. **Talent Lens De-Averaging**: De-averages aggregate scores against 30 applicant benchmark peers; Elena is in the top 4% for core backend capability with an estimated rank penalty of -14.5%.
4. **What-If Simulation**: Test the hypothesis: "What if Elena verifies Docker at 75% in a short 20-min interview?" Elena's simulated rank surges from **#14 to #3 (+11 positions!)**.
5. **Team Match & Interview Plan**: Elena brings Kafka (88%) and Kubernetes (82%) filling the existing engineering team's blindspots; AI Interview Intelligence generates targeted Docker verification questions while excluding Python and FastAPI.

### 2. 🛡️ Candidate Intelligence Passport (Deep Dive Modal)
- **Passport Tab**: Version history (V1 Parsing → V2 Evidence Engine → V3 Talent Lens → V4 Recruiter Strategy), timeline of production tenures, and system notes.
- **SkillProof Tab**: Multi-source evidence cards with classification badges (`CLAIMED`, `CONTEXTUALLY_SUPPORTED`, `ARTIFACT_SUPPORTED`, `COMPANY_VALIDATED`), snippet quotes, and NLP confidence scores.
- **Talent Lens Tab**: Core strengths vs primary suppressors, pool benchmark comparisons (+28% on FastAPI, -45% on Docker), and potential recovered rank.
- **Team Match Tab**: Role match vs Team Complement score, distinctive deficit-filling skills, and overlapping competencies.
- **AI Interview Tab**: High-priority questions targeting unverified skills with follow-ups and "Why ask this?" context, plus an explicit list of verified skills to exclude from the interview.

### 3. 🔬 What-If Simulation Laboratory
- **Candidate Skill Simulator**: Interactive sliders for Docker, AWS, etc. Real-time comparison between Baseline Rank (#14) and Simulated Rank (#3) with a net delta indicator (+11 spots!).
- **Recruiter Priority Simulator**: Sliders to test scoring weight distributions (Required Skills, Experience, Evidence Strength, Recency, Preferred) and preview pool-wide impact.

### 4. 🧲 Dual-Mode Talent Rescue
- **Mode A (Within-Role)**: Automatically flags candidates with top core evidence and concentrated uncertainty for human review before auto-rejection.
- **Mode B (Cross-Role)**: Routes candidates who don't fit the primary JD to other open requisitions (Data Platform Engineer, Platform Infrastructure & DevOps, Full Stack) where their capabilities place them in the top 3!

### 5. 🧩 Interactive Evidence Matrix
Touch-friendly candidates × requirements grid/heatmap. Tap any cell to view the exact raw quote and evidence verification source.

### 6. 📊 Pool Intelligence & Scarcity Signals
Evaluates talent market rarity (e.g. flagging that Kubernetes appears in only 17% of applicants).

### 7. 🔒 Immutable Ranking Audit Trail
Logs all recruiter weight adjustments, role calibrations, and candidate rank shifts.

---

## 🛠️ Tech Stack

- **Framework**: React Native 0.76.7, React 18.3.1, Expo SDK 52
- **Language**: TypeScript 5.3+ (Strict Mode)
- **Styling**: Native StyleSheet with sleek cybernetic dark palette (`#080B11`, neon cyan `#06B6D4`, violet `#A855F7`, emerald `#10B981`)
- **Icons**: `@expo/vector-icons` (Ionicons)
- **Local Storage**: `@react-native-async-storage/async-storage` with in-memory fallback
- **Data Engine**: 30 pre-seeded realistic candidates, 5 industry roles, benchmark averages, and optional FastAPI backend bridge (`http://localhost:8000/api`).
