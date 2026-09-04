import { useEffect, useRef, useState, useCallback, type CSSProperties, type FormEvent, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  ArrowDown, ArrowUp, ArrowUpRight, Award, BookOpen, Brackets, Calculator, Check,
  Clock, Code2, Download, ExternalLink, FileText, Github, GraduationCap,
  Linkedin, Mail, MapPin, Menu, School, Shield, Terminal, Trophy, Wrench, X, Zap,
} from 'lucide-react';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { featuredProjects, otherProjects, projectCategories, projects, type Project, type ProjectCategory } from '@/data/projects';
import {
  achievements, blogPosts, certifications, coursework, education, experience,
  interests, learnings, operatingSystems, personal, skills, testimonials,
} from '@/data/portfolio';
import NotFound from '@/pages/not-found';
import { Route, Switch, useLocation, Router as WouterRouter } from 'wouter';
import { useTheme } from '@/hooks/use-theme';
import { useKeyboardShortcuts } from '@/hooks/use-keyboard-shortcuts';
import TerminalComponent from '@/components/terminal';
import CommandPalette from '@/components/command-palette';
import StatusBar from '@/components/status-bar';
import ScrollProgress from '@/components/scroll-progress';
import BackToTop from '@/components/back-to-top';
import Typewriter from '@/components/typewriter';
import TrafficLights from '@/components/traffic-lights';
import CyberTopBar from '@/components/cyber-topbar';
import CyberPreloader from '@/components/cyber-preloader';
import KeyboardShortcutsGuide from '@/components/keyboard-shortcuts-guide';
import { siteConfig } from '@/lib/site-config';

const queryClient = new QueryClient();

/* Console Easter egg */
if (import.meta.env.DEV) {
  console.log(
    '%c Welcome, fellow engineer! 👋 ',
    'background: #a6e3a1; color: #1e1e2e; font-weight: bold; font-size: 14px; padding: 4px 8px; border-radius: 3px;',
  );
  console.log(
    '%c Built with React + Vite + TypeScript + Tailwind CSS',
    'color: #89dceb; font-size: 11px;',
  );
}

const learningIcons = [Wrench, BookOpen, School, Clock];
const skillGroups: { value: 'language' | 'frontend' | 'tools'; label: string }[] = [
  { value: 'language', label: 'Languages' },
  { value: 'frontend', label: 'Frontend' },
  { value: 'tools', label: 'Tools & workflow' },
];

function Reveal({ children, className = '', delay = '' }: { children: ReactNode; className?: string; delay?: string }) {
  const [visible, setVisible] = useState(false);
  const nodeRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = nodeRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.12 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return <div ref={nodeRef} className={`reveal ${visible ? 'is-visible' : ''} ${delay} ${className}`}>{children}</div>;
}

function ProjectTile({ project, mini = false }: { project: Project; mini?: boolean }) {
  const complexity = project.tech.length >= 4 ? 5 : project.tech.length >= 3 ? 4 : project.tech.length >= 2 ? 3 : 2;
  return (
    <article
      className={`project-tile glow-track glass-card chamfer-sm ${mini ? 'is-mini' : ''} ${project.featured ? 'is-featured' : ''}`}
      data-category={project.category}
      data-testid={`project-${project.repo}`}
    >
      <div className="tile-header">
        <TrafficLights />
        <div className="project-index">{project.index}</div>
        <div className="tile-lang" title={project.language}>
          <span className="lang-dot" data-lang={project.language} />
          <span>{project.language}</span>
        </div>
      </div>
      {project.visual && (
        <div className="tile-visual">
          <img src={project.visual} alt="" loading="lazy" />
        </div>
      )}
      <h3>{project.name}</h3>
      <p>{project.description}</p>
      <div className="project-meta">
        {project.tech.map((tag) => (
          <span className="cyber-tech-tag" key={tag} data-lang={tag}>{tag}</span>
        ))}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 }}>
        <div className="complexity-meter" title={`Complexity: ${complexity}/5`}>
          {[1, 2, 3, 4, 5].map((i) => (
            <span key={i} className={`complexity-seg ${i <= complexity ? `filled ${complexity >= 5 ? 'max' : complexity >= 4 ? 'high' : ''}` : ''}`} />
          ))}
        </div>
        <div className="cyber-badge active">[BUILD: READY]</div>
      </div>
      <div className="feature-actions">
        <a className="cyber-action-btn" href={project.github} target="_blank" rel="noopener noreferrer" aria-label={`View ${project.name} on GitHub`}>[VIEW_SOURCE] <ArrowUpRight size={12} /></a>
        {project.live && <a className="cyber-action-btn primary" href={project.live} target="_blank" rel="noopener noreferrer" aria-label={`View ${project.name} live demo`}>[EXECUTE_DEMO] <ExternalLink size={12} /></a>}
      </div>
    </article>
  );
}

