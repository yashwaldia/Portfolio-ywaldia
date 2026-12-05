import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  SiReact,
  SiNextdotjs,
  SiTypescript,
  SiJavascript,
  SiTailwindcss,
  SiRedux,
  SiThreedotjs,
  SiExpo,
  SiAndroid,
  SiNodedotjs,
  SiMongodb,
  SiFirebase,
  SiDocker,
  SiGit,
  SiVercel,
  SiNetlify,
  SiFigma,
  SiGoogle,
  SiSocketdotio,
  SiPostgresql,
} from 'react-icons/si';
import { FiCode, FiCpu, FiCloud, FiDatabase, FiServer } from 'react-icons/fi';
import SectionHeader from '../../shared/SectionHeader/SectionHeader';
import { skillsData } from '../../../data/skills';
import styles from './Skills.module.css';

const ICON_MAP = {
  react: SiReact,
  nextjs: SiNextdotjs,
  typescript: SiTypescript,
  javascript: SiJavascript,
  tailwind: SiTailwindcss,
  redux: SiRedux,
  threejs: SiThreedotjs,
  expo: SiExpo,
  android: SiAndroid,
  nodejs: SiNodedotjs,
  mongodb: SiMongodb,
  firebase: SiFirebase,
  docker: SiDocker,
  git: SiGit,
  vercel: SiVercel,
  netlify: SiNetlify,
  figma: SiFigma,
  google: SiGoogle,
  socket: SiSocketdotio,
  postgres: SiPostgresql,
  code: FiCode,
  ai: FiCpu,
  cloud: FiCloud,
  database: FiDatabase,
  server: FiServer,
};

function Skills() {
  const [activeFilter, setActiveFilter] = useState('all');

  const visibleGroups =
    activeFilter === 'all'
      ? skillsData
      : skillsData.filter((group) => group.id === activeFilter);

  return (
    <section className={`${styles.skills} section`} id="skills">
      <div className="container">
        <div className={styles.topRow}>
          <SectionHeader title="Skills" subtitle="Technologies & Capabilities" />

          <div
            className={styles.filterBar}
            role="tablist"
            aria-label="Filter skills by discipline"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeFilter === 'all'}
              className={`${styles.filterBtn} ${activeFilter === 'all' ? styles.filterActive : ''}`}
              onClick={() => setActiveFilter('all')}
            >
              All
            </button>
            {skillsData.map((group) => (
              <button
                key={group.id}
                type="button"
                role="tab"
                aria-selected={activeFilter === group.id}
                className={`${styles.filterBtn} ${activeFilter === group.id ? styles.filterActive : ''}`}
                onClick={() => setActiveFilter(group.id)}
              >
                {group.shortLabel}
              </button>
            ))}
          </div>
        </div>

        <motion.div
          className={styles.matrix}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        >
          {visibleGroups.map((group) => (
            <div key={group.id} className={styles.row}>
              <div className={styles.rowLeft}>
                <span className={styles.rowIndex}>{group.number}</span>
                <div className={styles.rowHeading}>
                  <h3 className={styles.rowTitle}>{group.category}</h3>
                  <p className={styles.rowSubtitle}>{group.subtitle}</p>
                </div>
              </div>

              <ul className={styles.skillGrid} aria-label={group.category}>
                {group.skills.map((skill) => {
                  const Icon = ICON_MAP[skill.icon] || FiCode;
                  return (
                    <li key={skill.name} className={styles.skillItem}>
                      <Icon className={styles.skillIcon} size={15} aria-hidden="true" />
                      <span className={styles.skillName}>{skill.name}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

export default Skills;
