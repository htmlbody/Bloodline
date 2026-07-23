# AI Orchestrator Agent

A 3-layer architecture for reliable, deterministic AI task execution.

## Architecture

```
┌─────────────────────────────────────────────┐
│              ORCHESTRATION                  │
│     (AI Agent — reads & decides)            │
├──────────────────┬──────────────────────────┤
│   DIRECTIVES     │       EXECUTION          │
│   (SOPs in MD)   │   (Python scripts)       │
│   directives/    │   execution/             │
└──────────────────┴──────────────────────────┘
```

| Layer           | Location       | Purpose                                   |
|-----------------|----------------|-------------------------------------------|
| **Directives**  | `directives/`  | SOPs describing *what* to do              |
| **Orchestration**| CLAUDE.md     | AI agent that reads directives & calls tools |
| **Execution**   | `execution/`   | Deterministic Python scripts that do work |

## Quick Start

```bash
# 1. Clone & enter project
cd "Antigravity 2"

# 2. Set up environment
cp .env.example .env     # then fill in your keys
pip install -r requirements.txt

# 3. Try the example script
python execution/fetch_url.py --url https://example.com --output .tmp/output.txt
```

## Project Structure

```
.
├── CLAUDE.md               # System prompt / orchestration rules
├── README.md               # This file
├── .env.example            # Environment variable template
├── .gitignore
├── requirements.txt
├── directives/             # SOPs (Markdown)
│   ├── README.md
│   ├── _template.md
│   └── example_directive.md
├── execution/              # Deterministic scripts
│   ├── README.md
│   ├── fetch_url.py
│   └── utils.py
└── .tmp/                   # Temporary files (git-ignored)
```

## Adding New Tasks

1. **Write a directive** — copy `directives/_template.md` and fill it in.
2. **Write an execution script** — add a Python script in `execution/`.
3. **The orchestrator** reads the directive and calls the script.

## Principles

- Prefer **deterministic execution** over probabilistic reasoning
- Push complexity into **tools/scripts**, not the AI
- **Self-correct** on failure and record lessons learned
- **Never simulate** — always call the real tool

See `CLAUDE.md` for the full operating instructions.

## Deployment

This is a static website. You can deploy it easily using Vercel or Netlify.

### Deploying to Vercel
1. Install Vercel CLI: `npm i -g vercel`
2. Run `vercel` in the project root.
3. Follow the prompts to deploy.

### Deploying to Netlify
1. Drag and drop the project folder to the Netlify app.
2. Or use the Netlify CLI: `npm i -g netlify-cli` then `netlify deploy`.
