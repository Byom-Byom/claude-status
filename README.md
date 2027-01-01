# Byom Claude Status

[한국어](README.ko.md)

A mod for the Claude desktop app that shows your usage limits, cache and context in one line above the prompt.

- It never calls a model, so it uses none of your limits.
- Hover over an item for details.
- English and Korean are supported. The language follows your computer.

![The band above the prompt](images/band.png)

## Notice

With every patch, Anthropic's Claude desktop app gains unwelcome features, and useless ones that only get in the way. If the band does not show up properly, the cause may be one of these features or a bug in the app, rather than an outdated mod or a problem in its code.

### If the band is missing

- Press Windows `F5` / Mac `Cmd+R` to reload the app window.
- Don't worry, work in progress is not canceled. If the app warns you about unsaved work, save it first.
- If you stop Claude after sending a message but before it replies, a [bug in the app](https://github.com/anthropics/claude-code/issues/119828) keeps the band hidden. The mod cannot fix this.

## What it shows

| Item | Content |
| --- | --- |
| Calendar | How much of the weekly limit is used, plus any weekly limit for a single model |
| `5h` | How much of the 5-hour limit is used, and the time until it resets |
| Music | The current track with playback buttons (Windows, off by default) |
| `Agent` | The number of agents running, or `✓` and the number done once none are running, with a count of any that failed or were stopped. Click it to open Background tasks |
| `Cache` | The time until the cache expires. In conversations that qualify for an automatic summary, also the time until the summary or whether there is one |
| Context | How many tokens Claude reads for each reply, and the maximum |
| Folder | Click it to open the file list |

- Limits turn orange at 80% and red at 90%.
- When you send a new message, agents that are already done are no longer counted in `Agent`. While the count is 0, hover over it to see them under `Earlier work`. Agents run by a workflow are not counted.
- As the window narrows, labels, the folder button and music are hidden first, then the agents. The limits, the reset time, the cache and the context always stay. At the narrowest, the band splits into two lines and the hidden items other than music return where they fit.
- On the new session screen, set the working folder below the prompt to see your limits and when they reset. Without a working folder, the band does not appear.

![The details for each item](images/cards-en.png)

![The band in narrower windows](images/narrow.png)

## Cache and summaries

- For every reply, Claude reads the earlier conversation, the files it opened and its instructions. While the cache lasts, this uses less of your limit.
- Within a subscription's limits, the cache lasts one hour after the last reply. Past your limit or with an API key, it lasts 5 minutes by default.
- Automatic summary: if a conversation of 200k tokens or more gets no message for about 54 minutes, Claude Code writes a summary and uses it once the cache has expired. No summary is written if you quit the app, shut down the computer or let it sleep before the 54 minutes are up. The `Cache` item counts down to the summary with a blue ring.
- No summary: once about 70% of the weekly limit is used, automatic summaries seem to stop. This is not in the official docs. It is based on [user reports](https://github.com/anthropics/claude-code/issues/113407) and our own records. The `Cache` item then turns into a solid orange circle. Without a summary, Claude reads the full conversation again when you return, so ask Claude to write a handover or run `/compact` before you step away.
- Reopened conversations: after you restart the app or the computer, the `Cache` item still shows the time left on the cache or that it has expired, based on the time of the last reply. If a summary was written before you quit, it shows `Summary saved` once the cache has expired, but Claude Code may still read the full conversation instead of using it.
- Auto-compact: this is a separate feature. When a conversation nears a set size (400k by default on 1M models), Claude Code replaces the earlier conversation with a summary, even while you are working. While auto-compact is on, the context item shows this size as the maximum.
- To change the size at which automatic summaries apply, set it in Claude Code's settings file, `~/.claude/settings.json`, for example `"env": { "CLAUDE_CODE_IDLE_COMPACT_MIN_TOKENS": "300000" }`. It must be at least 100000 and smaller than the auto-compact size. The `Cache` item follows this size.
- To turn automatic summaries off, set `"idleCompaction": false` in the same file.

![How the Cache item changes](images/cache-en.png)

## Install

Ask Claude to install the mod in this repository.

To install it yourself, run this in a terminal, then restart the app.

```
claude plugin install byom-status --marketplace Byom-Byom/claude-status
```

## Settings

Add settings to the install command, for example `--config music=true`. To change them later, ask Claude.

| Name | Values | Default |
| --- | --- | --- |
| `language` | `auto`, `ko`, `en` | `auto` |
| `music` | `true`, `false` | `false` |

## Notes

- The band appears only in the Code tab of the Claude desktop app, in sessions that run on your computer. Tested with Claude Code 2.1.354.
- It does not appear in cloud sessions, because a mod installed on your computer does not reach them. A session you start from your phone is also a cloud session if it shows "Cloud" below the prompt.
- Limits appear only when you are signed in with a subscription.
- The terminal view from 1.x is not available in 2.0.

### Memory use

Measured on Windows. Your numbers may differ with your computer and Claude Code version.

| Item | Memory |
| --- | --- |
| The space Claude Code uses to run mods | About 52 MB for each running session. More mods add very little |
| This mod | About 5 MB for each running session |
| Music (off by default) | About 78 MB in total, however many sessions are running |

To follow the current track, the music item keeps PowerShell running. If that is too much memory, set `music` to `false` to turn it off.

## Privacy

- The mod makes only one kind of outside request: every 5 minutes, it asks Anthropic's server for your limits. Claude Code handles the sign-in and never passes it to the mod.
- The mod stores your limit percentages and reset times, and the last track played (title, artist, album, app and cover). They stay on your computer.
- What each agent worked on and for how long is saved in that conversation's transcript on your computer. To check whether a summary exists, the mod reads the summary file in the conversation's folder. It does not store the summary.
- The details show track names and what each agent is working on. Keep this in mind when you share your screen.

## License

[MIT](LICENSE). This is an unofficial mod, not affiliated with Anthropic.
