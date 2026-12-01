import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import { SEOHead } from "../components/shared/SEOHead";
import {
  ProjectCard,
  ProductLaunch,
} from "../components/portfolio/ProjectCard";
import { ShowcaseMedia } from "../components/portfolio/ShowcaseMedia";
import { PublicPageHero } from "../components/portfolio/PublicPageHero";
import { ScrollReveal } from "../components/portfolio/ScrollReveal";
import { ResearchResults } from "../components/research/ResearchResults";
import {
  industrialDesigns,
  portfolioProjects,
  websiteDesigns,
} from "../data/portfolio";
import { researchMethods, researchProjects } from "../data/research/projects";

const projectsForWork = [...researchProjects, ...portfolioProjects];

const aliases: Record<string, string> = {
  "cloud-erp": "crestview",
  "buildproof-ai": "buildproof",
};

export default function Labs() {
  const { slug } = useParams();
  const [params, setParams] = useSearchParams();
  if (slug && aliases[slug])
    return <Navigate to={`/work/${aliases[slug]}`} replace />;
  if (slug === "energymat-ml")
    return <Navigate to="/work?category=designs#industrial" replace />;
  if (slug === "fieldsync-mobile")
    return <Navigate to="/services#mobile" replace />;
  const project = projectsForWork.find((item) => item.slug === slug);
  const method = project && researchMethods[project.slug];
  if (slug && !project)
    return (
      <main className="pf-page pf-container pf-section">
        <h1>Project not found</h1>
        <Link className="pf-text-link" to="/work">
          Explore our work <ArrowRight size={17} />
        </Link>
      </main>
    );
  if (project)
    return (
      <main className="pf-page pf-project-page">
        <SEOHead
          title={`${project.title} | AuraFlow portfolio`}
          description={project.description}
          path={`/work/${project.slug}`}
          image={project.media[0]?.poster || project.media[0]?.src}
        />
        <PublicPageHero
          eyebrow={project.category}
          image={
            project.workspace
              ? project.media[0]?.src
              : project.key === "perovskite"
                ? "/media/portfolio/perovskite-ml.webp"
                : project.key === "crestview" || project.key === "buildproof"
                  ? "/media/portfolio/hero-operations-v2.webp"
                  : "/media/portfolio/hero-hospitality-v2.webp"
          }
          title={
            <>
              {project.title}
              {!project.workspace && (
                <>
                  . <em>Built around real use.</em>
                </>
              )}
            </>
          }
          summary={project.description}
          links={[
            { href: "#overview", label: "Overview" },
            ...(method ? [{ href: "#benchmark", label: "Benchmark" }] : []),
            { href: "#walkthrough", label: "Walkthrough" },
            { href: "#contributions", label: "Contributions" },
            { href: "#outcomes", label: "Outcomes" },
            ...(method ? [{ href: "#methodology", label: "Methodology" }] : []),
            { href: "#workflows", label: "Workflows" },
            { href: "#safeguards", label: "Safeguards" },
          ]}
        >
          <div className="pf-actions">
            <ProductLaunch project={project} />
            <Link className="pf-text-link" to="/work">
              <ArrowLeft size={17} /> All work
            </Link>
          </div>
        </PublicPageHero>
        <div className="pf-container pf-section" id="overview">
          <section className="pf-case-intro">
            <div>
              <p className="pf-kicker">The problem</p>
              <h2>{project.problem}</h2>
            </div>
            <div>
              <p className="pf-kicker">AuraFlow’s role</p>
              <p>{project.role}</p>
              <p className="pf-case-status">
                <strong>Current status</strong>
                {project.status}
              </p>
            </div>
          </section>
          {method && <ResearchResults slug={project.slug} />}
          <ScrollReveal className="pf-case-media">
            <div id="walkthrough">
              <ShowcaseMedia
                slides={project.media}
                label={project.title}
                priority
              />
            </div>
          </ScrollReveal>
          <section className="pf-evidence-grid">
            <article id="contributions">
              <p className="pf-kicker">Concrete contributions</p>
              <h2>What I built and shaped.</h2>
              <ul>
                {project.contributions.map((item) => (
                  <li key={item}>
                    <Check size={17} />
                    {item}
                  </li>
                ))}
              </ul>
            </article>
            <article id="outcomes">
              <p className="pf-kicker">Delivered outcomes</p>
              <h2>What exists as a result.</h2>
              <ul>
                {project.outcomes.map((item) => (
                  <li key={item}>
                    <Check size={17} />
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          </section>
          {method && (
            <section className="pf-case-method" id="methodology">
              <h2>Data and decision flow</h2>
              <ol>
                {method.pipeline.map((step, index) => (
                  <li key={step}>
                    {step}
                    {index < method.pipeline.length - 1 && (
                      <ArrowRight size={16} aria-hidden="true" />
                    )}
                  </li>
                ))}
              </ol>
              {method.protocol.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </section>
          )}
          <section className="pf-case-grid" id="workflows">
            <div>
              <p className="pf-kicker">Key workflows</p>
              <h2>What the experience is designed to support.</h2>
              <ul>
                {project.workflows.map((item) => (
                  <li key={item}>
                    <Check size={17} />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="pf-kicker">Implementation</p>
              <h3>Technology chosen for the product.</h3>
              <div className="pf-tech-list">
                {project.technologies.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
              <p>
                {project.note ||
                  "Open the public product to experience the current implementation in context."}
              </p>
            </div>
          </section>
          <section className="pf-case-safeguards" id="safeguards">
            <div>
              <p className="pf-kicker">Responsible delivery</p>
              <h2>Security, access and clarity are part of the product.</h2>
            </div>
            <ul>
              {project.safeguards.map((item) => (
                <li key={item}>
                  <Check size={17} />
                  {item}
                </li>
              ))}
            </ul>
          </section>
          <div className="pf-detail-contact">
            <div>
              <p className="pf-kicker">Your project</p>
              <h2>Something similar in mind?</h2>
            </div>
            <Link className="pf-button" to="/contact">
              Discuss your project <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </main>
    );

  const filter = ["software", "websites", "research", "designs"].includes(
    params.get("category") || "",
  )
    ? params.get("category")
    : "all";
  const projects = projectsForWork.filter((item) =>
    filter === "all"
      ? true
      : filter === "designs"
        ? false
        : item.group === (filter === "websites" ? "website" : filter),
  );
  return (
    <main className="pf-page">
      <SEOHead
        title="Our work | AuraFlow"
        description="Explore research workspaces, AuraFlow software recordings, restaurant websites and visual design studies."
        path="/work"
      />
      <PublicPageHero
        eyebrow="The AuraFlow portfolio"
        image="/media/portfolio/hero-operations-v2.webp"
        title={
          <>
            Proof in the details. <em>Work in context.</em>
          </>
        }
        summary="Open research workspaces, watch original product recordings and explore public websites and design studies."
        links={[
          { href: "#portfolio", label: "Projects" },
          { href: "#web-designs", label: "Website studies" },
          { href: "#industrial", label: "Industrial dashboards" },
        ]}
      />
      <div className="pf-container pf-section" id="portfolio">
        <div className="pf-work-filters" aria-label="Filter portfolio">
          {[
            ["all", "All work"],
            ["software", "Software"],
            ["websites", "Websites"],
            ["research", "Research & ML"],
            ["designs", "Design studies"],
          ].map(([value, title]) => (
            <button
              type="button"
              key={value}
              aria-pressed={filter === value}
              onClick={() =>
                setParams(value === "all" ? {} : { category: value })
              }
            >
              {title}
            </button>
          ))}
        </div>
        {projects.length > 0 && (
          <div className="pf-project-grid">
            {projects.map((item) => (
              <ProjectCard key={item.slug} project={item} />
            ))}
          </div>
        )}
        {(filter === "all" || filter === "designs") && (
          <div className="pf-design-galleries">
            <section id="web-designs">
              <div className="pf-section-heading">
                <div>
                  <p className="pf-kicker">Visual concepts / Website design</p>
                  <h2>Made for the setting.</h2>
                </div>
                <p>
                  Hospitality and pharmacy website studies. These are visual
                  design concepts, not live booking or pharmacy services.
                </p>
              </div>
              <ShowcaseMedia
                slides={websiteDesigns}
                label="Website designs"
                autoplay
              />
            </section>
            <section id="industrial">
              <div className="pf-section-heading">
                <div>
                  <p className="pf-kicker">
                    Visual concepts / Data & machine learning
                  </p>
                  <h2>Operations, in focus.</h2>
                </div>
                <p>
                  Mining, plant control and smelter dashboard concepts. The
                  figures shown are illustrative, not live industrial
                  measurements.
                </p>
              </div>
              <ShowcaseMedia
                slides={industrialDesigns}
                label="Industrial dashboards"
                autoplay
              />
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
