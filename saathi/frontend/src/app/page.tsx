"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

function IconLanguage() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="M8 12h8" />
      <path d="M12 8v8" />
      <path d="M3 8h2" />
      <path d="M19 8h2" />
    </svg>
  );
}

function IconAgent() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="18" cy="6" r="2.5" />
      <circle cx="18" cy="18" r="2.5" />
      <line x1="8.5" y1="11" x2="15.5" y2="7" />
      <line x1="8.5" y1="13" x2="15.5" y2="17" />
    </svg>
  );
}

function IconShield() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2l7 4v5c0 5-3.5 9.7-7 11-3.5-1.3-7-6-7-11V6l7-4z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  );
}

function IconBolt() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  );
}

function IconArrowRight() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}

function FadeInSection({ children, className = "", id }: { children: React.ReactNode; className?: string; id?: string }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("is-visible");
          observer.unobserve(el);
        }
      },
      { threshold: 0.08 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={ref} className={`fade-section ${className}`} id={id}>
      {children}
    </section>
  );
}

const FEATURES = [
  {
    icon: <IconLanguage />,
    title: "12 Indian Languages",
    desc: "Hindi, Tamil, Bengali, Marathi, and more. Code-mixed Hinglish flows naturally. Every conversation meets the customer where they are.",
    tag: { label: "Vernacular", style: "pastel-blue" as const },
  },
  {
    icon: <IconAgent />,
    title: "6 Specialized Agents",
    desc: "Greeter, Onboarding, Guardian, Explainer, Handoff, Needs Sensing. Each agent owns one domain, collaborating through LangGraph in real time.",
    tag: { label: "Architecture", style: "pastel-green" as const },
  },
  {
    icon: <IconShield />,
    title: "RBI FREE-AI Compliant",
    desc: "Audit trails on every decision. Human-in-loop for transactions above one lakh. Data localization. SHA256 chain verification. Built for the regulator.",
    tag: { label: "Compliance", style: "pastel-yellow" as const },
  },
  {
    icon: <IconBolt />,
    title: "3-Minute Onboarding",
    desc: "DigiLocker to CKYC to Video KYC to active account. From first greeting to first transaction in a single conversation.",
    tag: { label: "Speed", style: "pastel-red" as const },
  },
];

const AGENTS = [
  { name: "Greeter", role: "Language + intent routing" },
  { name: "Onboarding", role: "KYC, consent, account creation" },
  { name: "Guardian", role: "Risk scoring, fraud detection" },
  { name: "Explainer", role: "Product info, eligibility checks" },
  { name: "Handoff", role: "Human escalation, VKYC officer" },
  { name: "Sensing", role: "Needs analysis, cross-sell signals" },
];

