import portfolioData from "@/data/portfolio.json";
import Link from "next/link";
import { BrandLogo } from "@/components/brand";
import { TrackedContactLink } from "@/components/tracked-link";
import { OperationsWorkflow, OperationsToolCloud } from "@/components/operations-visuals";

const services = [
  ["01", "Operations management", "Process improvement, SOPs, workflow design and operational routines."],
  ["02", "Project management", "Planning, coordination, delivery tracking and stakeholder communication."],
  ["03", "HR operations", "Employee administration, onboarding and practical people operations."],
  ["04", "Business systems", "Digital tools, automation and reliable business workflows."],
  ["05", "Email setup", "Professional business email, domain connection and mailbox configuration."],
  ["06", "Website setup", "Business website setup, domain connection, hosting and launch support."]
];

const projects = portfolioData.projects;
const websites = portfolioData.websites;
const training = portfolioData.training;
type WorkItem = { id: string; name: string; type: string; description: string; url?: string; status?: string };
const workItems = portfolioData.workItems as WorkItem[];

export default function Home() {
  return <main>
    <div className="announcement"><span>Operations · Projects · Business systems</span><a href="#contact">Available for selected engagements ↗</a></div>
    <header className="site-header">
      <div className="container header-inner">
        <Link href="#home" aria-label="Shedrack Ebete home"><BrandLogo /></Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          <a href="#about">About</a><a href="#expertise">Services</a><a href="#consultations">Consultations</a><a href="#projects">Selected work</a>
          <Link href="/it-projects">IT projects</Link><a href="#training">Training</a>
        </nav>
        <a href="#contact" className="button-primary header-cta">Let’s talk <span>↗</span></a>
        <details className="mobile-menu"><summary aria-label="Open navigation">Menu</summary><div className="mobile-menu-panel"><a href="#about">About</a><a href="#expertise">Services</a><a href="#consultations">Consultations</a><a href="#projects">Selected work</a><Link href="/it-projects">IT projects</Link><a href="#training">Training</a><a href="#contact">Contact</a></div></details>
      </div>
    </header>

    <section id="home" className="hero">
      {portfolioData.profileImage && <img className="hero-photo" src={portfolioData.profileImage} alt="Shedrack Ebete" />}
      <div className="hero-shade" />
      <div className="hero-copy">
        <p className="hero-kicker">Operations · Projects · People · Systems</p>
        <h1>I turn business complexity into <em>organised execution.</em></h1>
        <p className="hero-intro">I help organisations bring clarity to their operations, coordinate meaningful work and build systems that make good execution repeatable.</p>
        <div className="hero-actions"><a className="button-primary" href="#projects">Explore selected work <span>↗</span></a><a className="button-light" href="#contact">Start a conversation</a></div>
      </div>
      <div className="floating-note note-left"><span className="note-label">My focus</span><strong>People. Process. Progress.</strong><span>Practical systems for better work.</span></div>
      <div className="floating-note note-right"><span className="note-label">How I work</span><strong>Make the work clear.</strong><span>Clarify ownership. Improve delivery.</span></div>
      <div className="hero-index">LAGOS, NIGERIA <span>·</span> WORKING EVERYWHERE</div>
    </section>

    <section className="trust-strip"><div className="container trust-inner"><span className="eyebrow">Across disciplines</span><div className="trust-words"><span>Operations</span><span>Project delivery</span><span>Business systems</span><span>Digital products</span><span>Training</span></div></div></section>

    <section id="about" className="section container about-section">
      <div className="section-aside"><p className="eyebrow">01 / About</p><span className="aside-caption">A practical approach to better work</span></div>
      <div className="section-main"><h2 className="display-heading">I work where people, processes and technology meet.</h2>
        <div className="about-columns"><p>My work centres on making business operations easier to understand, manage and improve. I break complex priorities into clear processes, practical plans and accountable actions.</p><p>Alongside operations and project work, I contribute to digital product development and help businesses establish professional email and website foundations.</p></div>
      </div>
    </section>

    <section id="expertise" className="section services-section"><div className="container">
      <div className="section-heading-row"><div><p className="eyebrow">02 / Services</p><h2 className="section-heading">Where I can contribute.</h2></div><p className="section-deck">Practical support for organisations that need better structure, reliable delivery and useful digital foundations.</p></div>
      <div className="service-grid">{services.map(([number, title, description]) => <article className="service-item" key={number}><span className="service-number">{number}</span><div><h3>{title}</h3><p>{description}</p></div><span className="service-arrow">↗</span></article>)}</div>
    </div></section>

    <section id="consultations" className="section consultations-section"><div className="container">
      <div className="section-heading-row"><div><p className="eyebrow">03 / Consultation</p><h2 className="section-heading">Clarity for the work ahead.</h2></div><p className="section-deck">Practical, focused guidance for businesses and teams. Bring a challenge, an idea or a system that needs to work better.</p></div>
      <div className="consultation-intro"><p>Consultation is available across all the services listed here. We can work through a specific challenge, review your current setup, or define a practical implementation plan based on your organisation’s needs.</p><TrackedContactLink className="button-primary" href="mailto:hire@shedrackebete.online?subject=Consultation%20enquiry" contactMethod="consultation_email" location="consultations">Discuss a consultation ↗</TrackedContactLink></div>
      <div className="consultation-grid">
        <article><span>01</span><div><h3>Operations & process improvement</h3><p>Workflow reviews, SOP development, role clarity, accountability structures and operational routines.</p></div></article>
        <article><span>02</span><div><h3>Project & delivery management</h3><p>Project planning, coordination, delivery tracking, stakeholder alignment and execution support.</p></div></article>
        <article><span>03</span><div><h3>HR & people operations</h3><p>Employee administration, onboarding, team processes, performance routines and people operations support.</p></div></article>
        <article><span>04</span><div><h3>Business systems & automation</h3><p>Business workflow design, tool selection, process automation and practical systems implementation.</p></div></article>
        <article><span>05</span><div><h3>Digital platforms & business technology</h3><p>Advisory on websites, CRM and ERP platforms, digital product requirements and implementation planning.</p></div></article>
        <article><span>06</span><div><h3>Business setup & digital foundations</h3><p>Professional email, website setup, domain connection, hosting and essential digital infrastructure.</p></div></article>
      </div>
      <p className="consultation-note">Engagements can be scoped as a focused advisory session or broader project support. Scope, deliverables and fees are agreed before work begins.</p>
    </div></section>

    <section id="projects" className="section projects-section"><div className="container">
      <div className="section-heading-row"><div><p className="eyebrow">03 / Selected work</p><h2 className="section-heading">Work with a purpose.</h2></div><p className="section-deck">A selection of business and product initiatives across operations, technology and service delivery.</p></div>
      <div className="project-grid">{projects.map((project, index) => <article className="editorial-project" key={project.id}>
        <Link href={`/projects/${project.id}`} className={`project-visual visual-${index % 3}`} aria-label={`Read ${project.name} case study`}>
          {project.image ? <img src={project.image} alt={`${project.name} project preview`} /> : <div className="visual-type"><span>0{index + 1}</span><strong>{project.name}</strong><small>{project.type}</small></div>}
          <span className="visual-open">↗</span>
        </Link>
        <div className="project-meta"><span>{project.type}</span><span>{project.status}</span></div>
        <h3><Link href={`/projects/${project.id}`}>{project.name}</Link></h3>
        <p>{project.description}</p>
        <div className="project-links"><Link href={`/projects/${project.id}`}>Read the case study ↗</Link>{project.url && <a href={project.url} target="_blank" rel="noreferrer">Visit project ↗</a>}</div>
      </article>)}</div>
      {workItems.length > 0 && <div className="other-work"><p className="eyebrow">More work</p>{workItems.map(item => <article key={item.id}><div><h3>{item.name}</h3><p>{item.description}</p></div><span>{item.status || item.type}</span>{item.url && <a href={item.url} target="_blank" rel="noreferrer">View ↗</a>}</article>)}</div>}
      <div className="it-callout"><div><p className="eyebrow">Technology portfolio</p><h3>See the systems behind the work.</h3><p>Explore selected software products, business platforms and technology initiatives.</p></div><a href="https://portfolio.shedrackebete.online" className="button-outline" target="_blank" rel="noreferrer">Explore IT projects ↗</a></div>
    </div></section>

    <section id="websites" className="section container websites-section"><div className="section-heading-row"><div><p className="eyebrow">04 / Digital presence</p><h2 className="section-heading">Websites & platforms.</h2></div><p className="section-deck">Selected digital platforms and business websites, including their purpose and current stage.</p></div>
      <div className="website-list">{websites.map(site => <article key={site.id}><div><span className="eyebrow">{site.organisation}</span><h3>{site.name}</h3></div><p>{site.scope}</p><span className="website-status">{site.status}</span><a href={site.url} target="_blank" rel="noreferrer">Visit website ↗</a></article>)}</div>
    </section>

    <section id="tools" className="section tools-section">
      <div className="container">
        <div className="section-heading-row">
          <div><p className="eyebrow">05 / Tools & platforms</p><h2 className="section-heading">The tools behind the work.</h2></div>
          <p className="section-deck">A practical toolkit for organising work, managing projects and building better business systems.</p>
        </div>
        <OperationsToolCloud />
      </div>
    </section>

    <section id="training" className="section training-section"><div className="container training-layout"><div><p className="eyebrow">05 / Training & facilitation</p><h2 className="section-heading">Helping people work with greater impact.</h2><p className="section-deck">I translate workplace expectations into practical behaviours, clearer execution and stronger ownership.</p></div><div className="training-list">{training.map(item => <article key={item.id}><div><span>{item.detail}</span><h3>{item.organisation}</h3></div><p>{item.title}</p></article>)}</div></div></section>

    <section id="approach" className="feature-band"><div className="feature-art"><OperationsWorkflow /></div><div className="feature-copy"><p className="eyebrow">06 / My approach</p><h2>Start with the problem. Build a better way to work.</h2><p>I understand the work, map the process, clarify ownership and organise delivery. Then I help make the system easier to follow, measure and improve.</p><a href="#contact" className="feature-link">Let’s discuss your next project ↗</a></div></section>

    <section className="atmosphere-band"><div className="container atmosphere-inner"><div><p className="eyebrow">Good work is built deliberately.</p><h2>Better systems make room for better work.</h2></div><a className="button-primary" href="#contact">Work with me ↗</a></div></section>

    <footer id="contact" className="site-footer"><div className="container"><p className="eyebrow">07 / Contact</p><div className="footer-main"><div><h2>Let’s make work work better.</h2><p>Open to operations and project roles, consulting engagements, training and business setup projects.</p></div><div className="footer-actions"><TrackedContactLink className="button-light" href="mailto:hire@shedrackebete.online" contactMethod="email" location="footer">Send an email ↗</TrackedContactLink><TrackedContactLink href="https://wa.me/2349028085720" target="_blank" rel="noreferrer" contactMethod="whatsapp" location="footer">Call on WhatsApp ↗</TrackedContactLink><TrackedContactLink href="tel:+2349028085720" contactMethod="phone" location="footer">Call +234 902 808 5720 ↗</TrackedContactLink><TrackedContactLink href="https://www.linkedin.com/in/shedrackebete01/" target="_blank" rel="noreferrer" contactMethod="linkedin" location="footer">LinkedIn ↗</TrackedContactLink><TrackedContactLink href="https://github.com/sheddzy" target="_blank" rel="noreferrer" contactMethod="github" location="footer">GitHub ↗</TrackedContactLink></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Shedrack Ebete</span><span>Operations · Projects · Business systems</span><Link href="/admin">Portfolio admin</Link></div></div></footer>
  </main>;
}
