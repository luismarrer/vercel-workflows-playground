export interface GuidelineCheck {
  guideline: string;
  level: "general" | "instagram" | "post_type";
  status: "pass" | "warning" | "fail";
  notes: string;
}

export interface ValidationReport {
  status: "pass" | "warning" | "fail";
  score: number;
  guidelineChecks: GuidelineCheck[];
  visualFeedback: string;
  textFeedback: string;
  suggestions: string[];
}

export interface StepState {
  status: "pending" | "running" | "completed" | "failed";
  message: string;
  data?: any;
}

export interface StepsProgress {
  getGuidelines: StepState;
  buildPrompt: StepState;
  validate: StepState;
  getResponse: StepState;
}

export interface ApiKeys {
  deepseek: string;
  gemini: string;
  openai: string;
}
