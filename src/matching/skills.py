"""Skill vocabulary and detection.

Each skill has one display name and the spellings that count as it. A plain
list is used on purpose: results are instant, repeatable and explainable.
"""

import re

# category -> "Name|alias|alias". Aliases are matched case-insensitively.
# A name starting with "~" is a label only and is not matched by itself,
# because the plain word is also ordinary English.
_VOCABULARY: dict[str, tuple[str, ...]] = {
    "Languages": (
        "Python", "Java", "JavaScript", "TypeScript", "C++", "C#", "~Go|golang", "~R",
        "~Rust", "~Swift", "Kotlin", "PHP", "Ruby", "Scala", "SQL", "HTML|html5", "CSS|css3",
        "Bash|shell scripting", "MATLAB",
    ),
    "Frameworks": (
        "~React|react.js|reactjs", "Angular", "Vue|vue.js|vuejs", "Next.js|nextjs",
        "Node.js|nodejs", "Express.js|expressjs", "Django", "Flask", "FastAPI",
        "Spring Boot", ".NET|asp.net|dotnet", "Ruby on Rails|rails", "React Native", "Flutter",
        "Tailwind CSS|tailwind",
    ),
    "Data and AI": (
        "Machine Learning", "Deep Learning", "NLP|natural language processing",
        "Computer Vision", "LLMs|llm|large language models|generative ai",
        "PyTorch", "TensorFlow", "scikit-learn|sklearn", "Pandas", "NumPy", "~Spark|apache spark|pyspark",
        "Airflow", "dbt", "Kafka", "Snowflake", "BigQuery", "Databricks",
        "Tableau", "Power BI|powerbi", "Looker", "Statistics|statistical analysis",
        "A/B Testing|a/b tests|ab testing", "Data Analysis|data analytics",
        "Data Visualization|data visualisation", "ETL|elt pipelines",
    ),
    "Cloud and DevOps": (
        "AWS|amazon web services", "Azure", "Google Cloud|gcp", "Docker", "Kubernetes|k8s",
        "Terraform", "Ansible", "Jenkins", "GitHub Actions", "CI/CD|continuous integration|continuous delivery",
        "Linux", "Git", "Prometheus", "Grafana", "Serverless", "Microservices|microservice",
    ),
    "Databases and APIs": (
        "PostgreSQL|postgres", "MySQL", "MongoDB|mongo", "Redis", "Elasticsearch",
        "DynamoDB", "Oracle", "REST APIs|rest api|restful", "GraphQL", "gRPC",
    ),
    "Quality and security": (
        "Unit Testing|unit tests", "Test Automation|automated testing", "Selenium",
        "Playwright", "Cypress", "Cybersecurity|information security", "OAuth",
    ),
    "Product and delivery": (
        "Agile", "Scrum", "Kanban", "Jira", "Confluence", "Product Management",
        "Project Management", "Program Management", "Roadmapping|product roadmap|roadmaps",
        "User Research", "Stakeholder Management", "OKRs|okr",
    ),
    "Design": (
        "Figma", "Sketch App", "Adobe XD", "Photoshop", "Illustrator", "InDesign",
        "UX Design|user experience design", "UI Design|user interface design",
        "Prototyping|prototypes", "Wireframing|wireframes", "Design Systems|design system",
        "Accessibility|wcag",
    ),
    "Marketing and sales": (
        "SEO|search engine optimization", "SEM|search engine marketing", "Google Analytics|ga4",
        "Google Ads|adwords", "Content Marketing", "Email Marketing", "Social Media Marketing",
        "Copywriting", "HubSpot", "Salesforce", "CRM", "Lead Generation", "Cold Calling",
        "Account Management", "B2B Sales", "Negotiation", "Market Research",
        "Go-to-market|go to market|gtm strategy", "Customer Success",
    ),
    "Finance, HR and operations": (
        "~Excel|microsoft excel|ms excel", "Financial Modeling|financial modelling", "Accounting",
        "Budgeting", "Forecasting", "GAAP", "IFRS", "SAP", "QuickBooks", "Payroll",
        "Recruiting|recruitment|talent acquisition", "Onboarding", "Supply Chain",
        "Procurement", "Inventory Management", "Six Sigma", "Customer Service",
    ),
    "Ways of working": (
        "Communication", "Leadership", "Mentoring|mentorship", "Problem Solving|problem-solving",
        "Collaboration|cross-functional", "Time Management", "Public Speaking",
    ),
}

# Case-sensitive patterns for names that are also ordinary words or letters.
_STRICT_PATTERNS: dict[str, str] = {
    # "Go" and "R" count only when written like an item in a list.
    "Go": r"(?:(?<=, )|(?<=,))Go(?![\w&'-])(?!\s+[a-z])|(?<![\w-])Go(?=\s*[,/)])",
    "R": r"(?:(?<=, )|(?<=,))R(?![\w&'-])(?!\s+[a-z])|(?<![\w&-])R(?=\s*[,/)])",
    "Rust": r"(?<!\w)Rust(?!\w)",
    "Swift": r"(?<!\w)Swift(?!\w)",
    "React": r"(?<!\w)React(?!\w)(?!\s+to\b)",
    "Spark": r"(?<!\w)Spark(?!\w)",
    "Excel": r"(?<!\w)Excel(?!\w)(?!\s+(?:at|in)\b)",
}


def _alias_regex(aliases: list[str]) -> str:
    """Builds a pattern that matches any alias as a whole token."""
    escaped = "|".join(re.escape(alias) for alias in sorted(aliases, key=len, reverse=True))
    return rf"(?<![\w+#.])(?:{escaped})(?![\w+#])"


def _compile() -> tuple[dict[str, list[re.Pattern]], dict[str, str], set[str]]:
    patterns: dict[str, list[re.Pattern]] = {}
    categories: dict[str, str] = {}
    words: set[str] = set()
    for category, entries in _VOCABULARY.items():
        for entry in entries:
            raw_name, *aliases = entry.split("|")
            name = raw_name.lstrip("~")
            if not raw_name.startswith("~"):
                aliases.append(name.lower())
            compiled = []
            if aliases:
                compiled.append(re.compile(_alias_regex(aliases), re.IGNORECASE))
            if name in _STRICT_PATTERNS:
                compiled.append(re.compile(_STRICT_PATTERNS[name]))
            patterns[name] = compiled
            categories[name] = category
            for spelling in [name, *aliases]:
                words.update(re.findall(r"[a-z]+", spelling.lower()))
    return patterns, categories, words


_PATTERNS, CATEGORIES, SKILL_WORDS = _compile()


def find_skills(text: str) -> set[str]:
    """Returns the display names of every known skill mentioned in the text."""
    return {
        name
        for name, patterns in _PATTERNS.items()
        if any(pattern.search(text) for pattern in patterns)
    }
