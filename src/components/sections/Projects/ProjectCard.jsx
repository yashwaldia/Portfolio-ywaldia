import { FiArrowUpRight, FiGithub, FiChevronDown } from 'react-icons/fi';
import ProjectPreview from './ProjectPreview';
import styles from './Projects.module.css';

function ProjectCard({ project, isActive, onActivate }) {
  const {
    id,
    number,
    title,
    category,
    shortTag,
    accent,
    description,
    highlights,
    tags,
    liveUrl,
    liveLabel,
    repoUrl,
  } = project;

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onActivate();
    }
  };

  return (
    <article
      className={`${styles.panel} ${isActive ? styles.panelActive : ''}`}
      style={{ '--project-accent': accent }}
      onMouseEnter={onActivate}
      onClick={onActivate}
      onFocus={onActivate}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      aria-expanded={isActive}
      aria-label={`${number}. ${title} — ${category}`}
    >
      {/* Desktop collapsed vertical spine */}
      <div className={styles.spine} aria-hidden={isActive}>
        <span className={styles.spineNumber}>{number}</span>
        <div className={styles.spineBottom}>
          <span className={styles.spineTag}>{shortTag}</span>
          <h3 className={styles.spineTitle}>{title}</h3>
        </div>
      </div>

      {/* Tablet & mobile accordion header */}
      <button
        type="button"
        className={styles.mobileHeader}
        onClick={(e) => {
          e.stopPropagation();
          onActivate();
        }}
        aria-expanded={isActive}
      >
        <span className={styles.mobileHeaderLeft}>
          <span className={styles.mobileNumber}>{number}</span>
          <span className={styles.mobileTitleGroup}>
            <span className={styles.mobileTitle}>{title}</span>
            <span className={styles.mobileMeta}>{shortTag}</span>
          </span>
        </span>
        <FiChevronDown
          size={18}
          className={`${styles.mobileChevron} ${isActive ? styles.mobileChevronOpen : ''}`}
          aria-hidden="true"
        />
      </button>

      {/* Expanded project showcase (details + bespoke coded UI preview) */}
      <div className={styles.expandedWrap}>
        <div className={styles.expandedBody}>
          <div className={styles.detailsCol}>
            <div className={styles.kickerRow}>
              <span className={styles.indexNum}>{number}</span>
              <span className={styles.kickerSep} aria-hidden="true">/</span>
              <span className={styles.category}>{category}</span>
            </div>

            <h3 className={styles.cardTitle}>{title}</h3>

            <p className={styles.cardDesc}>{description}</p>

            <ul className={styles.highlights} aria-label="Key highlights">
              {highlights.map((item, idx) => (
                <li key={item} className={styles.highlightItem}>
                  <span>{item}</span>
                  {idx < highlights.length - 1 && (
                    <span className={styles.metaDot} aria-hidden="true">·</span>
                  )}
                </li>
              ))}
            </ul>

            <div className={styles.stackRow} aria-label="Tech stack">
              {tags.map((tech, idx) => (
                <span key={tech} className={styles.stackItem}>
                  <span>{tech}</span>
                  {idx < tags.length - 1 && (
                    <span className={styles.stackSep} aria-hidden="true">/</span>
                  )}
                </span>
              ))}
            </div>

            <div className={styles.links}>
              {liveUrl && (
                <a
                  href={liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.linkBtn}
                  onClick={(e) => e.stopPropagation()}
                >
                  <span>{liveLabel || 'Live Demo'}</span>
                  <FiArrowUpRight size={15} aria-hidden="true" />
                </a>
              )}
              {repoUrl && (
                <a
                  href={repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={liveUrl ? styles.linkGhost : styles.linkBtn}
                  onClick={(e) => e.stopPropagation()}
                >
                  <FiGithub size={14} aria-hidden="true" />
                  <span>{liveUrl ? 'GitHub' : 'View on GitHub'}</span>
                  {!liveUrl && <FiArrowUpRight size={15} aria-hidden="true" />}
                </a>
              )}
            </div>
          </div>

          <div className={styles.visualCol}>
            <ProjectPreview id={id} />
          </div>
        </div>
      </div>
    </article>
  );
}

export default ProjectCard;
