/**
 * Centralized Error Logging System for MedFlow HMS
 *
 * Provides structured logging with:
 * - Log levels (debug, info, warn, error)
 * - Contextual metadata
 * - Error serialization
 * - Environment-aware behavior
 * - Action tracking for auditing
 */

// =============================================================================
// TYPES
// =============================================================================

export type LogLevel = 'debug' | 'info' | 'warn' | 'error'

export interface LogContext {
  /** Action being performed (e.g., 'createPatient', 'bookAppointment') */
  action?: string
  /** User ID performing the action (when auth is implemented) */
  userId?: string
  /** Entity type being operated on */
  entity?: 'patient' | 'appointment' | 'casepaper' | 'clinic' | 'user'
  /** Entity ID being operated on */
  entityId?: string
  /** Request ID for tracing */
  requestId?: string
  /** Additional metadata */
  metadata?: Record<string, unknown>
}

export interface LogEntry {
  timestamp: string
  level: LogLevel
  message: string
  context?: LogContext
  error?: SerializedError
}

export interface SerializedError {
  name: string
  message: string
  stack?: string
  code?: string
  cause?: SerializedError
}

// =============================================================================
// CONFIGURATION
// =============================================================================

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
}

const config = {
  /** Minimum log level to output */
  minLevel: (process.env.LOG_LEVEL as LogLevel) || (process.env.NODE_ENV === 'production' ? 'info' : 'debug'),
  /** Whether to include stack traces */
  includeStack: process.env.NODE_ENV !== 'production',
  /** Whether to output as JSON */
  jsonOutput: process.env.NODE_ENV === 'production',
}

// =============================================================================
// ERROR SERIALIZATION
// =============================================================================

/**
 * Serialize an error object into a structured format
 */
export function serializeError(error: unknown): SerializedError {
  if (error instanceof Error) {
    const serialized: SerializedError = {
      name: error.name,
      message: error.message,
    }

    if (config.includeStack && error.stack) {
      serialized.stack = error.stack
    }

    // Handle Prisma error codes
    if ('code' in error && typeof error.code === 'string') {
      serialized.code = error.code
    }

    // Handle nested cause
    if ('cause' in error && error.cause) {
      serialized.cause = serializeError(error.cause)
    }

    return serialized
  }

  // Handle non-Error objects
  return {
    name: 'UnknownError',
    message: String(error),
  }
}

/**
 * Get user-friendly message for Prisma error codes
 */
export function getPrismaErrorMessage(code: string): string {
  const messages: Record<string, string> = {
    P2002: 'A record with this value already exists',
    P2003: 'Related record not found',
    P2025: 'Record not found',
    P2014: 'Invalid relation constraint',
    P2016: 'Query interpretation error',
    P2021: 'Table does not exist',
    P2022: 'Column does not exist',
  }
  return messages[code] || 'Database operation failed'
}

// =============================================================================
// LOGGER CLASS
// =============================================================================

class Logger {
  private context: LogContext = {}

  /**
   * Create a child logger with additional context
   */
  child(context: LogContext): Logger {
    const child = new Logger()
    child.context = { ...this.context, ...context }
    return child
  }

  /**
   * Check if a log level should be output
   */
  private shouldLog(level: LogLevel): boolean {
    return LOG_LEVELS[level] >= LOG_LEVELS[config.minLevel]
  }

  /**
   * Format and output a log entry
   */
  private log(level: LogLevel, message: string, context?: LogContext, error?: unknown): void {
    if (!this.shouldLog(level)) return

    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      context: { ...this.context, ...context },
    }

    if (error) {
      entry.error = serializeError(error)
    }

    if (config.jsonOutput) {
      // Production: structured JSON output
      const output = level === 'error' || level === 'warn' ? console.error : console.log
      output(JSON.stringify(entry))
    } else {
      // Development: human-readable output
      const prefix = `[${entry.timestamp}] ${level.toUpperCase()}`
      const contextStr = entry.context?.action ? ` [${entry.context.action}]` : ''

      if (error) {
        console.error(`${prefix}${contextStr}: ${message}`, entry.error)
      } else if (level === 'warn') {
        console.warn(`${prefix}${contextStr}: ${message}`)
      } else if (level === 'debug') {
        console.debug(`${prefix}${contextStr}: ${message}`)
      } else {
        console.log(`${prefix}${contextStr}: ${message}`)
      }
    }
  }

  /**
   * Log debug message (development only)
   */
  debug(message: string, context?: LogContext): void {
    this.log('debug', message, context)
  }

  /**
   * Log informational message
   */
  info(message: string, context?: LogContext): void {
    this.log('info', message, context)
  }

  /**
   * Log warning message
   */
  warn(message: string, context?: LogContext, error?: unknown): void {
    this.log('warn', message, context, error)
  }

  /**
   * Log error message
   */
  error(message: string, error: unknown, context?: LogContext): void {
    this.log('error', message, context, error)
  }

  /**
   * Log action start
   */
  actionStart(action: string, metadata?: Record<string, unknown>): void {
    this.info(`Starting: ${action}`, { action, metadata })
  }

  /**
   * Log action success
   */
  actionSuccess(action: string, metadata?: Record<string, unknown>): void {
    this.info(`Completed: ${action}`, { action, metadata })
  }

  /**
   * Log action failure
   */
  actionFailed(action: string, error: unknown, metadata?: Record<string, unknown>): void {
    this.error(`Failed: ${action}`, error, { action, metadata })
  }
}

// =============================================================================
// EXPORTS
// =============================================================================

/** Global logger instance */
export const logger = new Logger()

/**
 * Create a logger for a specific action/module
 */
export function createLogger(context: LogContext): Logger {
  return logger.child(context)
}

/**
 * Create an action logger with common patterns
 */
export function createActionLogger(action: string) {
  const actionLogger = logger.child({ action })

  return {
    start: (metadata?: Record<string, unknown>) => actionLogger.actionStart(action, metadata),
    success: (metadata?: Record<string, unknown>) => actionLogger.actionSuccess(action, metadata),
    failed: (error: unknown, metadata?: Record<string, unknown>) => actionLogger.actionFailed(action, error, metadata),
    debug: (message: string) => actionLogger.debug(message),
    info: (message: string) => actionLogger.info(message),
    warn: (message: string, error?: unknown) => actionLogger.warn(message, undefined, error),
    error: (message: string, error: unknown) => actionLogger.error(message, error),
  }
}

// =============================================================================
// ERROR HANDLING UTILITIES
// =============================================================================

/**
 * Standardized action response type
 */
export interface ActionResponse<T = undefined> {
  success: boolean
  message: string
  data?: T
  error?: {
    code?: string
    details?: Record<string, string[]>
  }
}

/**
 * Create success response
 */
export function successResponse<T>(message: string, data?: T): ActionResponse<T> {
  return {
    success: true,
    message,
    data,
  }
}

/**
 * Create error response
 */
export function errorResponse(message: string, code?: string, details?: Record<string, string[]>): ActionResponse {
  return {
    success: false,
    message,
    error: code || details ? { code, details } : undefined,
  }
}

/**
 * Handle action errors with logging
 */
export function handleActionError(action: string, error: unknown): ActionResponse {
  const log = createActionLogger(action)
  log.failed(error)

  // Handle Prisma errors
  if (error && typeof error === 'object' && 'code' in error) {
    const code = (error as { code: string }).code
    if (code.startsWith('P')) {
      return errorResponse(getPrismaErrorMessage(code), code)
    }
  }

  // Handle standard errors
  if (error instanceof Error) {
    return errorResponse(error.message)
  }

  return errorResponse('An unexpected error occurred')
}
