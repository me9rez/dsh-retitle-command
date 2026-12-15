/**
 * Human-facing `/retitle` command.
 *
 * Calls the session-title service's explicit `refresh`, which re-runs the
 * registered title provider over every eligible human message. Unlike the
 * automatic path, this also lifts a title pinned by a manual rename.
 * @module @local/dsh-retitle-command
 */

/** Cordis plugin name. */
export const name = 'retitle-command'

/** Host services this row depends on. */
export const inject = ['commands', 'sessionTitle']

/**
 * Register the command on the context that mounts this row.
 * @param ctx - context owning the command registry and the title service.
 */
export function apply(ctx) {
  ctx.effect(() => ctx.commands.register({
    name: 'retitle',
    description: '根据当前会话的全部消息重新生成标题',
    async handler({ agent, signal }) {
      try {
        const snapshot = await ctx.sessionTitle.refresh(agent.session, signal)
        if (snapshot === undefined) {
          return { kind: 'error', text: '这个会话还没有可用的用户消息，暂时没法生成标题。' }
        }
        return {
          kind: 'success',
          text: `标题已更新为「${snapshot.title}」`,
          sourceEventSeq: snapshot.eventSeq,
        }
      } catch (error) {
        // Cancellation belongs to the caller, not to a command failure.
        if (signal.aborted) throw error
        const reason = error instanceof Error ? error.message : String(error)
        return { kind: 'error', text: `刷新标题失败：${reason}` }
      }
    },
  }))
}