function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [sent, setSent] = useState(false);
  const [filter, setFilter] = useState<'all' | ProjectCategory>('all');
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [launcherOpen, setLauncherOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [currentSection, setCurrentSection] = useState('top');
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [contactMessage, setContactMessage] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactSubject, setContactSubject] = useState('general');
  const { theme, setTheme, cycleTheme } = useTheme();

  const closeMenu = () => setMenuOpen(false);

  const copyEmail = async () => {
    await navigator.clipboard?.writeText(personal.email);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const subject = encodeURIComponent(`[${contactSubject.toUpperCase()}] ${contactName || 'Anonymous'}`);
    const body = encodeURIComponent(`Sender: ${contactName}\nChannel: ${contactEmail}\n---\n${contactMessage}`);
    window.location.href = `mailto:${personal.email}?subject=${subject}&body=${body}`;
    setSent(true);
    setTimeout(() => setSent(false), 3000);
  };

  /* Keyboard shortcuts */
  useKeyboardShortcuts({
    'mod+k': () => setPaletteOpen((p) => !p),
    '`': () => { if (!paletteOpen && !shortcutsOpen) setTerminalOpen((p) => !p); },
    't': () => { if (!paletteOpen && !terminalOpen && !shortcutsOpen) cycleTheme(); },
    'escape': () => { setPaletteOpen(false); setTerminalOpen(false); setLauncherOpen(false); setShortcutsOpen(false); },
    '?': () => { if (!paletteOpen && !terminalOpen) setShortcutsOpen((p) => !p); },
    '1': () => { navigateTo('about'); },
    '2': () => { navigateTo('stack'); },
    '3': () => { navigateTo('projects'); },
    '4': () => { navigateTo('path'); },
    '5': () => { navigateTo('learnings'); },
    '6': () => { navigateTo('blog'); },
    '7': () => { navigateTo('contact'); },
  });

  /* Track current section */
  useEffect(() => {
    const sections = ['top', 'about', 'stack', 'projects', 'path', 'learnings', 'blog', 'contact'];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setCurrentSection(entry.target.id || 'top');
          }
        }
      },
      { threshold: 0.3, rootMargin: '-80px 0px -40% 0px' },
    );
    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const navigateTo = useCallback((section: string) => {
    const el = document.getElementById(section);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const filteredFeatured = (filter === 'all' ? featuredProjects : featuredProjects.filter((p) => p.category === filter)).slice(1);
  const filteredOthers = filter === 'all' ? otherProjects : otherProjects.filter((p) => p.category === filter);
  const visibleCount = filter === 'all' ? projects.length : projects.filter((p) => p.category === filter).length;
  const activeFilterLabel = filter === 'all' ? 'all categories' : projectCategories.find((c) => c.value === filter)?.label ?? filter;

  return (
    <div className="site-shell noise scanlines">
      <div className="grid-bg" aria-hidden="true" />
      {!preloaderDone && <CyberPreloader onDone={() => setPreloaderDone(true)} />}

      <CyberTopBar
        currentSection={currentSection}
        onNavigate={navigateTo}
        onOpenTerminal={() => setTerminalOpen(true)}
        onOpenPalette={() => setPaletteOpen(true)}
        onOpenLauncher={() => setLauncherOpen(true)}
      />

      <ScrollProgress />

      <main id="top" role="main" style={{ paddingTop: 38 }}>
        <section className="hero" aria-label="Introduction">
          <div className="hero-grid" />
          <div className="container-wide hero-layout">
            <div>
              <div className="hero-kicker hero-enter">
                <span className="breadcrumb">
                  <span>~</span><span className="sep">/</span>portfolio<span className="sep">/</span><span>hero</span>
                </span>
              </div>
              <h1 className="hero-enter">
                Build <span className="lime">with</span><br />
                <span className="glitch-wrapper outline" data-text="precision.">precision.</span>
              </h1>
              <p className="hero-sub hero-enter">
                <strong>{personal.shortName}</strong> is a{' '}
                <Typewriter
                  texts={['systems engineer', 'full-stack developer', 'low-level builder', 'Linux enthusiast']}
                  speed={70}
                  pause={1800}
                />{' '}
                making elegant web experiences and terminal systems that respect the machine underneath.
              </p>
              <div className="hero-actions hero-enter">
                <a className="cyber-action-btn primary" href="#projects" data-testid="link-hero-projects">[EXPLORE_PROJECTS] <ArrowDown size={14} /></a>
                <a className="cyber-action-btn" href={personal.resumeUrl} target="_blank" rel="noopener noreferrer" data-testid="link-download-resume">
                  <Download size={14} /> [WGET_RESUME.PDF]
                </a>
              </div>
              <div className="hero-social hero-enter">
                <a href={siteConfig.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub profile">
                  <Github size={15} /> GitHub ↗
                </a>
                <a href={siteConfig.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile">
                  <Linkedin size={15} /> LinkedIn ↗
                </a>
              </div>
            </div>
            <div className="hero-aside hero-enter">
              <div className="portrait-frame">
                <img src={personal.avatar} alt={`Portrait of ${personal.name}`} data-testid="img-avatar" />
                <div className="portrait-label">{personal.location}<span>available for the right problem</span></div>
              </div>
              <div className="hero-code glass-card">
                <div className="comment">// current state</div>
                <div><span className="key">focus</span>: <span className="value">"computer science"</span></div>
                <div><span className="key">mode</span>: <span className="value">"deep work"</span></div>
                <div><span className="key">deps</span>: <span className="value">0</span></div>
                <div><span className="key">status</span>: <span className="boot-ok">"online"</span></div>
              </div>
            </div>
          </div>
          <div className="container-wide hero-foot"><span>AZ / 2025</span><span className="scroll-mark"><span /> Scroll to inspect</span></div>
        </section>

        <div className="signal-strip" aria-label="Quick facts">
          <div className="container-wide signal-inner">
            <div className="signal-item"><MapPin size={15} /><strong>{personal.location}</strong></div>
            <div className="signal-item"><Terminal size={15} /><strong>Systems + product</strong> one engineer, both ends</div>
            <div className="signal-item"><Zap size={15} /><strong>Fast by design</strong> mathematical problem solving</div>
          </div>
        </div>

        <section id="about" className="section" aria-labelledby="about-heading">
          <div className="container-wide">
            <div className="breadcrumb"><span>~</span><span className="sep">/</span><span>about</span></div>
          </div>
          <div className="container-wide about-layout">
            <Reveal className="about-number">01</Reveal>
            <Reveal className="about-copy delay-1">
              <div className="eyebrow">{'> SYS_OVERVIEW:'} The person behind the code</div>
              <h2 className="section-heading" id="about-heading">Curious all the way <em>down.</em></h2>
              <p>{personal.bio}</p>
              <div className="about-callout">
                <Brackets size={20} />
                <p>When I'm not building, I'm usually exploring Linux, working through a mathematical problem, or speedcubing until an algorithm becomes muscle memory.</p>
              </div>
              <div className="interests">
                {interests.map((item, i) => (
                  <div className="interest-card glow-track glass-card chamfer-sm" key={item.title} data-testid={`interest-${i}`}>
                    {i === 0 ? <Calculator size={18} /> : <Trophy size={18} />}
                    <div>
                      <strong>{item.title}</strong>
                      <span>{item.description}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="milestones">
                {achievements.map((a) => (
                  <div className="milestone" key={a.title}>
                    <Award size={15} />
                    <div>
                      <strong>{a.title}</strong>
                      <span>{a.description}</span>
                      <small>{a.period}</small>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        <section id="stack" className="section skills-section" aria-labelledby="stack-heading">
          <div className="container-wide">
            <div className="breadcrumb"><span>~</span><span className="sep">/</span><span>skills</span></div>
            <Reveal>
              <div className="eyebrow">02 {'/'} {'// SYSTEM_TOOLKIT'}</div>
              <h2 className="section-heading" id="stack-heading">Comfortable at <em>every layer.</em></h2>
            </Reveal>
            <div className="skills-layout">
              <div className="skill-groups">
                {skillGroups.map((group, g) => (
                  <Reveal key={group.value} className={`skill-group delay-${g % 2 === 0 ? 1 : 2}`}>
                    <div className="skill-group-label">{group.label}</div>
                    <div className="skill-bars">
                      {skills.filter((s) => s.category === group.value).map((s) => (
                        <div className="skill-bar" key={s.name} style={{ '--w': `${s.level}%` } as CSSProperties} data-testid={`skill-${s.name}`}>
                          <div className="skill-bar-head"><span>{s.name}</span><span>{s.level}%</span></div>
                          <div className="skill-bar-track"><div className="skill-bar-fill" style={{ width: `${s.level}%` }} /></div>
                        </div>
                      ))}
                    </div>
                  </Reveal>
                ))}
                <Reveal className="skill-group delay-3">
                  <div className="skill-group-label">Operating systems</div>
                  <div className="os-row">
                    {operatingSystems.map((os) => (
                      <span className="os-chip" key={os.name} title={os.level ? `${os.name} — ${os.level}` : os.name}>
                        {os.name}{os.level && <i>{os.level}</i>}
                      </span>
                    ))}
                  </div>
                </Reveal>
              </div>
              <Reveal className="skill-note delay-2">
                <strong>How I choose a tool</strong>
                The stack follows the problem. React and Vite when a product needs speed and clarity. C and C++ when understanding memory, state, and the operating system is the point. Linux and Git are the ground everything runs on.
              </Reveal>
            </div>
          </div>
        </section>

        <section id="projects" className="section" aria-labelledby="projects-heading">
          <div className="container-wide">
            <div className="breadcrumb"><span>~</span><span className="sep">/</span><span>projects</span></div>
            <Reveal className="work-intro">
              <div>
                <div className="eyebrow">03 {'/'} {'// PROJECT_NODES'}</div>
                <h2 className="section-heading" id="projects-heading">Proof, not <em>promises.</em></h2>
              </div>
              <p>Every repo, from terminal tools written from scratch to live web apps. Filter by what you care about.</p>
            </Reveal>

            <Reveal>
              <div className="filter-bar" role="group" aria-label="Filter projects by category">
                {projectCategories.map((cat) => {
                  const count = cat.value === 'all' ? projects.length : projects.filter((p) => p.category === cat.value).length;
                  const active = filter === cat.value;
                  return (
                    <button
                      key={cat.value}
                      type="button"
                      className={`filter-chip ${active ? 'is-active' : ''}`}
                      aria-pressed={active}
                      onClick={() => setFilter(cat.value)}
                      data-testid={`filter-${cat.value}`}
                    >
                      {cat.label}
                      <span className="filter-count">{count}</span>
                    </button>
                  );
                })}
              </div>
              <div className="work-stats"><span className="status-dot" /> Showing {visibleCount} of {projects.length} projects · {activeFilterLabel}</div>
            </Reveal>

            {filter === 'all' && (
              <Reveal className="project-card delay-1 glass-card chamfer">
                <div className="project-top">
                  <div className="project-copy">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                      <div className="project-index">{featuredProjects[0].index}</div>
                      <div className="cyber-badge ok">[STATUS: STABLE]</div>
                    </div>
                    <h3 className="project-title">{featuredProjects[0].name} <span>{featuredProjects[0].repo}</span></h3>
                    <p className="project-description">{featuredProjects[0].description}</p>
                    <div className="project-meta">
                      {featuredProjects[0].tech.map((tag) => <span className="cyber-tech-tag" key={tag} data-lang={tag}>{tag}</span>)}
                    </div>
                  </div>
                  <div className="project-visual">
                    <div className="terminal-window">
                      <div className="terminal-bar"><TrafficLights /><span>abdalla_z_systems — zsh</span></div>
                      <div className="terminal-body">
                        <div><span className="green">abdallah@technion</span><span className="dim">:~/z-systems$</span> ./z-school</div>
                        <br />
                        <div className="cyan">Z-SCHOOL SYSTEM / STUDENTS</div>
                        <div className="dim">────────────────────────────────────</div>
                        <div><span className="orange">ID</span>   NAME             GRADE   STATUS</div>
                        <div>001  Abdallah Zaid    10      <span className="green">ACTIVE</span></div>
                        <div>002  Maria Cohen      11      <span className="green">ACTIVE</span></div>
                        <div>003  Yousef Haddad     9      <span className="orange">REVIEW</span></div>
                        <br />
                        <div className="dim">[j/k] navigate  [a] add  [e] edit  [q] quit</div>
                        <div><span className="green">▌</span></div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="project-bottom">
                  <p>{featuredProjects[0].foot}</p>
                  <a className="cyber-action-btn" href={featuredProjects[0].github} target="_blank" rel="noopener noreferrer" data-testid="link-big-z-github">[INSPECT_SOURCE] <ArrowUpRight size={13} /></a>
                </div>
              </Reveal>
            )}

            {filteredFeatured.length > 0 && (
              <div className="project-grid">
                {filteredFeatured.map((project, i) => (
                  <Reveal key={project.repo} className={`project-tile-wrap delay-${(i % 2) + 1}`}>
                    <ProjectTile project={project} />
                  </Reveal>
                ))}
              </div>
            )}

            {filter === 'all' && filteredOthers.length > 0 && (
              <>
                <div className="archive-head">
                  <Reveal>
                    <div className="eyebrow">{'// '}Everything else · the full archive</div>
                  </Reveal>
                </div>
                <div className="project-grid">
                  {filteredOthers.map((project, i) => (
                    <Reveal key={project.repo} className={`project-tile-wrap delay-${(i % 2) + 1}`}>
                      <ProjectTile project={project} mini />
                    </Reveal>
                  ))}
                </div>
              </>
            )}

            {filter !== 'all' && filteredOthers.length > 0 && (
              <div className="project-grid">
                {filteredOthers.map((project, i) => (
                  <Reveal key={project.repo} className={`project-tile-wrap delay-${(i % 2) + 1}`}>
                    <ProjectTile project={project} mini />
                  </Reveal>
                ))}
              </div>
            )}
          </div>
        </section>

        <section id="path" className="section timeline-section" aria-labelledby="path-heading">
          <div className="container-wide">
            <div className="breadcrumb"><span>~</span><span className="sep">/</span><span>trajectory</span></div>
            <Reveal>
              <div className="eyebrow">04 {'/'} {'// SYSTEM_LOG'}</div>
              <h2 className="section-heading" id="path-heading">Built from <em>first principles.</em></h2>
              <p className="section-copy">The through-line is simple: understand the constraint, then make something useful inside it.</p>
            </Reveal>
            <div className="path-grid">
              <Reveal className="path-col delay-1">
                <div className="eyebrow">Experience</div>
                <div className="cyber-timeline">
                  {experience.map((exp) => (
                    <div className={`cyber-timeline-node ${exp.period === 'Current' ? 'current' : ''}`} key={exp.company}>
                      <div className="timeline-date">{exp.period}</div>
                      <h3>{exp.role}</h3>
                      <div className="timeline-org">{exp.company} · {exp.location}</div>
                      <div style={{ marginTop: 8 }}>
                        <span className="cyber-badge ok">[STATUS: ACTIVE]</span>
                      </div>
                      <ul>
                        {exp.highlights.map((h) => <li key={h}>{h}</li>)}
                      </ul>
                    </div>
                  ))}
                </div>
              </Reveal>
              <Reveal className="path-col delay-2">
                <div className="eyebrow">Education</div>
                <div className="cyber-timeline">
                  {education.map((edu, i) => (
                    <div className={`cyber-timeline-node ${edu.period === 'Current' ? 'current' : ''}`} key={edu.school}>
                      <div className="timeline-date">{edu.period}</div>
                      <h3>{edu.degree}</h3>
                      <div className="timeline-org">{edu.school}</div>
                      <div style={{ marginTop: 8 }}>
                        <span className={`cyber-badge ${edu.period === 'Current' ? 'active' : 'ok'}`}>
                          {edu.period === 'Current' ? '[STATUS: ACTIVE]' : '[STATUS: COMPLETED]'}
                        </span>
                      </div>
                      <ul>
                        {edu.highlights.map((h) => <li key={h}>{h}</li>)}
                      </ul>
                    </div>
                  ))}
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        <section id="learnings" className="section" aria-labelledby="learnings-heading">
          <div className="container-wide">
            <div className="breadcrumb"><span>~</span><span className="sep">/</span><span>learnings</span></div>
            <Reveal className="work-intro">
              <div>
                <div className="eyebrow">05 {'/'} {'// FIELD_NOTES'}</div>
                <h2 className="section-heading" id="learnings-heading">What building <em>taught me.</em></h2>
              </div>
              <p>Short lessons extracted from shipping real systems — one build, one lesson set.</p>
            </Reveal>
            <div className="learning-grid">
              {learnings.map((learning, i) => {
                const Icon = learningIcons[i % learningIcons.length];
                return (
                  <Reveal key={learning.project} className={`learning-card glow-track glass-card chamfer-sm delay-${(i % 2) + 1}`}>
                    <div className="learning-top">
                      <span className="learning-icon"><Icon size={16} /></span>
                      <span className="cyber-tech-tag" data-lang={learning.language}>{learning.language}</span>
                    </div>
                    <div className="project-index">{learning.project}</div>
                    <h3>{learning.title}</h3>
                    <div className="lesson-list">
                      {learning.lessons.map((lesson) => (
                        <details className="lesson" key={lesson.title}>
                          <summary>{lesson.title}</summary>
                          <p>{lesson.body}</p>
                        </details>
                      ))}
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        <section id="blog" className="section blog-section" aria-labelledby="blog-heading">
          <div className="container-wide">
            <div className="breadcrumb"><span>~</span><span className="sep">/</span><span>blog</span></div>
            <Reveal className="work-intro">
              <div>
                <div className="eyebrow">06 {'/'} {'// TERMINAL_NOTES'}</div>
                <h2 className="section-heading" id="blog-heading">Writing things <em>down.</em></h2>
              </div>
              <p>Longer write-ups on the builds that changed how I think. Expand a post to read the whole story.</p>
            </Reveal>
            <div className="blog-list">
              {blogPosts.map((post, i) => (
                <Reveal key={post.title} className={`blog-card glass-card chamfer-sm delay-${(i % 2) + 1}`}>
                  <details className="blog-details">
                    <summary>
                      <div className="blog-meta">
                        <FileText size={14} />
                        <span>{post.date}</span>
                        <span>·</span>
                        <span>{post.readTime}</span>
                      </div>
                      <h3>{post.title}</h3>
                      <p>{post.excerpt}</p>
                      <div className="blog-tags">
                        {post.tags.map((tag) => <span className="cyber-tech-tag" key={tag}>{tag}</span>)}
                      </div>
                    </summary>
                    <div className="blog-body">
                      {post.content.map((para) => <p key={para.slice(0, 24)}>{para}</p>)}
                    </div>
                  </details>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" className="section contact-section" aria-labelledby="contact-heading">
          <div className="container-wide">
            <div className="breadcrumb"><span>~</span><span className="sep">/</span><span>contact</span></div>
          </div>
          <div className="container-wide contact-layout">
            <Reveal>
              <div className="eyebrow">07 {'/'} {'// ENCRYPTED_COMMS'}</div>
              <h2 className="contact-heading" id="contact-heading">Have a hard<br /><span>problem?</span></h2>
              <p className="contact-sub">I'm looking for thoughtful teams and ambitious problems. If you need someone who can own the interface and understand the process beneath it, let's talk.</p>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 24, marginBottom: 4 }}>
                <Shield size={14} style={{ color: 'var(--neon-cyan)' }} />
                <span className="cyber-badge active">[ENCRYPTED_COMMS_v2.4]</span>
                <span className="cyber-badge ok">[STATUS: ONLINE]</span>
              </div>

              <form className="cyber-contact-form" onSubmit={handleSubmit} aria-label="Contact form">
                <div className="form-row">
                  <div>
                    <label className="eyebrow" htmlFor="contact-name" style={{ marginBottom: 6, display: 'block' }}>{'>'} CALLSIGN</label>
                    <input
                      id="contact-name"
                      className="cyber-input"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Your name..."
                      required
                      autoComplete="name"
                      data-testid="input-contact-name"
                    />
                  </div>
                  <div>
                    <label className="eyebrow" htmlFor="contact-email" style={{ marginBottom: 6, display: 'block' }}>{'>'} RETURN_CHANNEL</label>
                    <input
                      id="contact-email"
                      className="cyber-input"
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="your@email.com"
                      required
                      autoComplete="email"
                      data-testid="input-contact-email"
                    />
                  </div>
                </div>
                <div>
                  <label className="eyebrow" htmlFor="contact-subject" style={{ marginBottom: 6, display: 'block' }}>{'>'} MESSAGE_TYPE</label>
                  <select
                    id="contact-subject"
                    className="cyber-input"
                    value={contactSubject}
                    onChange={(e) => setContactSubject(e.target.value)}
                    style={{ cursor: 'pointer' }}
                  >
                    <option value="general">General Inquiry</option>
                    <option value="project">Project Discussion</option>
                    <option value="oss">Open Source Collaboration</option>
                    <option value="opportunity">Opportunity / Role</option>
                  </select>
                </div>
                <div>
                  <label className="eyebrow" htmlFor="contact-message" style={{ marginBottom: 6, display: 'block' }}>{'>'} DATA_PAYLOAD</label>
                  <textarea
                    id="contact-message"
                    className="cyber-textarea"
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    placeholder="Tell me what you're working on..."
                    required
                    data-testid="input-contact-message"
                    maxLength={2000}
                  />
                  <div className="cyber-char-count">
                    <span style={{ color: contactMessage.length > 1800 ? 'var(--warning)' : 'var(--text-muted)' }}>
                      {contactMessage.length}/2000 bytes
                    </span>
                  </div>
                </div>
                {sent && (
                  <div className="cyber-form-status success">
                    <Check size={14} /> [TRANSMISSION_SUCCESSFUL: MAIL_CLIENT_OPENED]
                  </div>
                )}
                <button className="cyber-action-btn primary" type="submit" data-testid="button-send-message" style={{ width: '100%', justifyContent: 'center' }}>
                  {sent ? <><Check size={14} /> [PACKET_SENT]</> : <>[TRANSMIT_MESSAGE] <ArrowUpRight size={14} /></>}
                </button>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                  <span className="cyber-badge info">[EST_RESPONSE: {'<'} 24HRS]</span>
                </div>
              </form>

              <div className="credentials">
                <div className="cred-col">
                  <div className="eyebrow">{'// CERTIFICATIONS'}</div>
                  {certifications.map((cert) => (
                    <div className="cred-item" key={cert.title}>
                      <GraduationCap size={15} />
                      <div>
                        {cert.url
                          ? <a href={cert.url} target="_blank" rel="noopener noreferrer">{cert.title}</a>
                          : <span>{cert.title}</span>}
                        <small>{cert.issuer} · {cert.year}</small>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="cred-col">
                  <div className="eyebrow">{'// COURSEWORK_MODULES'}</div>
                  <div className="os-row">
                    {coursework.map((course) => <span className="cyber-tech-tag" key={course}>{course}</span>)}
                  </div>
                </div>
              </div>
              {testimonials.map((t) => (
                <blockquote className="testimonial" key={t.name}>
                  "{t.quote}"
                  <cite>— {t.name}, {t.role}</cite>
                </blockquote>
              ))}
            </Reveal>
            <Reveal className="contact-links delay-1">
              <a className="contact-link" href={`mailto:${personal.email}`} data-testid="link-email" aria-label={`Send email to ${personal.email}`}>
                <Mail size={18} /> {personal.email} <span>EMAIL</span>
              </a>
              <button className="contact-link" type="button" onClick={copyEmail} data-testid="button-copy-email" aria-label="Copy email address">
                <Code2 size={18} /> {copied ? '[COPIED_TO_CLIPBOARD]' : 'Copy email address'} <span>{copied ? 'DONE' : 'COPY'}</span>
              </button>
              <a className="contact-link" href={siteConfig.github} target="_blank" rel="noopener noreferrer" data-testid="link-github" aria-label="GitHub profile">
                <Github size={18} /> github.com/AbdullahZaid-ggg <span>GITHUB</span>
              </a>
              <a className="contact-link" href={siteConfig.linkedin} target="_blank" rel="noopener noreferrer" data-testid="link-linkedin" aria-label="LinkedIn profile">
                <Linkedin size={18} /> LinkedIn profile <span>LINKEDIN</span>
              </a>
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="cyber-footer" role="contentinfo">
        <div className="container-wide cyber-footer-inner">
          <div className="cyber-footer-left">
            <div className="cyber-footer-version">
              <span className="ver">v2.4.0</span> · Portfolio OS · {new Date().getFullYear()}
            </div>
            <div className="cyber-footer-copy">
              &copy; {new Date().getFullYear()} {personal.name}. Built with attention to the details.
            </div>
          </div>
          <div className="cyber-footer-right">
            <span className="cyber-badge ok">[BUILD: PASS]</span>
            <a href="#top" className="cyber-action-btn" data-testid="link-back-top" aria-label="Back to top">[TOP_OF_STACK] <ArrowUp size={12} /></a>
          </div>
        </div>
      </footer>

      <StatusBar currentSection={currentSection} themeName={theme} />
      <BackToTop />

      <TerminalComponent
        open={terminalOpen}
        onClose={() => setTerminalOpen(false)}
        setTheme={setTheme}
      />

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigate={navigateTo}
        onToggleTerminal={() => setTerminalOpen((p) => !p)}
        onToggleTheme={cycleTheme}
      />

      <KeyboardShortcutsGuide
        open={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
      />
    </div>
  );
}

function Router() {
  return (
    <RoutedErrorBoundary>
      <Switch>
        <Route path="/" component={Home} />
        <Route component={NotFound} />
      </Switch>
    </RoutedErrorBoundary>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
