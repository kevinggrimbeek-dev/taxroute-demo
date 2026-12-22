# TaxRoute — tax service tiering proof of concept

An independent interactive concept for routing US tax preparation clients into three service tiers. It demonstrates a commercial idea: reserve specialist capacity for cases that need it, and test lower-cost assisted preparation for routine cases under human oversight.

## Try it

Open the hosted demo (if GitHub Pages has been enabled), or clone this repository and run:

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000 in a browser. No installation, API key, database, or build step is required. Node.js is only needed to run the routing unit tests:

```sh
node --test engine.test.mjs
```

## What works

- Three fictional scenarios: routine domestic employee, overseas employee, and complex business owner.
- Live intake questions with explainable deterministic routing and a conservative fallback for missing or invalid details.
- Illustrative starting fees: $199 assisted automation with light human review, $499 CPA assessment, $1,500+ specialist assessment.
- Fictional draft assessment preview: a sample withheld amount minus a clearly labelled, precomputed fictional liability. Editing any input suppresses the mock tax result.
- Simulated reviewer handoff with a case status; changing answers resets the handoff.
- Adjustable volume and tier mix model showing gross revenue, review hours, and average fee. Model assumes 20/90/240 review minutes per case, not actual operational data.

## Architecture

| File | Responsibility |
|---|---|
| index.html | Accessible intake and dashboard markup |
| styles.css | Responsive presentation |
| app.mjs | Client-side UI state, fictional case summaries and model |
| engine.mjs | Pure routing rules and fictional scenarios |
| engine.test.mjs | Automated tests for precedence, missing inputs and mock balance |

The app runs in the browser, makes no network requests, and does not persist or transmit entered information. There is no actual authentication or backend. Use fictional data only.

## What this is NOT

This is not tax advice, a real automatic assessment, a determination of eligibility, IRS integration, a tax calculator, document OCR, a CPA service, or an e-filing system. The routing flags and prices are illustrative operational assumptions, not tax law or an existing company's service/pricing policy. A real product requires qualified tax professionals to validate scope, tax engine, routing rules, security, privacy, identity, consent, federal/state reporting, and filing workflows before launch. A human must approve every path in this concept.

## Suggested next step

Test with anonymized historical cases and review time data under internal approval. Compare actual case complexity and specialist escalation rates with the proposed routing. Only after validating the routing and unit economics should a team consider compliant document extraction, validated tax calculations and a production review workflow.
