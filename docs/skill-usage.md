# AI skills used

Nine of the ten sources in the plan were already installed on this machine. Only `webapp-testing` was missing.

| Source | Skill | Status | Used for |
|---|---|---|---|
| anthropics/skills | webapp-testing | Installed 2027-01-01 at commit `719bc4d`, after reading its code. Apache-2.0. In `.claude/skills` | Read for its browser-testing approach. The tests use Playwright's own runner, not its Python helper |
| anthropics/skills | frontend-design | Already installed | One distinctive element (the filing flag), everything else quiet |
| pbakaus/impeccable | impeccable | Already installed | Guidance for working tools, and its automatic detector. One finding, that Inter is a common font, was left because the brief suggests Inter. Its design picker was not run |
| Leonxlnx/taste-skill | design-taste-frontend | Already installed | Read for its rules against generic layouts |
| nextlevelbuilder/ui-ux-pro-max-skill | ui-ux-pro-max | Already installed | Its checklist: contrast, 44px controls, visible labels, no layout shift. Its search script is missing from this install, so no search was run |
| Nutlope/hallmark | hallmark | Already installed | Its linter on the page: no findings. Its rendered checks did not run because a tool was missing |
| emilkowalski/skills | emil-design-eng and others | Already installed | Its test for whether something should move. Result: chart animations removed |
| VoltAgent/awesome-design-md | design-md-library | Already installed | Not used |
| kaankiziltug/logo-design-skill | logo-design | Already installed | Not needed |
| greensock/gsap-skills | gsap-* | Already installed | Not needed: no GSAP |
| enesozturk/dimensional-drawing | dimensional-drawing | Already installed | Not needed |

Claude's built-in `dataviz` skill was also used, to choose the chart form and check the colours for colour blindness.
