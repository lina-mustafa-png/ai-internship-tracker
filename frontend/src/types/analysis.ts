export type SkillMatch = {
  skill: string;
  evidence: string;
};

export type ResumeAnalysis = {
  matchingSkills: SkillMatch[];
  notDemonstratedSkills: string[];
  recommendations: string[];
  summary: string;
};