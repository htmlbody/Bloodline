# Execution Scripts

This folder contains **deterministic Python scripts** that perform actual work.

Each script should:
- Accept clear inputs (CLI arguments or environment variables)
- Produce predictable outputs
- Handle errors gracefully and return meaningful exit codes
- Be testable and repeatable independently

## Naming Convention

Use lowercase with underscores:
```
execution/
├── fetch_url.py
├── process_csv.py
└── utils.py
```

## Guidelines

1. **No AI reasoning inside scripts** — scripts are purely deterministic.
2. **Use argparse** for CLI arguments.
3. **Return exit code 0** on success, non-zero on failure.
4. **Log clearly** using Python's `logging` module.
