/**
 * Tests for Centralized Logging System
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  logger,
  createLogger,
  createActionLogger,
  serializeError,
  getPrismaErrorMessage,
  successResponse,
  errorResponse,
  handleActionError,
} from '@/lib/logger'

// =============================================================================
// ERROR SERIALIZATION TESTS
// =============================================================================

describe('serializeError', () => {
  it('should serialize standard Error objects', () => {
    const error = new Error('Test error message')
    const serialized = serializeError(error)

    expect(serialized.name).toBe('Error')
    expect(serialized.message).toBe('Test error message')
  })

  it('should serialize Error with custom name', () => {
    const error = new TypeError('Type error message')
    const serialized = serializeError(error)

    expect(serialized.name).toBe('TypeError')
    expect(serialized.message).toBe('Type error message')
  })

  it('should include error code if present', () => {
    const error = new Error('Database error') as Error & { code: string }
    error.code = 'P2002'
    const serialized = serializeError(error)

    expect(serialized.code).toBe('P2002')
  })

  it('should serialize nested cause', () => {
    const cause = new Error('Root cause')
    const error = new Error('Outer error', { cause })
    const serialized = serializeError(error)

    expect(serialized.cause).toBeDefined()
    expect(serialized.cause?.message).toBe('Root cause')
  })

  it('should handle non-Error objects', () => {
    const serialized = serializeError('string error')
    expect(serialized.name).toBe('UnknownError')
    expect(serialized.message).toBe('string error')
  })

  it('should handle null/undefined', () => {
    expect(serializeError(null).message).toBe('null')
    expect(serializeError(undefined).message).toBe('undefined')
  })
})

// =============================================================================
// PRISMA ERROR MESSAGE TESTS
// =============================================================================

describe('getPrismaErrorMessage', () => {
  it('should return user-friendly messages for known Prisma codes', () => {
    expect(getPrismaErrorMessage('P2002')).toBe('A record with this value already exists')
    expect(getPrismaErrorMessage('P2003')).toBe('Related record not found')
    expect(getPrismaErrorMessage('P2025')).toBe('Record not found')
    expect(getPrismaErrorMessage('P2014')).toBe('Invalid relation constraint')
  })

  it('should return generic message for unknown codes', () => {
    expect(getPrismaErrorMessage('P9999')).toBe('Database operation failed')
    expect(getPrismaErrorMessage('UNKNOWN')).toBe('Database operation failed')
  })
})

// =============================================================================
// LOGGER TESTS
// =============================================================================

describe('logger', () => {
  let consoleLogSpy: ReturnType<typeof vi.spyOn>
  let consoleErrorSpy: ReturnType<typeof vi.spyOn>
  let consoleWarnSpy: ReturnType<typeof vi.spyOn>
  let consoleDebugSpy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {})
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    consoleDebugSpy = vi.spyOn(console, 'debug').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should log info messages', () => {
    logger.info('Test info message')
    expect(consoleLogSpy).toHaveBeenCalled()
  })

  it('should log warning messages', () => {
    logger.warn('Test warning message')
    expect(consoleWarnSpy).toHaveBeenCalled()
  })

  it('should log error messages', () => {
    logger.error('Test error message', new Error('Test error'))
    expect(consoleErrorSpy).toHaveBeenCalled()
  })

  it('should log debug messages', () => {
    logger.debug('Test debug message')
    expect(consoleDebugSpy).toHaveBeenCalled()
  })
})

// =============================================================================
// CREATE LOGGER TESTS
// =============================================================================

describe('createLogger', () => {
  let consoleLogSpy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should create a child logger with context', () => {
    const childLogger = createLogger({ action: 'testAction' })
    childLogger.info('Test message')

    expect(consoleLogSpy).toHaveBeenCalled()
    const logCall = consoleLogSpy.mock.calls[0][0]
    expect(logCall).toContain('[testAction]')
  })

  it('should preserve parent context in child logger', () => {
    const parentLogger = createLogger({ entity: 'patient' })
    const childLogger = parentLogger.child({ action: 'create' })

    childLogger.info('Test message')
    expect(consoleLogSpy).toHaveBeenCalled()
  })
})

// =============================================================================
// ACTION LOGGER TESTS
// =============================================================================

describe('createActionLogger', () => {
  let consoleLogSpy: ReturnType<typeof vi.spyOn>
  let consoleErrorSpy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {})
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should log action start', () => {
    const actionLogger = createActionLogger('createPatient')
    actionLogger.start({ patientName: 'John' })

    expect(consoleLogSpy).toHaveBeenCalled()
    const logCall = consoleLogSpy.mock.calls[0][0]
    expect(logCall).toContain('Starting')
    expect(logCall).toContain('createPatient')
  })

  it('should log action success', () => {
    const actionLogger = createActionLogger('createPatient')
    actionLogger.success({ patientId: '123' })

    expect(consoleLogSpy).toHaveBeenCalled()
    const logCall = consoleLogSpy.mock.calls[0][0]
    expect(logCall).toContain('Completed')
  })

  it('should log action failure', () => {
    const actionLogger = createActionLogger('createPatient')
    actionLogger.failed(new Error('Test error'))

    expect(consoleErrorSpy).toHaveBeenCalled()
    const logCall = consoleErrorSpy.mock.calls[0][0]
    expect(logCall).toContain('Failed')
  })
})

// =============================================================================
// RESPONSE HELPER TESTS
// =============================================================================

describe('successResponse', () => {
  it('should create success response without data', () => {
    const response = successResponse('Operation completed')

    expect(response.success).toBe(true)
    expect(response.message).toBe('Operation completed')
    expect(response.data).toBeUndefined()
  })

  it('should create success response with data', () => {
    const response = successResponse('Patient created', { id: '123', name: 'John' })

    expect(response.success).toBe(true)
    expect(response.message).toBe('Patient created')
    expect(response.data).toEqual({ id: '123', name: 'John' })
  })
})

describe('errorResponse', () => {
  it('should create error response without details', () => {
    const response = errorResponse('Operation failed')

    expect(response.success).toBe(false)
    expect(response.message).toBe('Operation failed')
    expect(response.error).toBeUndefined()
  })

  it('should create error response with code', () => {
    const response = errorResponse('Database error', 'P2002')

    expect(response.success).toBe(false)
    expect(response.error?.code).toBe('P2002')
  })

  it('should create error response with field details', () => {
    const response = errorResponse('Validation failed', undefined, {
      name: ['Name is required'],
      phone: ['Phone must be 10 digits'],
    })

    expect(response.success).toBe(false)
    expect(response.error?.details).toEqual({
      name: ['Name is required'],
      phone: ['Phone must be 10 digits'],
    })
  })
})

// =============================================================================
// HANDLE ACTION ERROR TESTS
// =============================================================================

describe('handleActionError', () => {
  let consoleErrorSpy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should handle standard Error', () => {
    const error = new Error('Something went wrong')
    const response = handleActionError('testAction', error)

    expect(response.success).toBe(false)
    expect(response.message).toBe('Something went wrong')
  })

  it('should handle Prisma errors with code', () => {
    const error = { code: 'P2002', message: 'Unique constraint violation' }
    const response = handleActionError('testAction', error)

    expect(response.success).toBe(false)
    expect(response.message).toBe('A record with this value already exists')
    expect(response.error?.code).toBe('P2002')
  })

  it('should handle unknown errors', () => {
    const response = handleActionError('testAction', 'string error')

    expect(response.success).toBe(false)
    expect(response.message).toBe('An unexpected error occurred')
  })

  it('should log the error', () => {
    handleActionError('testAction', new Error('Test'))
    expect(consoleErrorSpy).toHaveBeenCalled()
  })
})
