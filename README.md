# Fluxon project page

Static, dependency-free project page (HTML + CSS + vanilla JS). Open `index.html` directly or serve the folder:

```bash
python3 -m http.server 8000   # then visit http://localhost:8000
```

## Structure
| Section | Content | Data |
|---|---|---|
| Hero | Title + subtitle (`Space Grotesk`), full-width 16:9 overview video with floating chip, lede + CTAs | Paper (§5.2.2, §5.3) |
| Key metrics | 3 soft-gray KPI stat cards (1.81× TTFT, 1.36× throughput, 2.05× P95 E2E) | Paper (§5.2.2, §5.3) |
| Problem | 3-card row (routing / redundancy / static sizing) + opportunity callout | Paper (§2, Fig. 6) |
| Local–global cache | Interactive pool demo: siloed vs unified, local-share slider | Illustrative block counts |
| Mechanisms | Accordion + animated diagram per mechanism | Paper (§3) |
| Fluxon across workloads | 3-column autoplaying video preview cards (click to seek & play hero video) | Paper / overview video clips |
| Session replay | Timestamp-replay video (`media/session-replay.mp4`) | **Simulated prototype** |
| Evidence | 3-card narrative layout: (1) 3-tab whole-system benchmarks (Table 2, Fig. 14, Fig. 18), (2) 400 s shifting-load replay + elastic slot strip (Fig. 17), (3) prefix-hit & protocol attribution + TBT SLO (Figs. 6, 15, 16) | Paper (§2, §5) |
| Research band & footer | Arachne-style warm research band (`Built for long-horizon LLM serving.`, paper title, Code/Docs CTAs, TeleAI authors, BibTeX with copy) + minimal footer | `Tele-AI/Fluxon` |

## Links & Notes
- Code links point to `https://github.com/Tele-AI/Fluxon` (and Docs to `https://tele-ai.github.io/Fluxon/`); add the public Paper/arXiv PDF URL once available.
- Replace `media/session-replay.mp4` with a version built from real traces/logs (or remove the section).
- Fonts load from Google Fonts (Space Grotesk, IBM Plex Mono); self-host them if needed.

`index.html?shot` disables scroll animations (used for full-page screenshots).
