import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiGithub, FiLinkedin } from 'react-icons/fi';
import Button from '../../shared/Button/Button';
import styles from './Hero.module.css';

// Lottie (player + wasm + remote animation) is heavy, so load it after first paint.
const DotLottieReact = lazy(() =>
  import('@lottiefiles/dotlottie-react').then((m) => ({ default: m.DotLottieReact }))
);

function Hero() {
  const [showLuna, setShowLuna] = useState(false);
  const [isTouchDevice] = useState(() =>
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(hover: none), (pointer: coarse)').matches)
  );
  const hotspotRef = useRef(null);
  const peekTimerRef = useRef(null);

  useEffect(() => {
    if (!isTouchDevice) return undefined;

    // On mobile/touch screens, auto-peek Luna's cloud briefly once the hero settles
    const showTimer = window.setTimeout(() => {
      setShowLuna(true);
      peekTimerRef.current = window.setTimeout(() => {
        setShowLuna(false);
      }, 4000);
    }, 950);

    return () => {
      window.clearTimeout(showTimer);
      if (peekTimerRef.current) window.clearTimeout(peekTimerRef.current);
    };
  }, [isTouchDevice]);

  // Dismiss open cloud on mobile when tapping anywhere outside Luna
  useEffect(() => {
    if (!showLuna || !isTouchDevice) return undefined;

    const handleOutsideTap = (e) => {
      if (hotspotRef.current && !hotspotRef.current.contains(e.target)) {
        if (peekTimerRef.current) window.clearTimeout(peekTimerRef.current);
        setShowLuna(false);
      }
    };

    document.addEventListener('pointerdown', handleOutsideTap, { passive: true });
    return () => document.removeEventListener('pointerdown', handleOutsideTap);
  }, [showLuna, isTouchDevice]);

  const handleCatTap = () => {
    if (peekTimerRef.current) {
      window.clearTimeout(peekTimerRef.current);
      peekTimerRef.current = null;
    }
    setShowLuna((prev) => !prev);
  };

  return (
    <section className={`${styles.hero} section`} id="home">
      <div className={`${styles.container} container`}>

        <motion.div
          className={styles.content}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        >
          <motion.span
            className={styles.greeting}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            Hello, I'm
          </motion.span>

          <motion.h1
            className={styles.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            Yash Waldia
          </motion.h1>

          <motion.h2
            className={styles.role}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            Software Developer
            <span className={styles.accent}> — React & React Native</span>
          </motion.h2>

          <motion.p
            className={styles.bio}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            I build production-ready web and mobile apps using React, TypeScript,
            and React Native. From AI voice assistants to cross-platform health
            tools — I ship things that actually work.
          </motion.p>

          <motion.div
            className={styles.actions}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            <Button href="#projects" variant="primary" size="lg">View My Work</Button>
            <Button href="#contact"  variant="outline" size="lg">Get In Touch</Button>
          </motion.div>

          <motion.div
            className={styles.socials}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.6 }}
          >
            <a
              href="https://github.com/yashwaldia"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.socialLink}
              aria-label="GitHub"
            >
              <FiGithub size={18} />
            </a>
            <a
              href="https://linkedin.com/in/yashwaldia"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.socialLink}
              aria-label="LinkedIn"
            >
              <FiLinkedin size={18} />
            </a>
          </motion.div>
        </motion.div>

        {/* Lottie Animation */}
        <motion.div
          className={styles.visual}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.3 }}
        >
          <div className={styles.lottieWrap}>
            <Suspense fallback={null}>
              <DotLottieReact
                src="https://lottie.host/5adf4170-74ba-4a08-b3b4-924ecdfc5fde/Ex2lPTYhQ4.lottie"
                loop
                autoplay
                className={styles.lottie}
              />
            </Suspense>

            {/* Interactive hotspot positioned directly over the cat in the Lottie animation */}
            <button
              ref={hotspotRef}
              type="button"
              className={styles.catHotspot}
              aria-label="Say hello to Luna the cat"
              aria-expanded={showLuna}
              aria-describedby={showLuna ? 'luna-cloud' : undefined}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') setShowLuna(true);
              }}
              onPointerLeave={(e) => {
                if (e.pointerType === 'mouse') setShowLuna(false);
              }}
              onFocus={(e) => {
                if (e.currentTarget.matches(':focus-visible')) setShowLuna(true);
              }}
              onBlur={() => setShowLuna(false)}
              onClick={handleCatTap}
            >
              {isTouchDevice && !showLuna && (
                <span className={styles.touchBeacon} aria-hidden="true" />
              )}

              <AnimatePresence>
                {showLuna && (
                  <motion.span
                    id="luna-cloud"
                    role="tooltip"
                    className={styles.lunaCloud}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 5 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <span className={styles.lunaText}>
                      Her name is <strong className={styles.lunaName}>Luna</strong>
                    </span>
                    <span className={styles.cloudDotLg} aria-hidden="true" />
                    <span className={styles.cloudDotSm} aria-hidden="true" />
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </motion.div>

        {/* Scroll indicator */}
        <a href="#about" className={styles.scroll} aria-label="Scroll down">
          <span className={styles.scrollLine} />
          <span className={styles.scrollText}>Scroll</span>
        </a>

      </div>
    </section>
  );
}

export default Hero;
