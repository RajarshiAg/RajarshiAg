export interface EducationEntry {
  institution: string;
  degree: string;
  when: string;
  detail: string;
}

/**
 * Education entries structured with explicit dates, degrees, and academic honours.
 * Rebuilt from prose into structured items per visual overhaul W8.
 */
export const EDUCATION: readonly EducationEntry[] = [
  {
    institution: 'IIT Kharagpur',
    degree: 'Executive Post-Graduate Programme · Generative AI and Agentic AI',
    when: '2026 – 2027',
    detail: 'May 2026 – February 2027 · In progress, alongside full-time work.',
  },
  {
    institution: 'SRM Institute of Science and Technology, Chennai',
    degree: 'B.Tech · Computer Science Engineering, Big Data Analytics',
    when: '2020 – 2024',
    detail: 'October 2020 – April 2024 · Academic Scholar 2020–21 · Best Student Award, 2020–2024 batch.',
  },
];
