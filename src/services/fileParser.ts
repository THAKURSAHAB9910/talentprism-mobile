// Universal client-side document text extractor supporting PDF, DOCX, TXT, MD, RTF

declare global {
  interface Window {
    pdfjsLib?: any;
    mammoth?: any;
  }
}

export interface ExtractedFileResult {
  fileName: string;
  fileSize: number;
  text: string;
  extractedMeta: {
    name?: string;
    title?: string;
    company?: string;
    department?: string;
  };
}

/**
 * Triggers native mobile / desktop file selection and extracts plain text.
 */
export async function pickAndParseDocument(mode: 'resume' | 'jd'): Promise<ExtractedFileResult> {
  return new Promise((resolve, reject) => {
    // Check if running in browser environment
    if (typeof document === 'undefined') {
      reject(new Error('File upload is only supported in web/browser environment.'));
      return;
    }

    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.pdf,.docx,.doc,.txt,.rtf,.md';
    input.style.display = 'none';

    input.onchange = async (event: any) => {
      const file = event.target?.files?.[0];
      if (!file) {
        reject(new Error('No file selected'));
        return;
      }

      try {
        const text = await extractTextFromFile(file);
        const meta = mode === 'resume'
          ? extractCandidateMeta(file.name, text)
          : extractJDMeta(file.name, text);

        resolve({
          fileName: file.name,
          fileSize: file.size,
          text,
          extractedMeta: meta,
        });
      } catch (err) {
        reject(err);
      } finally {
        document.body.removeChild(input);
      }
    };

    input.oncancel = () => {
      document.body.removeChild(input);
      reject(new Error('File selection cancelled'));
    };

    document.body.appendChild(input);
    input.click();
  });
}

/**
 * Extracts plain text from File object based on its extension.
 */
export async function extractTextFromFile(file: File): Promise<string> {
  const fileName = file.name.toLowerCase();

  // 1. Plain text, markdown, rtf
  if (fileName.endsWith('.txt') || fileName.endsWith('.md') || fileName.endsWith('.rtf') || fileName.endsWith('.csv')) {
    return await file.text();
  }

  // 2. PDF extraction
  if (fileName.endsWith('.pdf')) {
    return await extractTextFromPDF(file);
  }

  // 3. Word DOCX extraction
  if (fileName.endsWith('.docx') || fileName.endsWith('.doc')) {
    return await extractTextFromDOCX(file);
  }

  // Fallback: try reading as plain text
  try {
    const raw = await file.text();
    if (raw && raw.length > 50) return raw;
  } catch {
    // ignore
  }

  throw new Error(`Unsupported file format: ${file.name}. Please upload a PDF, DOCX, or TXT file.`);
}

/**
 * Extracts text from PDF using window.pdfjsLib or binary fallback.
 */
