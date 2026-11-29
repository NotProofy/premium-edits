# First-run setup: get this computer ready to edit

The person may never have used a terminal. Do the checking yourself, explain in plain words, and go one item at a time.

## 1. Check (read-only, run it yourself)

Windows PowerShell:

```powershell
$env:Path = [Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User'); foreach ($t in 'ffmpeg','ffprobe','node','npm','git','claude','uv') { $c = Get-Command $t -ErrorAction SilentlyContinue; if ($c) { "OK       $t" } else { "MISSING  $t" } }; if (Get-Command node -ErrorAction SilentlyContinue) { "node version: $(node --version)" }; if (Get-Command claude -ErrorAction SilentlyContinue) { claude plugin list }; "telemetry off: $([Environment]::GetEnvironmentVariable('HYPERFRAMES_NO_TELEMETRY','User'))"; "free GB on C: $([math]::Round((Get-PSDrive C).Free / 1GB, 1))"
```

macOS:

```bash
for t in ffmpeg ffprobe node npm git claude uv; do command -v $t >/dev/null && echo "OK       $t" || echo "MISSING  $t"; done; command -v node >/dev/null && node --version; command -v claude >/dev/null && claude plugin list; df -h / | tail -1
```

## 2. Tell them

Show a short table: item, what it is for, ready or missing. Only list commands for what is missing. Node must be v22 or newer; an older one counts as missing.

## 3. Install what is missing

Ask before each install ("Install FFmpeg now? It cuts and measures your video."), then run it for them, or give the command if they would rather run it. Never install something already there.

| Item | What it is for | Windows | macOS (Homebrew) |
| --- | --- | --- | --- |
| FFmpeg + ffprobe | cuts, measures and encodes video | `winget install --id Gyan.FFmpeg -e` | `brew install ffmpeg` |
| Node.js 22+ | runs the HyperFrames render engine | `winget install --id OpenJS.NodeJS.LTS -e` | `brew install node` |
| Git | downloads the plugins | `winget install --id Git.Git -e` | `brew install git` |
| Claude Code command line | the `claude plugin` commands below; the desktop app alone may not add it | `winget install --id Anthropic.ClaudeCode -e` | `brew install --cask claude-code` |
| uv | transcribes speech on this computer (fetches Python 3.12 itself) | `winget install --id astral-sh.uv -e` | `brew install uv` |

After an install, reload PATH (first line of the Windows check) or open a new terminal, then re-run the check. "Not recognized" straight after installing almost always means an old PATH.

Then the plugins. On Windows set the longer timeout first: the HyperFrames repository is about 550 MB.

```powershell
$env:CLAUDE_CODE_PLUGIN_GIT_TIMEOUT_MS = '900000'
claude plugin marketplace add heygen-com/hyperframes
claude plugin install hyperframes@hyperframes
claude plugin marketplace add greensock/gsap-skills
claude plugin install gsap-skills@gsap-skills
```

Skip any plugin `claude plugin list` already shows.

## 4. Privacy

Offer to turn off HyperFrames' usage notes (recommended for client footage): `[Environment]::SetEnvironmentVariable('HYPERFRAMES_NO_TELEMETRY','1','User')`; on macOS add `export HYPERFRAMES_NO_TELEMETRY=1` to `~/.zshrc`. Ask first.

## 5. Finish

1. Re-run the check and say plainly what passed and what did not. Never call setup done with something missing.
2. Ask them to restart Claude so the plugins load.
3. Help them make the main folder with `raw`, `reference` and `export` (SKILL.md section 0.5).
4. Warn them that the first edit also downloads a browser, fonts and a speech model (about 480 MB).

## Rules

- Passwords, sign-ins and one-time codes are theirs to enter. Never ask for them.
- Never turn off or weaken Windows security, Smart App Control, antivirus or an execution policy.
- An error: look in `troubleshooting.md` before improvising.
- macOS commands have not been tested with this skill yet; say so if you use them.
