import { useState } from 'react';
import { motion } from 'framer-motion';
import SectionHeader from '../../shared/SectionHeader/SectionHeader';
import ProjectCard from './ProjectCard';
import { projectsData } from '../../../data/projects';
import styles from './Projects.module.css';

function Projects() {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <section className={`${styles.projects} section`} id="projects">
      <div className="container">
        <SectionHeader title="Projects" subtitle="Selected Engineering Work" />

        <motion.div
          className={styles.deck}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          {projectsData.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              isActive={activeIndex === index}
              onActivate={() => setActiveIndex(index)}
            />
          ))}
        </motion.div>

        <div className={styles.deckFooter}>
          <p className={styles.deckHint}>
            <span className={styles.hintDesktop}>Hover or select any card to expand</span>
            <span className={styles.hintMobile}>Tap any project to expand details</span>
          </p>
          <a
            href="https://github.com/yashwaldia?tab=repositories"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.allReposLink}
          >
            View all repositories on GitHub →
          </a>
        </div>
      </div>
    </section>
  );
}

export default Projects;
