# Troubleshooting (seen on real edits)

Each row is a problem hit on a real client edit (Windows 11, 2026-11-28) and what fixed it. Never weaken a security protection to get past one.

## Setup and plugins

| Symptom | Fix |
| --- | --- |
| `claude plugin marketplace add heygen-com/hyperframes` times out after 120 s (the repo is ~550 MB) | In the same PowerShell: `$env:CLAUDE_CODE_PLUGIN_GIT_TIMEOUT_MS = '900000'`, then add + install again |
| "Failed to clean up a leftover marketplace staging directory … EBUSY … `..clone`" | The timed-out git is still releasing its files. Wait until no `git.exe` runs, delete `~/.claude/plugins/marketplaces/<name>..clone`, retry |
| "N files … checked out as Git LFS pointer files" after the HyperFrames install | Only an internal demo skill is affected; the published skills under `skills/` are complete. Check with `grep -rl git-lfs.github.com/spec <plugin>/skills` |
| `ffmpeg`, `gh` or `claude` "is not recognized" right after `winget install` | The running shell has the old PATH. Open a new shell, or reload PATH: `$env:Path = [Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User')`; `gh` is at `C:\Program Files\GitHub CLI\gh.exe` |

## HyperFrames CLI

| Symptom | Fix |
| --- | --- |
| `npm error notarget No matching version found for hyperframes@0.9.105` | The plugin pins a CLI release npm has not published yet. HyperFrames' rules forbid silently switching: ask the person. On a yes, run the CLI directly with the newest npm release (`npm view hyperframes version`): `npx -y hyperframes@<that version> <command>` with `HYPERFRAMES_SKIP_SKILLS=1 HYPERFRAMES_NO_UPDATE_CHECK=1 HYPERFRAMES_NO_TELEMETRY=1` set, from the project folder (no `package.json` there that could pick another version) |
| `hyperframes init … --json` → `json_unsupported` | `init` has no JSON output: run it without `--json` (set `CI=1` to skip prompts) |
| `hyperframes catalog … --json` → `TimeoutError`, `[]` | The registry fetch timed out (often while a big download shares the connection). Retry later, or hand-build the element following `/hyperframes` references |
| First `check` / `snapshot` / `render` is slow | It downloads Chrome and fonts once (cached under `~/.cache/hyperframes`). A 20 s 1080×1920 short then renders in ~4 min on a laptop |

## Transcription

| Symptom | Fix |
| --- | --- |
| `transcribe` → `{"ok":false,"skipped":true,"reason":"whisper_unavailable","install":"hyperframes models install parakeet"}` | Run `hyperframes models install parakeet`. If its download stays at 0 bytes for over a minute with no open connection, stop it and use `scripts/transcribe.py` (faster-whisper) |
| `ImportError: DLL load failed … An Application Control policy has blocked this file` (PyAV, from faster-whisper) | Windows Smart App Control blocks that DLL. **Never ask the person to turn Smart App Control off.** `scripts/transcribe.py` decodes audio with ffmpeg and never loads PyAV |
| `ModuleNotFoundError: No module named 'requests'` | Add `--with requests` to the `uv run` line |
| Transcript word times sit 0.1-0.3 s off the real speech, or a word appears twice ("one one") | Expected from Whisper. Cut on `scripts/cutlab.mjs pauses`, check repeats with a splice test, and take caption timings from a transcript of the assembled cut (`silence-and-cuts.md`) |

## Footage

| Symptom | Fix |
| --- | --- |
| The clips already carry burned-in subtitles | Stacked layout: crop the video above the text and put a brand panel below (SKILL.md section 2, `templates/build-short.mjs`). Ask the client to record without on-screen captions next time |
| Very low-resolution source (e.g. 360×640) | It upscales 3× to 1080×1920 and looks softer: say so in the delivery note; don't punch in past ~110 % on it |
| Seeking freezes on a clip in preview or render | Re-encode with a keyframe every second: `-c:v libx264 -crf 15 -g <fps> -keyint_min <fps>` |
