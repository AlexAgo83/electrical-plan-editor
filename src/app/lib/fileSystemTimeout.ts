/** Persisted File System Access handles can leave browser operations pending indefinitely. */
export const FILE_SYSTEM_TIMEOUT_MS = 8000;

export class FileSystemTimeoutError extends Error {
  constructor() {
    super("File system operation did not respond.");
    this.name = "FileSystemTimeoutError";
  }
}

/** Stops waiting; the underlying browser operation cannot be cancelled. */
export async function withFileSystemTimeout<T>(operation: Promise<T>, timeoutMs = FILE_SYSTEM_TIMEOUT_MS): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      operation,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new FileSystemTimeoutError()), timeoutMs);
      })
    ]);
  } finally {
    clearTimeout(timer);
  }
}