export default function LandingPage() {
  return (
    <div className="lp">
      <nav className="lp-nav">
        <div className="lp-nav-inner">
          <div className="lp-brand">
            <span className="lp-brand-mark">S</span>
            <span className="lp-brand-name">SAATHI</span>
          </div>
          <div className="lp-nav-links">
            <a href="#features">Features</a>
            <a href="#workflow">Workflow</a>
            <Link href="/demo" className="lp-nav-cta">Demo</Link>
          </div>
        </div>
      </nav>

      <section className="lp-hero">
        <div className="lp-hero-bg" aria-hidden="true" />
        <div className="lp-hero-inner">
          <div className="lp-hero-tag">
            <span className="lp-dot" /> RBI FREE-AI Compliant
          </div>
          <h1 className="lp-hero-title">
            Your AI<br />
            <span className="lp-hero-em">Banking Copilot</span>
          </h1>
          <p className="lp-hero-sub">Vernacular. Intelligent. Trusted.</p>
          <p className="lp-hero-desc">
            SAATHI brings conversational AI to SBI YONO. Twelve Indian languages.
            Six specialized agents. Built for every Indian. Trusted by the regulator.
          </p>
          <div className="lp-hero-ctas">
            <Link href="/demo" className="lp-btn lp-btn-primary">
              Try the Demo
              <IconArrowRight />
            </Link>
            <a href="#features" className="lp-btn lp-btn-ghost">
              How It Works
            </a>
          </div>
          <div className="lp-hero-metrics">
            <div className="lp-metric">
              <span className="lp-metric-num">12</span>
              <span className="lp-metric-label">Languages</span>
            </div>
            <span className="lp-metric-divider" />
            <div className="lp-metric">
              <span className="lp-metric-num">6</span>
              <span className="lp-metric-label">Agents</span>
            </div>
            <span className="lp-metric-divider" />
            <div className="lp-metric">
              <span className="lp-metric-num">3</span>
              <span className="lp-metric-label">Min Onboarding</span>
            </div>
          </div>
        </div>
      </section>

      <FadeInSection className="lp-features" id="features">
        <div className="lp-section-header">
          <span className="lp-section-tag">Capabilities</span>
          <h2 className="lp-section-title">Built for every Indian</h2>
          <p className="lp-section-desc">Vernacular-first banking that works the way you speak</p>
        </div>
        <div className="lp-bento">
          {FEATURES.map((f, i) => (
            <article key={f.title} className={`lp-bento-card card-${i}`} style={{ '--i': i } as React.CSSProperties}>
              <div className="lp-bento-icon">{f.icon}</div>
              <h3 className="lp-bento-title">{f.title}</h3>
              <p className="lp-bento-desc">{f.desc}</p>
              <span className={`lp-tag ${f.tag.style}`}>{f.tag.label}</span>
            </article>
          ))}
        </div>
      </FadeInSection>

      <FadeInSection className="lp-workflow" id="workflow">
        <div className="lp-section-header">
          <span className="lp-section-tag">Architecture</span>
          <h2 className="lp-section-title">How SAATHI Works</h2>
          <p className="lp-section-desc">Six specialized agents collaborating in real time via LangGraph</p>
        </div>
        <div className="lp-chrome">
          <div className="lp-chrome-bar">
            <span className="lp-chrome-dot" />
            <span className="lp-chrome-dot" />
            <span className="lp-chrome-dot" />
            <span className="lp-chrome-title">saathi-agent-flow</span>
          </div>
          <div className="lp-chrome-body">
            <div className="lp-flow">
              <div className="lp-flow-start">
                <div className="lp-flow-node lp-input-node">Vernacular Input</div>
                <svg className="lp-flow-arrow-down" width="16" height="24" viewBox="0 0 16 24" fill="none">
                  <line x1="8" y1="0" x2="8" y2="20" stroke="#D4D4D4" strokeWidth="1.5" />
                  <polyline points="2,14 8,20 14,14" stroke="#D4D4D4" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div className="lp-flow-agents">
                {AGENTS.map(a => (
                  <div key={a.name} className="lp-flow-node lp-agent-node">
                    <span className="lp-agent-dot" />
                    <div>
                      <div className="lp-agent-name">{a.name}</div>
                      <div className="lp-agent-role">{a.role}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="lp-flow-end">
                <svg className="lp-flow-arrow-down" width="16" height="24" viewBox="0 0 16 24" fill="none">
                  <line x1="8" y1="0" x2="8" y2="20" stroke="#D4D4D4" strokeWidth="1.5" />
                  <polyline points="2,14 8,20 14,14" stroke="#D4D4D4" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <div className="lp-flow-node lp-output-node">SBI YONO</div>
              </div>
            </div>
          </div>
        </div>
        <p className="lp-flow-note">Decision routing, human-in-loop interrupts, and audit logging at every step</p>
      </FadeInSection>

      <FadeInSection className="lp-cta">
        <div className="lp-cta-bg" aria-hidden="true" />
        <h2 className="lp-cta-title">Ready to see SAATHI in action?</h2>
        <p className="lp-cta-desc">Experience the future of vernacular banking at GFF 2026</p>
        <Link href="/demo" className="lp-btn lp-btn-primary lp-btn-large">
          Launch Demo
          <IconArrowRight />
        </Link>
      </FadeInSection>

      <footer className="lp-footer">
        <div className="lp-footer-inner">
          <span className="lp-footer-brand">SAATHI</span>
          <p>SBI Hackathon at GFF 2026 &middot; Built with LangGraph &middot; RBI FREE-AI Framework</p>
        </div>
      </footer>
    </div>
  );
}
