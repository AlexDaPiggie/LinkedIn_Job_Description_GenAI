# LinkedInGenAI

Turn a short role brief into a LinkedIn-ready job description you can refine, check, and export to Word.

[Live site](https://www.linkedingenai.com) | [Architecture](docs/ARCHITECTURE.md) | [Model benchmark](docs/EVALS.md)

<!-- Add the updated demo GIF here: landing page, role brief, generated draft, wording check. -->

## Authors

| **Phong Nguyen** | **Huy Phan** |
| :--- | :--- |
| **Backend & AI Engineering** | **Web Developing & Database** |
| Built the backend, database, and AI features. Ran tests and evaluations on various AI models. Used coding agents for refining UI/UX and generating visualizing videos. | Built the original database and designed the frontend UI/UX, from page layouts to user flows. Reviewed editing and integrated the FastAPI backend to the web. |
| Backend, APIs, Database, Model testing | Interface, User experience, Database design |
| [Github](https://github.com/AlexDaPiggie)<br>[LinkedIn](https://www.linkedin.com/in/hoai-phong-nguyen-9367a4384/)<br>[Portfolio](https://phongnguyen.vercel.app) | [Github](https://github.com/hertzy-da-poet)<br>[Portfolio Website](https://hertzy-da-poet.github.io/Hugo-Portfolio/) |

## How a draft is generated

```mermaid
flowchart TD
    Brief["Browser: role brief"] --> API["FastAPI: check request and build prompt"]
    API --> Model["OpenRouter: primary model, ordered fallbacks on failure"]
    Model --> Schema["Pydantic: parse and validate the JSON draft"]
    Schema -->|Malformed or truncated JSON| Retry["Retry generation once"]
    Retry --> RetrySchema["Validate retry response"]
    RetrySchema -->|Valid draft| Render
    RetrySchema -->|Invalid response| Error["Return an error"]
    Schema -->|Valid draft| Render["Render Markdown and insert the user-entered pay range"]
    Render --> Check["Run rule-based wording and quality checks"]
    Check --> Result["Return the draft and quality report"]
```

- **Structured drafts.** The schema gives the app predictable fields for editing and rendering. Pay is filled by code from the user's brief, removing one place where the model could invent a value.
- **Rule-based wording checks.** The checker flags gender-coded and age-coded wording, missing pay, and readability issues. The same input gives the same report without another model call. [Quality checker](src/quality/README.md)
- **Paid refinement.** Postgres spends one credit per request using a unique key, so a retry can't charge twice. If generation fails before any text is sent, the credit is refunded. Stripe grants credits once per Checkout session. [Request lifecycle and code map](docs/ARCHITECTURE.md) | [Ledger SQL](docs/migrations/001_credit_ledger.sql)

## How we chose the model

We built a harness to compare **18 models** on the production generate and refine prompts. Four synthetic job briefs covered sparse inputs, full inputs, and an edge case. Three runs per scenario yielded **421 recorded calls**. We disabled fallbacks so each result could be attributed to the model under test.

The harness measured latency and token cost, checked schema validity and required content in code, and used a separate model to score qualities such as specificity and faithfulness.

We chose **Gemini 2.5 Flash-Lite**. It completed all 24 calls, had the fastest median latency (**2.0 s**), and included every core section in **19 of 24** outputs. Some slower models scored higher with the judge. For an interactive editor, we prioritized speed and reliable completion. [Method, charts, and limitations](docs/EVALS.md) | [Harness](src/evaluation/) | [Full results](eval_results/summary.md)

## Other tools

| Approach | Tools |
|---|---|
| AI generation | LinkedIn post writer, interview kit, headline and About writer |
| Rule-based checks | Pay transparency checker, resume-to-job matching |
| Browser-only | Resume builder with local saving and PDF and Word export |

[Browse the tools](https://www.linkedingenai.com/tools/) | [Templates](https://www.linkedingenai.com/templates/) | [Implementation map](docs/ARCHITECTURE.md#code-map)

## Run locally

Requires Python 3.11+. Copy `.env.example` to `.env` and set `OPENROUTER_API_KEY` to try generation.

```bash
pip install -r requirements.txt
uvicorn src.api.main:app --reload
```

Open <http://localhost:8000>. See the [deployment guide](docs/DEPLOYMENT.md) for Supabase setup, the SQL migration, and Stripe keys.

Run offline tests with `python -m pytest` and `node --test tests/js/*.test.js`. [Security and test coverage](docs/SECURITY.md) | [Design decisions](docs/decisions/README.md) | [Apache 2.0 license](LICENSE)
