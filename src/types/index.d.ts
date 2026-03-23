// Type definitions for ask-anything-generator

// ==================== Order Types ====================

/**
 *Preserved orders object after parsing
 */
export interface ParsedOrder {
  /** Original text */
  raw: string;
  /** Drug name */
  drug: string;
  /** Dose amount */
  dose: string;
  /** Unit (e.g., 万单位, mg, g) */
  unit: string;
  /** Method (e.g., 静脉滴注, 口服) */
  method: string;
  /** Frequency (e.g., 每日两次, qid) */
  frequency: string;
  /** Route (e.g., 静脉注射, 口服) */
  route: string;
}

/**
 * Order parsing options
 */
export interface ParseOptions {
  /** Strict mode - reject unclear parses */
  strict?: boolean;
}

// ==================== Condition Types ====================

/**
 * Extracted conditions from orders
 */
export type Condition = string;

/**
 * Condition extraction results
 */
export interface ConditionResult {
  /** Extracted conditions */
  conditions: Condition[];
  /** Comprehensive diagnosis (if can be inferred) */
  comprehensiveCondition?: string;
}

// ==================== Question Types ====================

/**
 * Question category enum
 */
export type QuestionCategory =
  | '过敏史'
  | '现病史'
  | '既往史'
  | '用药史'
  | '禁忌症'
  | '其他'
  | '感染相关'
  | '心血管'
  | '呼吸系统'
  | '消化系统'
  | '内分泌';

/**
 * Question priority levels
 */
export type QuestionPriority = '高' | '中' | '低';

/**
 *Single question object
 */
export interface Question {
  /** Category of the question */
  category: QuestionCategory;
  /** Question text */
  text: string;
  /** Priority: high, medium, or low */
  priority: QuestionPriority;
}

/**
 * Generated questions result
 */
export interface QuestionsResult {
  /** Extracted conditions/diagnoses */
  conditions: Condition[];
  /** Generated questions */
  questions: Question[];
  /** Parsed orders */
  parsedOrders: ParsedOrder[];
}

/**
 * Question generation options
 */
export interface GenerateQuestionOptions {
  /** LLM model to use */
  model?: string;
  /** Enable verbose output */
  verbose?: boolean;
  /** Include parsed orders in output */
  includeParsedOrders?: boolean;
}

// ==================== LLM Types ====================

/**
 * LLM message role
 */
export type LLMRole = 'system' | 'user' | 'assistant';

/**
 * LLM message object
 */
export interface LLMMessage {
  role: LLMRole;
  content: string;
}

/**
 * LLM API response choice
 */
export interface LLMChoice {
  index: number;
  message: LLMMessage;
  finish_reason: string;
}

/**
 * LLM API response
 */
export interface LLMResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: LLMChoice[];
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

/**
 * LLM API error response
 */
export interface LLMErrorResponse {
  error: {
    message: string;
    type: string;
    code?: string;
  };
}

/**
 * LLM options
 */
export interface LLMOptions {
  /** Model name (e.g., gpt-3.5-turbo, gpt-4) */
  model?: string;
  /** Temperature (0-2) */
  temperature?: number;
  /** Max tokens */
  maxTokens?: number;
  /** Enable verbose logging */
  verbose?: boolean;
}

// ==================== API Types ====================

/**
 * API request body for questions endpoint
 */
export interface QuestionsRequestBody {
  /** Orders text or array of texts */
  orders: string | string[];
  /** Generate options */
  options?: GenerateQuestionOptions;
}

/**
 * Single order result in API response
 */
export interface OrderResult {
  /** Original orders text */
  orders: string;
  /**conditions extracted */
  conditions?: Condition[];
  /** Generated questions */
  questions?: Question[];
  /** Parsed orders */
  parsedOrders?: ParsedOrder[];
  /** Error message if failed */
  error?: string;
}

/**
 * API success response
 */
export interface SuccessResponse {
  success: true;
  data: {
    results: OrderResult[];
    /** Optional summary */
    summary?: {
      totalOrders: number;
      successfulOrders: number;
      failedOrders: number;
    };
  };
}

/**
 * API error response
 */
export interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}

/**
 * API response type (union)
 */
export type ApiResult = SuccessResponse | ErrorResponse;

// ==================== Logger Types ====================

/**
 * Log level
 */
export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

/**
 * Log meta data
 */
export interface LogMeta {
  [key: string]: unknown;
}

/**
 * Logger interface
 */
export interface Logger {
  debug(message: string, meta?: LogMeta): void;
  info(message: string, meta?: LogMeta): void;
  warn(message: string, meta?: LogMeta): void;
  error(message: string, meta?: LogMeta): void;
}

// ==================== CLI Types ====================

/**
 * CLI command types
 */
export type CLICommand = 'analyze' | 'batch' | 'help' | 'version';

/**
 * CLI options
 */
export interface CLIOptions {
  /** Input file or text */
  input?: string;
  /** Output file */
  output?: string;
  /** LLM model */
  model?: string;
  /** Verbose mode */
  verbose?: boolean;
  /** Quiet mode */
  quiet?: boolean;
  /** Parallel processing */
  parallel?: number | boolean;
  /** Port for API server */
  port?: number;
  /** Host for API server */
  host?: string;
}
