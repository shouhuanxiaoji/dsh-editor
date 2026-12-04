/**
 * Host half of the sidebar file editor.
 *
 * Exposes a small Remote service `sidebarFiles` with one method, `writeText`,
 * so the browser editor can save a file back into the Session workspace.
 * This uses the Typert SRC fallback (source-code binding + marker), so no
 * generated `/remote` artifact or build step is required.
 */

const REMOTE_METHODS_MARKER = '@deepseek-ai/dsh-typert-protocol/remote-methods'

function remoteError(code, message, cause) {
  const error = new Error(message)
  Object.assign(error, { isDSHRemoteError: true, code, details: {} })
  if (cause !== undefined) error.cause = cause
  return error
}

export class SidebarFiles {
  // `fs` is the composed filesystem service; `sessions` is optional so this
  // plugin stays inactive-safe in profiles without the Session store.
  static inject = ['fs']

  constructor(ctx) {
    this.ctx = ctx
    this.name = 'sidebarFiles'
    this.typertRemote = Object.freeze({
      service: this,
      serviceKey: 'sidebarFiles',
      namespace: 'sidebarFiles',
    })
  }

  /**
   * Write UTF-8 text to a file, resolved against the active Session workspace.
   * @param path - absolute path or path relative to the Session workspace root.
   * @param content - the full UTF-8 text to write.
   * @param signal - caller lifetime.
   */
  async writeText(path, content, signal) {
    if (typeof path !== 'string' || path.length === 0) {
      throw remoteError('gateway/bad-request', 'path must be a non-empty string')
    }
    if (typeof content !== 'string') {
      throw remoteError('gateway/bad-request', 'content must be a string')
    }

    try {
      const target = await this.ctx.fs.resolve(path, { signal })
      const outcome = await this.ctx.fs.writeText(target, content, undefined, signal)

      // Publish the change so the sidebar tree/preview refresh their watchers.
      try {
        this.ctx.emit('fs/observed', target, { kind: 'present', version: outcome.version }, undefined)
      } catch {
        // Observation is best-effort; the write itself already succeeded.
      }

      return {
        path: target.displayPath,
        operation: outcome.operation,
        version: outcome.version,
        bytes: content.length,
      }
    } catch (error) {
      if (signal?.aborted) throw remoteError('gateway/cancelled', 'write was aborted', error)
      if (error?.isDSHRemoteError) throw error
      const code = error?.code === 'FS_NOT_FOUND' ? 'gateway/not-found'
        : error?.code === 'FS_PERMISSION_DENIED' ? 'gateway/forbidden'
        : 'gateway/internal'
      throw remoteError(code, `write failed: ${error?.message ?? String(error)}`, error)
    }
  }
}

// Declare `writeText` as a directly-invoked Remote method for the SRC fallback.
Object.defineProperty(SidebarFiles.prototype, REMOTE_METHODS_MARKER, {
  configurable: true,
  value: Object.freeze({
    version: 1,
    methods: Object.freeze([
      Object.freeze({ method: 'writeText', invocation: Object.freeze({ kind: 'direct' }) }),
    ]),
  }),
})

export function apply(ctx) {
  ctx.provide('sidebarFiles', new SidebarFiles(ctx))
}
