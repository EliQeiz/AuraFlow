import { useState } from "react";
import { ArrowUpRight, Bookmark, Search, X } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { SEOHead } from "../components/shared/SEOHead";
import {
  DesignCard,
  MotionToggle,
  StudioLayout,
} from "../components/motion/StudioShared";
import { useSavedDesigns } from "../components/motion/useMotionPreferences";
import {
  designCategories,
  motionDesigns,
  searchDesigns,
} from "../data/motionDesigns";

export default function MotionLibrary() {
  const [params, setParams] = useSearchParams();
  const categoryParam = params.get("category") || "All designs";
  const category = designCategories.some((item) => item === categoryParam)
    ? categoryParam
    : "All designs";
  const query = params.get("q") || "";
  const savedOnly = params.get("saved") === "true";
  const { saved, toggle } = useSavedDesigns();
  const [motion, setMotion] = useState(true);
  const filterKey = params.toString();
  const [pageSize, setPageSize] = useState({ filterKey, limit: 12 });
  const limit = pageSize.filterKey === filterKey ? pageSize.limit : 12;
  const entries = searchDesigns(query, category, savedOnly, saved);
  function update(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setPageSize({ filterKey: next.toString(), limit: 12 });
    setParams(next, { replace: true, preventScrollReset: true });
  }
  return (
    <StudioLayout>
      <main id="studio-main" className="af-library">
        <SEOHead
          title="Explore motion website designs"
          description="Preview original restaurant, fashion and hotel websites. Save your favourites and find a direction for your own business."
          path="/showcase"
        />
        <header className="af-library-heading">
          <div>
            <p className="af-eyebrow">The AuraFlow design collection</p>
            <h1>
              Find your
              <br />
              kind of different<span>.</span>
            </h1>
          </div>
          <div>
            <p>
              A collection of websites with personality.
              <br />
              Open them. Explore them. Imagine yours.
            </p>
            <span className="af-live-count">
              <i />
              {motionDesigns.length} interactive designs. More worlds to come.
            </span>
          </div>
        </header>
        <div className="af-library-tools">
          <label className="af-search">
            <Search size={19} />
            <input
              type="search"
              aria-label="Search designs"
              placeholder="Search by business, style or idea…"
              value={query}
              onChange={(event) => update("q", event.target.value)}
              maxLength={100}
            />
            {query && (
              <button aria-label="Clear search" onClick={() => update("q", "")}>
                <X size={17} />
              </button>
            )}
          </label>
          <button
            className={`af-saved-filter ${savedOnly ? "is-active" : ""}`}
            aria-pressed={savedOnly}
            onClick={() => update("saved", savedOnly ? "" : "true")}
          >
            <Bookmark size={17} />
            Saved designs <span>{saved.length}</span>
          </button>
        </div>
        <div
          className="af-category-tabs"
          role="group"
          aria-label="Design industry"
        >
          {designCategories.map((item) => (
            <button
              key={item}
              aria-pressed={item === category}
              onClick={() =>
                update("category", item === "All designs" ? "" : item)
              }
            >
              {item}
              {item === "All designs" && <span>{motionDesigns.length}</span>}
            </button>
          ))}
        </div>
        <div className="af-results-line">
          <p role="status">
            {entries.length} {entries.length === 1 ? "design" : "designs"}
            {savedOnly ? " in your shortlist" : ""}
            {query ? ` matching “${query}”` : ""}
          </p>
          <MotionToggle
            enabled={motion}
            onToggle={() => setMotion((value) => !value)}
          />
        </div>
        {entries.length ? (
          <>
            <div className="af-design-grid">
              {entries.slice(0, limit).map((design) => (
                <DesignCard
                  key={design.slug}
                  design={design}
                  saved={saved.includes(design.slug)}
                  onSave={() => toggle(design.slug)}
                  motion={motion}
                />
              ))}
            </div>
            {entries.length > limit && (
              <button
                className="af-button af-load-more"
                onClick={() => setPageSize({ filterKey, limit: limit + 12 })}
              >
                Show more designs
              </button>
            )}
          </>
        ) : (
          <div className="af-empty">
            <Search size={32} />
            <h2>
              {savedOnly
                ? "Your shortlist starts here."
                : "Your next big idea could be here."}
            </h2>
            <p>
              {savedOnly
                ? "Save a design using its bookmark button, then find it here."
                : "No finished design matches this selection yet. Try another category, or tell us what you have in mind."}
            </p>
            <button
              className="af-button af-button-light"
              onClick={() => setParams({})}
            >
              Show all designs
            </button>
            <Link
              className="af-text-link"
              to={`/start-project?industry=${encodeURIComponent(category === "All designs" ? "" : category)}`}
            >
              Build something original <ArrowUpRight size={16} />
            </Link>
          </div>
        )}
        <div className="af-custom-banner">
          <div>
            <span>Your idea doesn’t fit a category?</span>
            <p>
              Jersey shops. Energy drinks. Football boots. Something we haven’t
              seen yet.
            </p>
          </div>
          <Link to="/start-project" className="af-button">
            Let’s build your world <ArrowUpRight size={18} />
          </Link>
        </div>
      </main>
    </StudioLayout>
  );
}
