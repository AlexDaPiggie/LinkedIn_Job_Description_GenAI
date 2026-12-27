# LinkedInGenAI - AI Job Description Generator for LinkedIn

LinkedInGenAI is an open-source AI job description generator for recruiters and hiring managers. Turn a short role brief or an existing job description into a LinkedIn-ready job posting. Generate a draft for free without an account, check it for biased wording, revise individual sections, and export it to Word.

[Generate a job description](https://www.linkedingenai.com/write/) · [Watch the demo](#demo) · [Run locally](#run-locally)

The site also offers job description templates, an interview question and scorecard generator, a pay transparency checker, a resume builder, a resume-to-job matcher, and LinkedIn profile and post writing tools.

The Python backend uses FastAPI and OpenRouter to stream LLM output, validates responses with Pydantic, and uses Supabase Postgres and Stripe for credit billing. The repository includes an LLM evaluation harness with results from 18 models.

[Architecture](docs/ARCHITECTURE.md) · [Model benchmark](docs/EVALS.md) · [Security](docs/SECURITY.md)

[![tests](https://github.com/AlexDaPiggie/LinkedIn_Job_Description_GenAI/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/AlexDaPiggie/LinkedIn_Job_Description_GenAI/actions/workflows/tests.yml) [![license](https://img.shields.io/badge/license-Apache%202.0-blue)](LICENSE)

| Models benchmarked | Benchmark calls | Median generation latency | Cost per 1,000 calls | Offline tests |
|:---:|:---:|:---:|:---:|:---:|
| **18** | **421** | **2.0 s** | **$0.31** | **375** |

## Contents

1. [Features](#features)
2. [System architecture](#system-architecture)
3. [Keeping the model honest](#keeping-the-model-honest)
4. [Evaluation and benchmarking](#evaluation-and-benchmarking)
5. [How the product grew](#how-the-product-grew)
6. [Billing and abuse protection](#billing-and-abuse-protection)
7. [Design decisions](#design-decisions)
8. [Tests](#tests) · [Run locally](#run-locally) · [Limitations](#limitations) · [Tech stack](#tech-stack)

## Demo

https://github.com/user-attachments/assets/68ea6270-7e2e-465b-b249-f10d1499a9c7

## Features

### Job description generator

| Feature | What it does | Cost |
|---|---|---|
| **Guided intake** | A fixed set of questions, plus tone, length, equal opportunity statement and an optional pay range | Free |
| **Upload and auto-fill** | Reads an old PDF, Word, text or Markdown file and maps it onto the questions | Free |
| **Streaming generation** | The draft streams in over server-sent events; no account needed | Free |
| **Quality check** | Rule-based score for biased or hype wording, missing pay range, bullet caps and reading level | Free |
| **"Verify" marks** | Flags requirements that cannot be traced back to anything you typed | Free |
| **Quick edits** | One click: shorter, more inclusive, simpler, more casual, more formal, fewer bullets, move to nice-to-have | Free |
| **Section rewrite** | Rewrites one section and leaves every other section untouched | Free |
| **Undo history** | Step back through earlier versions of the draft | Free |
| **Refine** | Describe a change in your own words and get a full new draft | 1 credit |
| **Export** | Copy, or download a Word file built in the browser | Free |

### Hiring and job-search tools

| Tool | What it does | AI? |
|---|---|---|
| [Interview kit](https://www.linkedingenai.com/interview-kit/) | Questions and a 1-4 scorecard from a job description, with what strong and weak answers sound like. Candidate names and notes stay in the browser | LLM |
| [LinkedIn post writer](https://www.linkedingenai.com/linkedin-post-writer/) | Drafts a post from notes; previews the feed cut-off and character count | LLM |
| [Headline and About writer](https://www.linkedingenai.com/headline-about-writer/) | Three headlines and an About section from a resume; emails and phone numbers are removed before the AI call | LLM |
| [Resume job match](https://www.linkedingenai.com/resume-job-match/) | Missing skills, experience gap and basic fixes. No account, nothing stored | Rules only |
| [Pay transparency checker](https://www.linkedingenai.com/pay-transparency-checker/) | Checks a job ad against salary range rules in US states, Canadian provinces and the EU. Not legal advice | Rules only |
| [Bias checker](https://www.linkedingenai.com/job-description-bias-checker/) | Highlights gender-coded and age-coded words as you type | Rules, in browser |
| [Resume builder](https://www.linkedingenai.com/resume-builder/) | Live preview, PDF and Word download. Saved only on your device | No |
| [Templates](https://www.linkedingenai.com/templates/) | Ready-to-edit job descriptions for common roles | No |

## System architecture

One container serves both the API and the static front end. Anything that can be computed with plain rules never touches a model.

```mermaid
%%{init: {'theme': 'neutral'}}%%
flowchart TB
    UI["<b>Browser</b><br/>vanilla JS, no build step<br/>drafts kept in localStorage"]
    UI -->|HTTPS via Cloudflare| GUARD

    subgraph api["FastAPI on Google Cloud Run"]
        GUARD["<b>security/</b><br/>Turnstile, rate limits, daily cap"]
        subgraph llmpath["LLM path"]
            direction TB
            PROMPT["<b>agent/prompts</b><br/>build grounded prompt"] --> LLM["<b>llm/client</b><br/>retries, fallbacks"]
            LLM --> PARSE["<b>agent/parser</b><br/>validate against schema"]
            PARSE --> RENDER["<b>rendering/</b><br/>Markdown, pay added by code"]
        end
        subgraph rules["No-LLM path"]
            direction TB
            LINT["<b>quality/</b><br/>linter, pay rules"]
            MATCH["<b>matching/</b><br/>resume vs job"]
        end
        LEDGER["<b>credits/</b><br/>ledger client"]
    end

    GUARD --> llmpath
    GUARD --> rules
    GUARD --> LEDGER
    llmpath <--> OR["<b>OpenRouter</b><br/>1 primary + 3 fallback models"]
    LEDGER <--> SB[("<b>Supabase</b><br/>Auth, Postgres")]
    ST["<b>Stripe</b>"] -->|signed webhook| LEDGER
```

<p align="center"><em><b>Figure 1.</b> System architecture. Module names match folders in <code>src/</code>. Drafts stream back to the browser as server-sent events.</em></p>

[![Animated tour: the system map draws itself](docs/images/explainer_how.gif)](https://www.linkedingenai.com/#how)

<p align="center"><em>The same system as a 3-minute animated tour on the <a href="https://www.linkedingenai.com/#how">How it works</a> page.</em></p>

## Keeping the model honest

An LLM writing a job ad will happily invent a benefit, a tool or a salary. No single trick stops that, so the app stacks several layers: constrain what goes in, validate what comes out, take risky fields away from the model, and show the user what is left to check.

```mermaid
%%{init: {'theme': 'neutral'}}%%
flowchart TB
    subgraph before["Before the model"]
        direction LR
        A["User answers<br/>and uploads"] --> B["<b>L1 Sanitize</b><br/>clean, cap, wrap as data"] --> C["<b>L2 Constrain</b><br/>no invented facts"]
    end
    D(("LLM"))
    subgraph after["After the model"]
        direction LR
        E["<b>L3 Validate</b><br/>JSON schema"] --> F["<b>L4 Override</b><br/>pay written by code"] --> G["<b>L5 Audit</b><br/>linter, verify marks"] --> H["Human<br/>review"]
    end
    before --> D --> after
    after -.->|invalid JSON: retry once| D
```

<p align="center"><em><b>Figure 2.</b> The grounding pipeline. Only one node is non-deterministic.</em></p>

| Layer | Mechanism | Failure it targets | Code |
|---|---|---|---|
| L1 Sanitize | User text sits inside delimiter tags and the model is told it is data, not instructions. Uploads are cleaned and cut to 12,000 characters | Prompt injection | [`agent/prompts.py`](src/agent/prompts.py) |
| L2 Constrain | "Do not invent salary, benefits, tools, company facts or requirements." Skipped questions must come back empty. Quick edits use fixed server-side instructions with no user text in them | Fabrication | [`agent/prompts.py`](src/agent/prompts.py) |
| L3 Validate | Output must parse into `JobDescriptionDraft`. Broken or cut-off JSON is retried once, then reported as an error | Malformed output | [`agent/parser.py`](src/agent/parser.py) |
| L4 Override | The pay range is formatted from the user's numbers and overwrites whatever the draft holds. The pay fields are left out of the prompt | Invented salary | [`rendering/pay.py`](src/rendering/pay.py) |
| L5 Audit | Requirements that share no words with the user's input are marked **verify** | Unsupported claims that slipped through | [`quality/linter.py`](src/quality/linter.py) |

L5 is a word-overlap heuristic, not a fact checker. It tells the user where to look; it does not prove the rest is correct.

### Draft lifecycle

The front end treats a draft as being in one of a few states, so a refine can never run against answers that have since changed.

```mermaid
%%{init: {'theme': 'neutral'}}%%
stateDiagram-v2
    direction LR
    [*] --> Empty
    Empty --> Generating: Generate
    Generating --> Ready: valid JSON
    Generating --> Retrying: invalid JSON
    Retrying --> Ready: valid JSON
    Retrying --> Empty: still invalid
    Ready --> Outdated: answer or setting changed
    Outdated --> Generating: Generate again
    Ready --> Refining: Refine (1 credit)
    Refining --> Ready: success
    Refining --> Ready: failure, credit refunded
```

<p align="center"><em><b>Figure 3.</b> Draft states. <code>Outdated</code> disables the Refine button until the draft is regenerated.</em></p>

## Evaluation and benchmarking

We picked the production model by measurement: 18 models, run on the real generate and refine prompts.

```mermaid
%%{init: {'theme': 'neutral'}}%%
flowchart LR
    S["4 job scenarios<br/>minimal, full, sparse, edge case"] --> R["Runner<br/>18 models x generate + refine x 3 runs<br/>fallbacks off"]
    R --> C["Code checks<br/>valid JSON, required terms,<br/>core sections, no invented pay"]
    R --> J["Judge LLM<br/>claude-haiku-4.5, temperature 0<br/>not a candidate"]
    R --> M["Measured<br/>latency, tokens,<br/>cost from dated price list"]
    C --> T["Raw rows<br/>CSV + JSON"]
    J --> T
    M --> T
    T --> P["Charts and tables<br/>generated by script"]
```

<p align="center"><em><b>Figure 4.</b> Benchmark harness. Every number below traces back to a row in <code>eval_results/</code>.</em></p>

Choices that keep the comparison fair:

- **Fallbacks off.** A failing model cannot borrow another model's answer.
- **Outside judge.** The judge's model family is not among the candidates, so nothing grades itself. The overall score is computed in code.
- **Failures stay visible.** An unreadable judge reply is stored as empty with its error, never as 0.
- **No guessed prices.** Cost uses a dated snapshot of list prices; unknown stays empty.

![Cost per call vs tokens used](docs/images/eval_cost_and_tokens.png)

![Latency vs judge score](docs/images/eval_latency_and_quality.png)

<p align="center"><em><b>Figure 5.</b> Cost against tokens (top) and latency against judge score (bottom), run of 2026-11-18.</em></p>

| Model | Role | Median / p90 latency | $ per 1k calls | Term checks | All core sections | Judge (1-5) |
|---|---|---|---|---|---|---|
| `google/gemini-2.5-flash-lite` | primary | **2.0 / 2.7 s** | 0.31 | 22/24 | **19/24** | 3.77 |
| `openai/gpt-4o-mini` | fallback 1 | 7.0 / 9.7 s | 0.40 | 20/24 | 16/24 | 3.75 |
| `mistralai/mistral-small-24b-instruct-2501` | fallback 2 | 9.5 / 17.9 s | **0.10** | 21/24 | 9/24 | 3.69 |
| `meta-llama/llama-3.1-70b-instruct` | fallback 3 | 4.8 / 9.2 s | 1.00 | 18/24 | 9/24 | 3.75 |
| `openai/gpt-4o` | - | 2.4 / 4.7 s | 5.79 | 22/24 | 6/24 | 3.88 |
| `nvidia/nemotron-3-super-120b-a12b` | - | 9.0 / 20.9 s | 1.04 | 22/24 | 7/24 | **4.40** |
| `google/gemini-2.5-pro` | - | 18.3 / 29.7 s | 25.10 | 18/24 | 7/24 | 4.34 |

**Why gemini-2.5-flash-lite.** It was the fastest model (median 2.0 s, p90 2.7 s), completed every call, and was the third cheapest of the models with no failed calls (llama-3.1-8b is cheaper still, but failed 4 of 23). Of the models under 5 s at the median, it filled every core section most often (19/24). The two best-judged models score about 0.6 higher but are 4-9x slower at the median, and gemini-2.5-pro costs about 80x more per call. For a tool people use interactively, we chose speed and reliability over that gap.

**What we learned**

- Section completeness separates models far more than judge scores do. Nine of the 18 land between 3.4 and 3.9, close to the noise level.
- Reasoning models cost more than their list price suggests: they use 4-10x more output tokens.
- No model invented a pay figure (405/405 successful calls), so that check now serves as a regression guard.

All 18 models, every metric and how to reproduce: [docs/EVALS.md](docs/EVALS.md) · [walkthrough video on the site](https://www.linkedingenai.com/#eval).

## How the product grew

Each new feature was built on parts that already existed, which is why a new tool is mostly a new page and one small module.

```mermaid
%%{init: {'theme': 'neutral'}}%%
flowchart LR
    CORE["<b>Core generator</b><br/>Jun-Jul 2026<br/>schema, prompts, eval"]
    ACC["<b>Accounts + SEO</b><br/>Sep 2026<br/>auth, templates"]
    TRUST["<b>Trust layer</b><br/>Nov 2026<br/>linter, pay field,<br/>verify marks, guards"]
    UP["<b>File upload parser</b>"]
    WRITERS["<b>AI writers</b><br/>Dec 2026<br/>interview kit, post writer,<br/>headline and About"]
    BIAS["<b>Bias checker</b><br/>Nov 2026"]
    PAY["<b>Pay transparency checker</b><br/>Dec 2026"]
    MATCH["<b>Resume job match</b><br/>Dec 2026"]

    CORE --> ACC --> TRUST
    CORE --> UP
    CORE -->|LLM client, JSON parsing| WRITERS
    TRUST -->|bot check, rate limits| WRITERS
    TRUST -->|word lists| BIAS
    TRUST -->|pay jurisdictions| PAY
    UP -->|text extraction| MATCH
```

<p align="center"><em><b>Figure 6.</b> Feature lineage. Arrow labels name the reused part.</em></p>

| New feature | Reused | Added |
|---|---|---|
| Bias checker | The linter's word lists | A browser-only page with live highlighting |
| Pay transparency checker | Jurisdiction rules behind the linter's pay finding | A parser that finds pay written in free text |
| Interview kit, post writer, headline writer | LLM client with fallbacks, JSON parsing, bot check and limits | One prompt, schema and page each. The model is fixed on the server so a caller cannot pick a costly one |
| Resume job match | The upload text extractor | A rules-only scorer: skills 70, experience 15, basics 10, keywords 5 |

## Billing and abuse protection

Generating is free. Typed refines cost one credit (20 free on signup, then $5 = 20, $10 = 40, $20 = 80).

```mermaid
%%{init: {'theme': 'neutral'}}%%
sequenceDiagram
    participant B as Browser
    participant A as FastAPI
    participant D as Postgres
    participant M as LLM
    participant S as Stripe

    Note over B,S: Buying credits
    B->>A: create checkout (pack id only)
    A->>S: session, price from server list
    S->>A: webhook, signed
    A->>A: verify signature on raw body
    A->>D: grant_credits(key = session id)
    A-->>S: 200, or 500 so Stripe retries

    Note over B,M: Spending a credit
    B->>A: POST /refine
    A->>D: spend_credits(key = request id)
    A->>M: current draft + change request
    alt success
        M-->>B: new draft, streamed
    else model fails or draft unreadable
        A->>D: refund_credits(same key)
    end
```

<p align="center"><em><b>Figure 7.</b> Credit lifecycle. Every balance change is one SQL function with a unique key, so retries never double charge or double credit.</em></p>

| Risk | Defence |
|---|---|
| Bots burning LLM spend | Cloudflare Turnstile, per-IP daily limit, global daily cap as a kill switch |
| Free-credit farming | One grant per normalized mailbox; disposable domains blocked |
| Forged or repeated payment events | Signature check; credits keyed on the Checkout session |
| Free refines by disconnecting | Once text has been sent, a dropped connection is not refunded |
| Caller choosing an expensive model | The server replaces any model named in a request |

Every risk and the test that covers it: [docs/SECURITY.md](docs/SECURITY.md).

## Design decisions

- **Credits only change inside Postgres**, through one function per operation with a unique key, so retries never charge twice. [0001](docs/decisions/0001-credit-ledger-in-postgres.md)
- **Stripe payments are credited per Checkout session**, and the event is recorded only after the credits land. [0002](docs/decisions/0002-stripe-webhook-idempotency.md)
- **One OpenRouter client with benchmarked fallbacks** instead of one client per provider. [0003](docs/decisions/0003-openrouter-with-fallbacks.md)
- **Free generate, paid refine**, with bot checks and a global cap on the free path. [0004](docs/decisions/0004-free-generate-paid-refine.md)
- **Rules, not a second LLM, for the quality check**: free, instant, repeatable. Gender-coded word lists follow Gaucher, Friesen and Kay (2011). [0005](docs/decisions/0005-rule-based-quality-check.md)
- **Benchmark with fallbacks off, real prices and an outside judge.** [0006](docs/decisions/0006-eval-harness-design.md)

## Tests

```bash
python -m pytest            # 283 offline tests
node --test tests/js/*.test.js         # 92 front-end tests
python -m pytest -m live    # paid: one real call per model through OpenRouter
```

Offline tests use fakes for the LLM, Supabase and Stripe. They cover billing and limits (credit spend, refunds, webhook signatures and duplicates, rate limits, Turnstile), the quality linter, prompts and parsing, and the benchmark metrics. CI runs them on every push.

## Run locally

Requires Python 3.11+.

```bash
git clone https://github.com/AlexDaPiggie/LinkedIn_Job_Description_GenAI.git
cd LinkedIn_Job_Description_GenAI
pip install -r requirements.txt
cp .env.example .env        # add at least OPENROUTER_API_KEY
uvicorn src.api.main:app --reload
```

Open http://localhost:8000. API docs are at http://localhost:8000/docs. Sign-in and payments also need the Supabase and Stripe keys and the SQL migration - see [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

The landing page is at `/`. The generator is at `/write/`; old role, sign-in and payment-return links forward there. How it works and model evaluation are sections on `/` (`/#how`, `/#eval`).

With the local server running, `python scripts/check_pages.py` checks every sitemap page at 375, 768 and 1280px. It reports console errors, overflow, small text and tap targets, contrast, and hidden sections under reduced motion. Screenshots and the JSON report go to `output/screens/`. Shared styles and navigation live in `front_end/site.css` and `site.js`; inner pages also use `pages.css`.

`python scripts/check_site_flows.py` checks checkout-return balance updates with local auth/payment fixtures, navigation across screen widths and with scripts off, skill search, chart text size and the resume toolbar. It creates no account or payment.

## Limitations

- Grounding reduces invented content but cannot rule it out. Read the draft before you post it.
- The benchmark uses 4 synthetic scenarios. It shows relative differences between models, not real-world quality.
- Latency was measured from one location over a few hours; OpenRouter may route a model to different hosts.
- The judge is another LLM, not validated against human ratings. It has known biases (for example toward longer answers), so word counts are reported next to its scores.
- Model prices change; costs use the OpenRouter list price on the date shown.
- Rate-limit counters live in memory and reset when the container restarts.
- The quality check is a screening aid for wording, not legal advice.

## Tech stack

| Layer | Tool | Why |
|---|---|---|
| API | FastAPI, Pydantic | Typed requests and schema-validated LLM output |
| LLM access | OpenRouter (OpenAI SDK) | One client, many models, easy fallbacks |
| Auth and data | Supabase (Postgres) | Email auth plus SQL functions for the credit ledger |
| Payments | Stripe Checkout and webhooks | Hosted checkout, no card data in the app |
| Bot check | Cloudflare Turnstile | Free, no puzzles for real users |
| Front end | Vanilla JS, HTML, CSS, docx.js | No build step; Word export in the browser |
| Hosting | Docker on Google Cloud Run, behind Cloudflare | Scales to zero, one container |

## Where to look

| Path | What lives there |
|---|---|
| `src/api/` | FastAPI app and routes |
| `src/agent/` | Generate, refine and edit logic; prompts; JSON parsing; the AI writers |
| `src/llm/` | OpenRouter client, retries, fallback chain |
| `src/quality/` | Rule-based linter ([its own README](src/quality/README.md)) |
| `src/matching/` | Rule-based resume vs job matcher |
| `src/credits/`, `docs/migrations/` | Credit packs, ledger client, SQL |
| `src/security/` | Rate limits, Turnstile, email checks |
| `src/evaluation/`, `scripts/` | Benchmark harness and chart rendering |
| `eval_results/` | Raw benchmark data, price snapshot, summary table |
| `front_end/` | Static site |
| `tests/` | Offline and live tests |

## Authors

| **Phong Nguyen (Alex)** | **Huy Phan (Hertzy)** |
|:---|:---|
| **AI Engineering & Database** | **Web Developing & Database** |
| Built FastAPI backend, AI-powered features, Supabase auth/DB, and evaluated AI models. Handled SEO (meta tags, structured data), Stripe API credit billing, and used coding agents for redesigning & refining web design. | Built responsive SPA frontend using HTML5, CSS3, and Vanilla JavaScript (ES6+), integrated client-side document export (docx.js), and designed the original database architecture and initial UI/UX layout. |
| GitHub: [@AlexDaPiggie](https://github.com/AlexDaPiggie)<br>LinkedIn: [Hoai Phong Nguyen](https://www.linkedin.com/in/hoai-phong-nguyen-9367a4384/)<br>Portfolio: [Phong Nguyen](https://phongnguyen.vercel.app/) | GitHub: [@hertzy-da-poet](https://github.com/hertzy-da-poet)<br>LinkedIn: [Huy Phan](https://www.linkedin.com/in/hertzy-da-poet)<br>Portfolio: [Huy Phan Portfolio](https://hertzy-da-poet.github.io/Hugo-Portfolio/) |

## License

[Apache License 2.0](LICENSE).
