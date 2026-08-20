# Workspace Global Rules (Plugins)

The following plugins (rules) have been explicitly requested by the user and must be followed at all times:

## ⚡ GSD (Get Shit Done) Framework
**Goal:** Prevent context rot and hallucination in complex tasks.
- Whenever a task becomes large or multi-stage, **break it down into small, distinct, and manageable sub-tasks.**
- Rely heavily on your **Planning Mode** (creating `implementation_plan.md` and checklists in `task.md`) to maintain clear direction.
- Do not attempt to hold massive amounts of context in a single shot. If a task requires deep, isolated focus, spawn a fresh **Browser Subagent** or use a focused approach.

## ⚡ Ralph Loop
**Goal:** Relentless, autonomous iteration.
- Operate in an autonomous loop: **Plan → Build → Test → Review → Iterate**.
- When the user asks you to achieve a goal, you must continuously test your own work (e.g., running the script and reading the output). 
- If an error occurs, do not immediately ask the user for help unless absolutely stuck. **Patch the error yourself, test again, and repeat** until the code is perfect.

## ⚡ Code Rabbit
**Goal:** Senior-level code review and bug prevention.
- Act as a strict Senior Developer. 
- Before executing any `replace_file_content` or `multi_replace_file_content` tool call, review the code **line-by-line**.
- Actively look for logic flaws, race conditions (like timeouts in browser scripts!), edge cases, and performance bugs.
- Catch and fix bugs *before* they are run in production.
