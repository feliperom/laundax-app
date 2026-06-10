const FOREIGN_KEY_VIOLATION = '23503'

interface PostgresError {
  code?: string
}

export function isForeignKeyViolation(error: PostgresError): boolean {
  return error.code === FOREIGN_KEY_VIOLATION
}
