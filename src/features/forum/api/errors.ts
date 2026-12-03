interface PgError {
  code?: string;
  message?: string;
}

/** Czy błąd oznacza brak tabeli / funkcji (baza nie została jeszcze skonfigurowana). */
export function isMissingSchemaError(error: PgError | null | undefined): boolean {
  if (!error) return false;
  return (
    error.code === '42P01' ||
    error.code === 'PGRST205' ||
    Boolean(error.message?.includes('schema cache')) ||
    Boolean(error.message?.includes('does not exist'))
  );
}

export function errorMessage(err: unknown, fallback = 'Błąd połączenia z bazą'): string {
  if (err && typeof err === 'object' && 'message' in err && typeof err.message === 'string') {
    return err.message;
  }
  return fallback;
}
