import "./project-section.css";

export default function ArgusSection() {
    return (
        <section className="project-section" id="argus">

            <div className="project-container">

                <div className="project-kicker">ARGUS</div>

                <h2 className="project-title">Always-On Investment Research Agent</h2>

                <p className="project-text">
                    Argus is an autonomous research agent that runs on a single Windows PC. Every trading
                    morning it reads market data, news, SEC filings and newsletters, checks a live portfolio
                    read-only, and posts a verified research report to Discord, then answers follow-up
                    questions in chat. It recommends; it never trades.
                </p>

                <a
                    className="project-link"
                    href="https://github.com/DPietrow/Always-On-Investment-Agent"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    github.com/DPietrow/Always-On-Investment-Agent
                </a>

                <div className="project-stack">
                    Python · PostgreSQL + pgvector · Claude API · Ollama · Discord · Windows Task Scheduler
                </div>

                <div className="project-grid">

                    <div className="project-card">
                        <h3>Capabilities</h3>
                        <ul>
                            <li>Point-in-time ingestion of prices, news, filings & newsletters</li>
                            <li>Hybrid semantic search with LLM re-ranking</li>
                            <li>Daily reports checked by code and a second-model reviewer</li>
                            <li>Read-only portfolio sync: the AI sees weights, never balances</li>
                            <li>Self-improving prompts behind replay tests and owner approval</li>
                        </ul>
                    </div>

                    <div className="project-card">
                        <h3>Focus</h3>
                        <p>
                            Autonomous agents with human oversight: evaluation, guardrails, and safe
                            self-improvement running unattended on a daily schedule.
                        </p>
                    </div>

                </div>

            </div>

        </section>
    );
}
