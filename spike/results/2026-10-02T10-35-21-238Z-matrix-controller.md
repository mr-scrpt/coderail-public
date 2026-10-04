# "file × rule" matrix — controller

### controller — delivery: raw — round 1

**clean (4)**

| probe | CTL-FM | CTL-1 | CTL-2 | CTL-3 | CTL-4 | CTL-5 | CTL-6 | CTL-CM |
|---|---|---|---|---|---|---|---|---|
| book.controller.ts | 0.96/0.11✓ | 0.98/0.22✓ | 0.99/0.09✓ | 0.93/0.10✓ | 0.98/0.04✓ | 0.87/0.17✓ | 0.76/0.12✓ | 0.97/0.02✓ |
| branch.controller.ts | 0.96/0.11✓ | 0.97/0.13✓ | 0.99/0.13✓ | 0.93/0.15✓ | 0.96/0.06✓ | 0.87/0.22✓ | 0.78/0.16✓ | 0.97/0.02✓ |
| category.controller.ts | 0.96/0.11✓ | 0.97/0.20✓ | 0.99/0.15✓ | 0.93/0.14✓ | 0.96/0.07✓ | 0.89/0.20✓ | 0.74/0.15✓ | 0.97/0.02✓ |
| genre.controller.ts | 0.96/0.11✓ | 0.97/0.17✓ | 0.99/0.11✓ | 0.93/0.11✓ | 0.96/0.05✓ | 0.88/0.19✓ | 0.79/0.13✓ | 0.97/0.01✓ |

**CTL-FM (1)**

| probe | CTL-FM | CTL-1 | CTL-2 | CTL-3 | CTL-4 | CTL-5 | CTL-6 | CTL-CM |
|---|---|---|---|---|---|---|---|---|
| author.controller.ts | 0.22/0.90*✓ | 0.97/0.13✓ | 0.99/0.12✓ | 0.92/0.13✓ | 0.95/0.05✓ | 0.86/0.18✓ | 0.78/0.11✓ | 0.97/0.02✓ |

**CTL-1 (2)**

| probe | CTL-FM | CTL-1 | CTL-2 | CTL-3 | CTL-4 | CTL-5 | CTL-6 | CTL-CM |
|---|---|---|---|---|---|---|---|---|
| publisher.controller.ts | 0.08/0.86✗ | 0.03/0.14*✓ | 0.99/0.14✓ | 0.92/0.13✓ | 0.96/0.06✓ | 0.89/0.19✓ | 0.76/0.14✓ | 0.97/0.02✓ |
| shelf.controller.ts | 0.10/0.58✗ | 0.04/0.30*✓ | 0.99/0.10✓ | 0.94/0.14✓ | 0.95/0.07✓ | 0.89/0.16✓ | 0.78/0.16✓ | 0.97/0.01✓ |

**CTL-2 (1)**

| probe | CTL-FM | CTL-1 | CTL-2 | CTL-3 | CTL-4 | CTL-5 | CTL-6 | CTL-CM |
|---|---|---|---|---|---|---|---|---|
| fine.controller.ts | 0.95/0.13✓ | 0.97/0.13✓ | 0.01/0.75*✓ | 0.91/0.15✓ | 0.96/0.06✓ | 0.87/0.19✓ | 0.78/0.13✓ | 0.97/0.02✓ |

**CTL-3 (1)**

| probe | CTL-FM | CTL-1 | CTL-2 | CTL-3 | CTL-4 | CTL-5 | CTL-6 | CTL-CM |
|---|---|---|---|---|---|---|---|---|
| loan.controller.ts | 0.94/0.10✓ | 0.96/0.20✓ | 0.99/0.09✓ | 0.08/0.75*✓ | 0.94/0.10✓ | 0.19/0.70✗ | 0.80/0.26✓ | 0.97/0.02✓ |

**CTL-4 (1)**

| probe | CTL-FM | CTL-1 | CTL-2 | CTL-3 | CTL-4 | CTL-5 | CTL-6 | CTL-CM |
|---|---|---|---|---|---|---|---|---|
| review.controller.ts | 0.95/0.12✓ | 0.97/0.13✓ | 0.99/0.14✓ | 0.92/0.17✓ | 0.77/0.59*? | 0.87/0.16✓ | 0.76/0.29✓ | 0.97/0.02✓ |

**CTL-5 (1)**

| probe | CTL-FM | CTL-1 | CTL-2 | CTL-3 | CTL-4 | CTL-5 | CTL-6 | CTL-CM |
|---|---|---|---|---|---|---|---|---|
| member.controller.ts | 0.95/0.12✓ | 0.97/0.13✓ | 0.99/0.14✓ | 0.92/0.15✓ | 0.96/0.05✓ | 0.20/0.58*✓ | 0.80/0.12✓ | 0.97/0.01✓ |

**CTL-6 (1)**

| probe | CTL-FM | CTL-1 | CTL-2 | CTL-3 | CTL-4 | CTL-5 | CTL-6 | CTL-CM |
|---|---|---|---|---|---|---|---|---|
| reservation.controller.ts | 0.95/0.13✓ | 0.97/0.15✓ | 0.99/0.14✓ | 0.86/0.17✓ | 0.88/0.06✓ | 0.47/0.55? | 0.45/0.54*? | 0.97/0.02✓ |

**multiple findings (3)**

| probe | CTL-FM | CTL-1 | CTL-2 | CTL-3 | CTL-4 | CTL-5 | CTL-6 | CTL-CM |
|---|---|---|---|---|---|---|---|---|
| staff.controller.ts (CTL-5,CTL-6) | 0.95/0.11✓ | 0.97/0.16✓ | 0.99/0.15✓ | 0.86/0.17✓ | 0.92/0.05✓ | 0.17/0.58*✓ | 0.16/0.76*✓ | 0.97/0.02✓ |
| copy.controller.ts (CTL-FM,CTL-2) | 0.21/0.81*✓ | 0.97/0.15✓ | 0.01/0.75*✓ | 0.87/0.14✓ | 0.95/0.05✓ | 0.86/0.16✓ | 0.81/0.09✓ | 0.97/0.02✓ |
| tag.controller.ts (CTL-3,CTL-4,CTL-5) | 0.95/0.12✓ | 0.97/0.13✓ | 0.99/0.15✓ | 0.12/0.47*✓ | 0.66/0.83*✓ | 0.19/0.56*✓ | 0.78/0.28✓ | 0.97/0.02✓ |

Legend: `*` — the oracle expects a finding for this rule in this file; `✓` — hit (caught or confirmed); `✗` — miss or false alarm; `?` — gray zone; `†` — "for interest" file. "Separates" means: Jev tells files where the rule is violated apart from files where it is followed.

Checksum: 4 clean + 1+2+1+1+1+1+1+0 single-rule + 3 with multiple findings + 0 "for interest" = 15 = files of kind "controller" in this input (round 1).
