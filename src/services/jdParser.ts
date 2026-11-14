import { JobRole, JobRequirement } from '../types';
import { TECH_SKILLS_KB } from './resumeParser';

/**
 * Intelligent Job Description (JD) parser that extracts real requirements,
 * categorizes them into REQUIRED vs PREFERRED, and assigns calibrated weights.
 */
export function parseJDText(
  rawText: string,
  roleTitle: string,
  department: string = 'Engineering'
): JobRole {
  const textLower = rawText.toLowerCase();
  const requirements: JobRequirement[] = [];
  const addedCanonicalNames = new Set<string>();

  // Determine section splits (Required vs Preferred)
  const lines = rawText.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 0);

  let currentCategory: JobRequirement['category'] = 'REQUIRED';

  for (const line of lines) {
    const lineLower = line.toLowerCase();

    // Check if this line is a section heading
    if (
      lineLower.includes('preferred') ||
      lineLower.includes('nice to have') ||
      lineLower.includes('bonus') ||
      lineLower.includes('plus') ||
      lineLower.includes('optional')
    ) {
      currentCategory = lineLower.includes('bonus') ? 'BONUS' : 'PREFERRED';
      continue;
    } else if (
      lineLower.includes('required') ||
      lineLower.includes('must have') ||
      lineLower.includes('qualifications') ||
      lineLower.includes('requirements') ||
      lineLower.includes('responsibilities') ||
      lineLower.includes('what you bring') ||
      lineLower.includes('what we are looking for')
    ) {
      currentCategory = 'REQUIRED';
      continue;
    }

    // Check which technologies are in this line
    Object.entries(TECH_SKILLS_KB).forEach(([skill, meta]) => {
      const hasMatch = meta.keywords.some((kw) => {
        const regex = new RegExp(`\\b${kw.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')}\\b`, 'i');
        return regex.test(line);
      });

      if (hasMatch && !addedCanonicalNames.has(meta.canonical)) {
        addedCanonicalNames.add(meta.canonical);

        // Check if line contains inline preferred indicators
        const isInlinePreferred =
          lineLower.includes('preferred') ||
          lineLower.includes('nice to have') ||
          lineLower.includes('plus') ||
          lineLower.includes('bonus');

        const category: JobRequirement['category'] = isInlinePreferred
          ? 'PREFERRED'
          : currentCategory;

        const isCritical =
          category === 'REQUIRED' &&
          (lineLower.includes('strong') ||
            lineLower.includes('deep') ||
            lineLower.includes('must') ||
            lineLower.includes('5+') ||
            lineLower.includes('core'));

        const priority: JobRequirement['priority'] = isCritical
          ? 'Critical'
          : category === 'REQUIRED'
          ? 'High'
          : category === 'PREFERRED'
          ? 'Medium'
          : 'Low';

        const weight = isCritical ? 1.3 : category === 'REQUIRED' ? 1.0 : category === 'PREFERRED' ? 0.7 : 0.4;

        requirements.push({
          id: `req_${meta.canonical.toLowerCase().replace(/[\s/]/g, '_')}_${Date.now()}_${requirements.length}`,
          name: meta.canonical,
          category,
          priority,
          weight,
          canonical_skill: meta.canonical,
          description: line.slice(0, 140),
        });
      }
    });

    // Also check for architectural or custom bullet points that don't match tech keywords directly
    const isBullet = line.startsWith('-') || line.startsWith('•') || line.startsWith('*') || /^\d+[.)]/.test(line);
    if (isBullet && line.length > 20 && line.length < 120) {
      const cleanBullet = line.replace(/^[-•*\d.)\s]+/, '').trim();
      const firstWords = cleanBullet.split(/\s+/).slice(0, 4).join(' ');

      // If this bullet expresses a distinct capability not yet covered
      const isAlreadyCovered = Array.from(addedCanonicalNames).some((k) =>
        cleanBullet.toLowerCase().includes(k.toLowerCase())
      );

      if (!isAlreadyCovered && addedCanonicalNames.size < 12) {
        // Extract capability name (first 3-4 words or until comma/colon)
        const capNameMatch = cleanBullet.match(/^([^,;:(]{4,35})/);
        const capName = capNameMatch ? capNameMatch[1].trim() : firstWords;

        if (capName.length >= 4 && !addedCanonicalNames.has(capName)) {
          addedCanonicalNames.add(capName);
          requirements.push({
            id: `req_custom_${Date.now()}_${requirements.length}`,
            name: capName,
            category: currentCategory,
            priority: currentCategory === 'REQUIRED' ? 'High' : 'Medium',
            weight: currentCategory === 'REQUIRED' ? 1.0 : 0.6,
            canonical_skill: capName,
            description: cleanBullet,
          });
        }
      }
    }
  }

  // If no requirements were extracted from individual lines, do a full-text pass
  if (requirements.length === 0) {
    Object.entries(TECH_SKILLS_KB).forEach(([skill, meta]) => {
      const hasMatch = meta.keywords.some((kw) => {
        const regex = new RegExp(`\\b${kw.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')}\\b`, 'i');
        return regex.test(rawText);
      });

      if (hasMatch && !addedCanonicalNames.has(meta.canonical)) {
        addedCanonicalNames.add(meta.canonical);
        requirements.push({
          id: `req_${meta.canonical.toLowerCase().replace(/[\s/]/g, '_')}_${Date.now()}`,
          name: meta.canonical,
          category: 'REQUIRED',
          priority: 'High',
          weight: 1.0,
          canonical_skill: meta.canonical,
          description: `Experience with ${meta.canonical} in production environments`,
        });
      }
    });
  }

  // Ensure at least 1 requirement is marked REQUIRED
  if (requirements.length > 0 && !requirements.some((r) => r.category === 'REQUIRED')) {
    requirements[0].category = 'REQUIRED';
    requirements[0].priority = 'Critical';
    requirements[0].weight = 1.3;
  }

  return {
    id: `role_user_${Date.now()}`,
    title: roleTitle.trim() || 'Software Engineering Requisition',
    department: department.trim() || 'Engineering',
    description: rawText.slice(0, 300) || 'Custom recruiter calibrated job requisition.',
    requirements,
  };
}
