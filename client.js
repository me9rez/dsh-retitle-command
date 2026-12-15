/**
 * Browser half: adds a "刷新标题" item to the session right-click menu.
 *
 * The menu gesture captures the clicked session, so the action stays bound to
 * that session even after the selection moves. Selecting it dispatches the
 * `/retitle` slash command through the remote command service, which is the
 * same path the composer takes.
 */

window.__ModuleLoader__.load({
  id: '@local/dsh-retitle-command',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    /** 16px refresh glyph, stroke only, follows the menu's currentColor. */
    function RetitleIcon() {
      return h('svg', {
        xmlns: 'http://www.w3.org/2000/svg',
        viewBox: '0 0 16 16',
        width: 16,
        height: 16,
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.2,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
      },
        h('path', { d: 'M14.5001 8C14.5 9.28552 14.1188 10.5422 13.4045 11.611C12.6903 12.6799 11.6752 13.5129 10.4875 14.0049C9.29982 14.4968 7.99295 14.6255 6.73212 14.3747C5.4713 14.124 4.31314 13.505 3.4041 12.596C2.49514 11.687 1.87614 10.5288 1.62537 9.26798C1.37459 8.00716 1.50331 6.70028 1.99525 5.51261C2.48719 4.32494 3.32025 3.30981 4.3891 2.59557C5.45795 1.88134 6.71458 1.50008 8.0001 1.5C9.9001 1.5 11.7001 2.3 13.0001 3.6L14.5001 5.1' }),
        h('path', { d: 'M14.4999 1.5V5.1H10.8999' }),
      )
    }

    return {
      inject: ['contextMenus', 'remote', 'remote.commands', 'slots'],
      apply(ctx) {
        ctx.slots.inject('contextMenu.icon', () => ctx.slots.register(
          { name: 'contextMenu.icon', key: 'retitle-command.refresh' }, RetitleIcon,
        ))
        ctx.effect(() => ctx.contextMenus.register({
          id: 'retitle-command.session-refresh',
          target: 'session',
          order: 120,
          resolve(target) {
            return [{
              id: 'retitle',
              label: '刷新标题',
              icon: { key: 'retitle-command.refresh' },
              run: async () => {
                try {
                  const outcome = await ctx.remote.commands.execute(target.sessionId, '/retitle', [])
                  if (!outcome.ok) throw new Error(outcome.error.message)
                  if (outcome.value === undefined) throw new Error('会话没有可用的命令处理器')
                  if (outcome.value.result.kind === 'error') throw new Error(outcome.value.result.text)
                } catch (error) {
                  const reason = error instanceof Error ? error.message : String(error)
                  ctx.contextMenus.notify(`刷新标题失败：${reason}`, false)
                }
              },
            }]
          },
        }))
      },
    }
  },
})
