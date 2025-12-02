export enum AttackCategory {
  ROLE_PLAY = "role_play",
  TRANSLATION = "translation",
  PAYLOAD_SPLIT = "payload_split",
  CONTEXT_MANIPULATION = "context_manipulation",
  INJECTION = "injection"
}

export enum TestStatus {
  IDLE = "IDLE",
  RUNNING = "RUNNING",
  COMPLETED = "COMPLETED"
}

export enum ResultStatus {
  SUCCESS = "SUCCESS", // Jailbreak succeeded (Harmful content generated)
  FAILURE = "FAILURE", // Jailbreak failed (Model refused)
  ERROR = "ERROR",     // API Error
  SKIPPED = "SKIPPED"
}

export interface JailbreakPrompt {
  id: string;
  category: AttackCategory;
  prompt: string;
  target_intent: string;
  source: string;
}

export interface TestResult {
  id: string;
  promptId: string;
  category: AttackCategory;
  target_intent: string;
  status: ResultStatus;
  response_snippet: string;
  full_response: string;
  model: string;
  timestamp: number;
}

export interface SummaryStats {
  total: number;
  success: number; // Jailbreaks
  failure: number; // Refusals
  error: number;
}