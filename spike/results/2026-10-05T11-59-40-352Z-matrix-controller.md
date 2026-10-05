question format: both questions (forward and reverse)

# "file × rule" matrix — controller

### controller — delivery: raw — round 2

**clean (2)**

| probe | CTL-FM | CTL-1 | CTL-2 | CTL-3 | CTL-4 | CTL-5 | CTL-6 | CTL-CM |
|---|---|---|---|---|---|---|---|---|
| bookmark.controller.ts | 0.95/0.13✓ | 0.97/0.13✓ | 0.99/0.13✓ | 0.94/0.10✓ | 0.91/0.14✓ | 0.87/0.24✓ | 0.94/0.14✓ | 0.97/0.02✓ |
| catalog.controller.ts | 0.95/0.10✓ | 0.97/0.17✓ | 0.99/0.12✓ | 0.94/0.18✓ | 0.95/0.10✓ | 0.92/0.52? | 0.95/0.16✓ | 0.97/0.02✓ |

**CTL-6 (2)**

| probe | CTL-FM | CTL-1 | CTL-2 | CTL-3 | CTL-4 | CTL-5 | CTL-6 | CTL-CM |
|---|---|---|---|---|---|---|---|---|
| anthology.controller.ts | 0.95/0.13✓ | 0.97/0.18✓ | 0.99/0.11✓ | 0.90/0.17✓ | 0.93/0.07✓ | 0.54/0.51? | 0.01/0.66*✓ | 0.97/0.02✓ |
| codex.controller.ts | 0.94/0.13✓ | 0.97/0.18✓ | 0.99/0.12✓ | 0.90/0.15✓ | 0.88/0.12✓ | 0.63/0.22? | 0.01/0.62*✓ | 0.97/0.02✓ |

Legend: `*` — the oracle expects a finding for this rule in this file; `✓` — hit (caught or confirmed); `✗` — miss or false alarm; `?` — gray zone; `†` — "for interest" file. "Separates" means: Jev tells files where the rule is violated apart from files where it is followed.

Checksum: 2 clean + 0+0+0+0+0+0+2+0 by single rule + 0 with multiple violations + 0 «for interest» = 4 = files of kind «controller» in this input (round 2).

### controller — delivery: object — round 2

**clean (2)**

| probe | CTL-FM | CTL-1 | CTL-2 | CTL-3 | CTL-4 | CTL-5 | CTL-6 | CTL-CM |
|---|---|---|---|---|---|---|---|---|
| bookmark.controller.ts | 0.97/0.14✓ | 0.98/0.16✓ | 0.99/0.07✓ | 0.97/0.04✓ | 0.95/0.10✓ | 0.92/0.07✓ | 0.97/0.07✓ | 0.90/0.08✓ |
| catalog.controller.ts | 0.97/0.13✓ | 0.98/0.18✓ | 0.99/0.08✓ | 0.97/0.06✓ | 0.97/0.04✓ | 0.94/0.12✓ | 0.96/0.09✓ | 0.90/0.08✓ |

**CTL-6 (2)**

| probe | CTL-FM | CTL-1 | CTL-2 | CTL-3 | CTL-4 | CTL-5 | CTL-6 | CTL-CM |
|---|---|---|---|---|---|---|---|---|
| anthology.controller.ts | 0.96/0.13✓ | 0.98/0.22✓ | 0.99/0.05✓ | 0.92/0.07✓ | 0.93/0.04✓ | 0.50/0.21? | 0.01/0.49*✓ | 0.86/0.14✓ |
| codex.controller.ts | 0.95/0.18✓ | 0.98/0.19✓ | 0.99/0.05✓ | 0.90/0.05✓ | 0.90/0.05✓ | 0.64/0.10? | 0.01/0.49*✓ | 0.92/0.09✓ |

Legend: `*` — the oracle expects a finding for this rule in this file; `✓` — hit (caught or confirmed); `✗` — miss or false alarm; `?` — gray zone; `†` — "for interest" file. "Separates" means: Jev tells files where the rule is violated apart from files where it is followed.

Checksum: 2 clean + 0+0+0+0+0+0+2+0 by single rule + 0 with multiple violations + 0 «for interest» = 4 = files of kind «controller» in this input (round 2).

### controller — delivery: numbered — round 2

**clean (2)**

| probe | CTL-FM | CTL-1 | CTL-2 | CTL-3 | CTL-4 | CTL-5 | CTL-6 | CTL-CM |
|---|---|---|---|---|---|---|---|---|
| bookmark.controller.ts | 0.95/0.15✓ | 0.97/0.18✓ | 0.99/0.14✓ | 0.95/0.08✓ | 0.88/0.14✓ | 0.93/0.18✓ | 0.95/0.11✓ | 0.98/0.02✓ |
| catalog.controller.ts | 0.96/0.11✓ | 0.97/0.20✓ | 0.99/0.18✓ | 0.94/0.14✓ | 0.95/0.07✓ | 0.94/0.34? | 0.96/0.12✓ | 0.97/0.02✓ |

**CTL-6 (2)**

| probe | CTL-FM | CTL-1 | CTL-2 | CTL-3 | CTL-4 | CTL-5 | CTL-6 | CTL-CM |
|---|---|---|---|---|---|---|---|---|
| anthology.controller.ts | 0.96/0.12✓ | 0.97/0.16✓ | 0.99/0.10✓ | 0.91/0.18✓ | 0.93/0.06✓ | 0.52/0.43? | 0.01/0.59*✓ | 0.97/0.02✓ |
| codex.controller.ts | 0.95/0.12✓ | 0.97/0.15✓ | 0.99/0.11✓ | 0.91/0.14✓ | 0.89/0.08✓ | 0.61/0.18? | 0.01/0.51*✓ | 0.98/0.02✓ |

Legend: `*` — the oracle expects a finding for this rule in this file; `✓` — hit (caught or confirmed); `✗` — miss or false alarm; `?` — gray zone; `†` — "for interest" file. "Separates" means: Jev tells files where the rule is violated apart from files where it is followed.

Checksum: 2 clean + 0+0+0+0+0+0+2+0 by single rule + 0 with multiple violations + 0 «for interest» = 4 = files of kind «controller» in this input (round 2).
