import { lazy, Suspense } from "react";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { SEOHead } from "../components/shared/SEOHead";
import { researchProjects } from "../data/research/projects";
import "../styles/research-workspace.css";

const FraudWorkspace = lazy(
  () => import("../components/research/FraudWorkspace"),
);
const EnergyWorkspace = lazy(
  () => import("../components/research/EnergyWorkspace"),
);
const EvidenceWorkspace = lazy(
  () => import("../components/research/EvidenceWorkspace"),
);

export default function ResearchWorkspace() {
  const { slug } = useParams();
  const project = researchProjects.find((item) => item.slug === slug);
  if (!project)
    return (
      <main className="pf-page pf-container pf-section">
        <h1>Workspace not found</h1>
        <Link to="/work?category=research">Browse research projects</Link>
      </main>
    );

  return (
    <main className="pf-page rw-page">
      <SEOHead
        title={project.title + " workspace | AuraFlow"}
        description={project.description}
        path={project.workspace}
      />
      <div className="rw-container">
        <nav className="rw-breadcrumb" aria-label="Workspace location">
          <Link to="/work?category=research">Research</Link>
          <ChevronRight size={14} aria-hidden="true" />
          <Link to={"/work/" + project.slug}>Case study</Link>
        </nav>
        <header className="rw-heading">
          <span className="rw-mode">Recorded exploration</span>
          <h1>{project.title}</h1>
          <p>{project.description}</p>
        </header>
        <Suspense fallback={<p role="status">Loading recorded workspace…</p>}>
          {slug === "mobile-money-fraud" && <FraudWorkspace />}
          {slug === "energy-demand" && <EnergyWorkspace />}
          {slug === "evidence-desk" && <EvidenceWorkspace />}
        </Suspense>
        <details className="rw-evidence">
          <summary>Release evidence and limitations</summary>
          <ul>
            {project.outcomes.map((outcome) => (
              <li key={outcome}>{outcome}</li>
            ))}
          </ul>
          <p>{project.note}</p>
        </details>
        <Link className="pf-text-link rw-back" to={"/work/" + project.slug}>
          <ArrowLeft size={16} aria-hidden="true" /> Read the case study
        </Link>
      </div>
    </main>
  );
}
