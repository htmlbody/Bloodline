# Directive: Example — Fetch and Save URL Content

## Objective
Fetch the text content of a given URL and save it to a local file.

## Inputs
- `url` — The URL to fetch (required)
- `output_path` — File path to save output (default: `.tmp/output.txt`)

## Outputs
- A text file containing the fetched content at `output_path`.

## Tools / Scripts
- `execution/fetch_url.py` — Fetches URL content and writes it to disk.

## Steps
1. Validate that `url` is provided and well-formed.
2. Call `execution/fetch_url.py --url <url> --output <output_path>`.
3. Verify the output file was created and is non-empty.
4. Report success or failure.

## Edge Cases
- If the URL returns a non-200 status, log the error and report failure.
- If the output directory doesn't exist, create it before writing.

## Notes
- This is an example directive to demonstrate the project structure.
