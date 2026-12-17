# Byom Claude Status

[한국어](README.ko.md)

A mod for Claude Code that shows your usage limits, cache and context in one line above the prompt.
It never calls a model, so it uses none of your limits.

![The band above the prompt](images/band.png)

## What it shows

| Pill | Content |
| --- | --- |
| `5h` | How much of the 5-hour limit is used, and the time until it resets |
| `W` | How much of the weekly limit is used |
| `Fable` | How much of a weekly limit that applies to one model is used (when your plan has one) |
| Music | The current track with playback buttons (Windows, off by default) |
| Agents | The number of subagents running, or `✓` and the total once all have finished |
| `Cache` | The time until the prompt cache expires |
| Context | The tokens used, and the share of the window that applies to your auto-compact setting |

- Hover over a pill for details, such as when the weekly limit would run out or how far away auto-compact is.
- A number turns orange when you are ahead of pace or the cache is about to expire, and red when you are far ahead of pace or a limit is close.
- English and Korean are supported. The language follows your computer.

![The details for each pill](images/cards-en.png)

In a narrow window, the least important parts are dropped first so that it stays on one line.

![The band in narrower windows](images/narrow.png)

## Install

Claude desktop app
1. In the Code tab, click `+` next to the prompt box and choose Plugins.
2. Choose Add marketplace and enter `Byom-Byom/claude-status`.
3. Add Byom Claude Status, then restart the app.

Terminal
```
claude plugin install byom-status --marketplace Byom-Byom/claude-status
```

Claude Code 2.1.333 or later is required. In the terminal, the band is a line of text instead of colored pills.

## Settings

Change these under `/config` in Claude Code running in a terminal. You can also set them when you install, by adding for example `--config music=true` to the command.

| Name | Values | Default |
| --- | --- | --- |
| Language | `auto`, `ko`, `en` | `auto` |
| Music | on, off | off |

Music shows what is playing on Windows. It works with browsers and music apps, with no sign-in. Keep in mind that the track can be seen when you share or capture your screen.

## Notes

- Limits appear only when you are signed in with a subscription.
- The band may be missing in a conversation you have not used for a while. It comes back when you send a message.
- When only the cache has expired, the band stays and the `Cache` pill says "expired".
- In a new conversation, the cache time appears after the first reply.

## Privacy

- The only outside request checks Anthropic's usage address every 5 minutes for your limits, including usage on other devices. Claude Code handles the sign-in itself and never passes it to the mod.
- The only file it reads directly is Claude Code's own `~/.claude.json`. That file also holds account details, but the mod uses only the entry on how long-inactive conversations are summarized, and never stores or sends the rest.
- Usage figures for each conversation, your limit percentages and the current track are stored only on your computer. A conversation's figures are deleted the next time you open a conversation, once 8 days have passed since its last use. If you turn Music off, the track is deleted the next time a conversation starts.
- Hovering over the agents pill shows each agent's task and the start of the command it is running. Values that look like passwords or keys are hidden, but keep this in mind when you share your screen.

## License

[Apache License 2.0](LICENSE). Modified from token-weather-usage in [augiefra/claude-mods](https://github.com/augiefra/claude-mods). The changes are listed in [NOTICE](NOTICE).

This is an unofficial mod, not affiliated with Anthropic.
