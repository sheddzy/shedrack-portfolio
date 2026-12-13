"use client";

const workflow = [
  { number: "01", title: "Understand", detail: "The work & challenge", icon: "⌕" },
  { number: "02", title: "Map", detail: "People & process", icon: "⌘" },
  { number: "03", title: "Organise", detail: "Ownership & delivery", icon: "▤" },
  { number: "04", title: "Improve", detail: "Measure & refine", icon: "↗" },
];

const tools = [
  { name: "Microsoft Excel", slug: "microsoftexcel", color: "217346" },
  { name: "Google Sheets", slug: "googlesheets", color: "34A853" },
  { name: "Notion", slug: "notion", color: "000000" },
  { name: "ClickUp", slug: "clickup", color: "7B68EE" },
  { name: "Trello", slug: "trello", color: "0052CC" },
  { name: "Jira", slug: "jira", color: "0052CC" },
  { name: "Asana", slug: "asana", color: "F06A6A" },
  { name: "Make", slug: "make", color: "6D00CC" },
  { name: "Canva", slug: "canva", color: "00C4CC" },
  { name: "Figma", slug: "figma", color: "F24E1E" },
  { name: "GitHub", slug: "github", color: "181717" },
];

export function OperationsWorkflow() {
  return (
    <div className="ops-workflow" aria-label="My approach: understand, map, organise and improve">
      <div className="ops-flow-track" aria-hidden="true"><span /></div>
      <div className="ops-flow-grid">
        {workflow.map((step, index) => (
          <article className={`ops-flow-step ${index === 0 ? "ops-flow-start" : ""}`} key={step.number}>
            <div className="ops-flow-node">
              <span className="ops-flow-icon">{step.icon}</span>
              <span className="ops-flow-number">{step.number}</span>
            </div>
            <h3>{step.title}</h3>
            <p>{step.detail}</p>
          </article>
        ))}
      </div>
      <div className="ops-flow-result"><span className="ops-result-dot" />BETTER DAY-TO-DAY EXECUTION</div>
    </div>
  );
}

export function OperationsToolCloud() {
  return (
    <div className="ops-tool-cloud" aria-label="Tools and platforms">
      {tools.map((tool, index) => (
        <a
          className="ops-tool-card"
          href={`https://www.google.com/search?q=${encodeURIComponent(tool.name + " official website")}`}
          target="_blank"
          rel="noreferrer"
          key={tool.slug}
          style={{ ["--tool-delay" as string]: `${index * 0.12}s` }}
          aria-label={tool.name}
          title={tool.name}
        >
          <span className="ops-tool-logo">
            <img src={`https://cdn.simpleicons.org/${tool.slug}/${tool.color}`} alt="" loading="lazy" />
          </span>
          <span className="ops-tool-name">{tool.name}</span>
        </a>
      ))}
    </div>
  );
}