async function extractTextFromPDF(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();

  if (typeof window !== 'undefined' && window.pdfjsLib) {
    try {
      const loadingTask = window.pdfjsLib.getDocument({ data: arrayBuffer });
      const pdf = await loadingTask.promise;
      let fullText = '';

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items
          .map((item: any) => item.str || '')
          .join(' ');
        fullText += pageText + '\n\n';
      }

      if (fullText.trim().length > 30) {
        return fullText.trim();
      }
    } catch (e) {
      console.warn('PDF.js parse warning, using fallback:', e);
    }
  }

  // Robust stream/ASCII fallback for PDFs when pdfjsLib is unavailable
  const uint8 = new Uint8Array(arrayBuffer);
  let str = '';
  for (let i = 0; i < uint8.length; i++) {
    // only ASCII printable and whitespace
    const code = uint8[i];
    if ((code >= 32 && code <= 126) || code === 10 || code === 13 || code === 9) {
      str += String.fromCharCode(code);
    } else {
      str += ' ';
    }
  }

  // Extract text within stream blocks or parentheses
  const textMatches = str.match(/\(([^()]{3,})\)/g);
  if (textMatches && textMatches.length > 5) {
    const extracted = textMatches
      .map((m) => m.slice(1, -1))
      .filter((s) => !/^[0-9a-f]{8,}$/i.test(s))
      .join(' ')
      .replace(/\s+/g, ' ');
    if (extracted.length > 60) return extracted;
  }

  // Extract clean words from readable text blocks
  const words = str
    .split(/\s+/)
    .filter((w) => w.length > 2 && /^[a-zA-Z0-9+\-#.]+$/.test(w))
    .join(' ');

  if (words.length > 80) return words;

  throw new Error('Could not extract readable text from PDF. Please upload a text or DOCX version.');
}

/**
 * Extracts text from DOCX using window.mammoth or XML fallback.
 */
async function extractTextFromDOCX(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();

  if (typeof window !== 'undefined' && window.mammoth) {
    try {
      const result = await window.mammoth.extractRawText({ arrayBuffer });
      if (result.value && result.value.trim().length > 30) {
        return result.value.trim();
      }
    } catch (e) {
      console.warn('Mammoth parse warning, using fallback:', e);
    }
  }

  // Fallback: search for <w:t> tags in raw bytes if unzipped, or readable ASCII words
  const uint8 = new Uint8Array(arrayBuffer);
  let str = '';
  for (let i = 0; i < Math.min(uint8.length, 500000); i++) {
    const code = uint8[i];
    if ((code >= 32 && code <= 126) || code === 10 || code === 13) {
      str += String.fromCharCode(code);
    }
  }

  const wtMatches = str.match(/<w:t[^>]*>([^<]+)<\/w:t>/g);
  if (wtMatches && wtMatches.length > 5) {
    return wtMatches.map((m) => m.replace(/<[^>]+>/g, '')).join(' ');
  }

  // Clean ASCII word sequences
  const words = str
    .split(/[^a-zA-Z0-9+\-#.]/)
    .filter((w) => w.length > 2)
    .join(' ');

  if (words.length > 80) return words;

  throw new Error('Could not extract readable text from DOCX. Please paste text directly.');
}

/**
 * Intelligent heuristics to detect candidate name, title, and company from filename and resume text.
 */
export function extractCandidateMeta(
  fileName: string,
  text: string
): { name: string; title: string; company: string } {
  let name = '';
  let title = '';
  let company = '';

  // Clean filename: remove extension, cv, resume, numbers
  const baseName = fileName
    .replace(/\.(pdf|docx|doc|txt|rtf)$/i, '')
    .replace(/([_-]|\b)(cv|resume|profile|candidate|applied)([_-]|\b)/gi, ' ')
    .replace(/[0-9]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // If baseName looks like a name (2-3 words), use it
  const baseWords = baseName.split(' ').filter((w) => w.length >= 2);
  if (baseWords.length >= 2 && baseWords.length <= 4) {
    name = baseWords.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
  }

  // Search first 5 lines of resume text for candidate name
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0)
    .slice(0, 10);

  if (!name && lines.length > 0) {
    for (const line of lines) {
      // Name line typically has 2-4 words, letters only, not an email or phone
      if (
        /^[A-Z][a-z]+(\s+[A-Z][a-z]+){1,3}$/.test(line) &&
        !line.includes('@') &&
        !line.includes('http')
      ) {
        name = line;
        break;
      }
    }
  }

  // If still empty, default to clean base name or prompt placeholder
  if (!name) {
    name = baseWords.length > 0 ? baseWords.join(' ') : 'Candidate';
  }

  // Detect title heuristics
  const titleKeywords = [
    'Senior Backend Engineer',
    'Lead Backend Architect',
    'Distributed Systems Engineer',
    'Cloud Systems Architect',
    'Platform Engineer',
    'Full Stack Engineer',
    'Data Platform Engineer',
    'DevOps & SRE Specialist',
    'Software Engineer',
  ];

  for (const kw of titleKeywords) {
    if (new RegExp(kw, 'i').test(text)) {
      title = kw;
      break;
    }
  }

  if (!title) {
    // Check lines 1-4
    for (let i = 1; i < Math.min(lines.length, 5); i++) {
      if (lines[i].toLowerCase().includes('engineer') || lines[i].toLowerCase().includes('architect') || lines[i].toLowerCase().includes('developer')) {
        title = lines[i].slice(0, 45);
        break;
      }
    }
  }

  // Detect company heuristics
  const companyMatch = text.match(/(?:at|company|current:)\s+([A-Z][a-zA-Z0-9\s]{2,25}(?:Technologies|Labs|Systems|Software|Corp|Inc|Tech|Solutions)?)/i);
  if (companyMatch && companyMatch[1]) {
    company = companyMatch[1].trim();
  }

  return {
    name: name || 'Candidate',
    title: title || 'Software Engineer',
    company: company || 'Independent / Verified',
  };
}

/**
 * Heuristics to detect job title and department from JD filename and text.
 */
export function extractJDMeta(
  fileName: string,
  text: string
): { title: string; department: string } {
  let title = '';
  let department = 'Engineering';

  // Clean filename
  const baseName = fileName
    .replace(/\.(pdf|docx|doc|txt|rtf)$/i, '')
    .replace(/([_-]|\b)(jd|job|description|spec|requirements)([_-]|\b)/gi, ' ')
    .replace(/[0-9]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (baseName.length > 5) {
    title = baseName;
  }

  // First lines of text often have: "Job Title: ...", "Position: ..."
  const titleMatch = text.match(/(?:Job Title|Role|Position|Title):\s*([^\n\r]+)/i);
  if (titleMatch && titleMatch[1]) {
    title = titleMatch[1].trim();
  } else if (!title) {
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 0);
    if (lines.length > 0 && lines[0].length < 60) {
      title = lines[0];
    }
  }

  const deptMatch = text.match(/(?:Department|Team|Org|Division):\s*([^\n\r]+)/i);
  if (deptMatch && deptMatch[1]) {
    department = deptMatch[1].trim();
  } else if (text.toLowerCase().includes('backend') || text.toLowerCase().includes('core systems')) {
    department = 'Core Platform Systems';
  } else if (text.toLowerCase().includes('infra') || text.toLowerCase().includes('cloud')) {
    department = 'Cloud Infrastructure';
  }

  return {
    title: title || 'Senior Software Engineer',
    department: department || 'Engineering',
  };
}
