import "./project-section.css";

export default function ArtemisSection() {
    return (
        <section className="project-section" id="artemis">

            <div className="project-container">

                <div className="project-kicker">ARTEMIS</div>

                <h2 className="project-title">Multi Agent Engineering Team</h2>

                <p className="project-text">
                    Artemis is a personal case study in AI engineering. You describe a change to a small Flask app in plain English; five agents design it, write it, test it and review it; and after you approve, a pull request is opened.
                </p>

                <a
                    className="project-link"
                    href="https://github.com/DPietrow/AIEngineeringTeam"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    github.com/DPietrow/AIEngineeringTeam
                </a>

                <div className="project-stack">
                    Python · Flask · Claude API · MCP · Docker sandbox · SQLite · React + TypeScript · Tailwind
                </div>

                <div className="project-grid">

                    <div className="project-card">
                        <h3>Capabilities</h3>
                        <ul>
                            <li>Multi-Agentic Workflows</li>
                            <li>Harness and Loop Engineering</li>
                            <li>LLMOps</li>
                            <li>MCP Server Implementation</li>
                        </ul>
                    </div>

                    <div className="project-card">
                        <h3>Focus</h3>
                        <p>
                            AI-driven development, harness engineering and LLMOps, and clear observability.
                        </p>
                    </div>

                </div>

            </div>

        </section>
    );
}