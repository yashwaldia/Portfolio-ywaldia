import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CrowdWebGLStage } from './CrowdWebGLStage';
import heroCharImg from '../../../assets/images/yash_cute_tech_bw_1796372637270.jpg';
import lunaCatImg from '../../../assets/images/luna_real_ginger_cat_1796374469387.jpg';
import crowdSheetA from '../../../assets/images/crowd_walkers_a_1796368826159.jpg';
import crowdSheetB from '../../../assets/images/crowd_walkers_b_1796368829820.jpg';
import crowdSheetC from '../../../assets/images/crowd_walkers_c_1796368828877.jpg';
import styles from './CrowdScene.module.css';

const CROWD_SHEETS = [crowdSheetA, crowdSheetB, crowdSheetC];

function CrowdScene() {
  const mountRef = useRef(null);
  const stageRef = useRef(null);
  const hasAutoPeekedRef = useRef(false);
  const [ready, setReady] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [catTooltip, setCatTooltip] = useState({ hovered: false, x: 0, y: 0 });

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);

    const stage = new CrowdWebGLStage(el, {
      heroSrc: heroCharImg,
      catSrc: lunaCatImg,
      crowdSheets: CROWD_SHEETS,
      onReady: () => {
        setReady(true);
      },
      onError: () => {
        setFallback(true);
      },
      onCatHover: (info) => {
        setCatTooltip(info);
      },
    });
    stageRef.current = stage;

    if (prefersReducedMotion) {
      stage.setPaused(true);
    }

    return () => {
      stageRef.current = null;
      stage.dispose();
    };
  }, []);

  // On touch/mobile devices, smoothly peek Luna's name once when scrolling into view
  useEffect(() => {
    if (!ready || fallback) return undefined;
    const el = mountRef.current;
    if (!el) return undefined;

    const isTouch = window.matchMedia?.('(hover: none), (pointer: coarse)').matches;
    if (!isTouch) return undefined;

    let peekDelayId = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting && !hasAutoPeekedRef.current) {
          hasAutoPeekedRef.current = true;
          peekDelayId = window.setTimeout(() => {
            stageRef.current?.peekCat(4200);
          }, 350);
          observer.disconnect();
        }
      },
      { threshold: 0.45 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (peekDelayId) window.clearTimeout(peekDelayId);
    };
  }, [ready, fallback]);

  return (
    <section className={styles.section} aria-label="Interactive street crossing scene">
      <div className={styles.headerWrap}>
        <div className="container">
          <div className={styles.headerRow}>
            <div>
              <h2 className={styles.title}>Still in the rush.</h2>
              <p className={styles.subtitle}>
                Building calm, deliberate interfaces in a noisy web.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Full-bleed editorial WebGL stage */}
      <div className={styles.stageFrame}>
        {!fallback ? (
          <>
            {/* Dedicated empty mount node for Three.js WebGL canvas */}
            <div
              ref={mountRef}
              className={`${styles.canvasMount} ${ready ? styles.canvasReady : ''}`}
            />

            {/* Dedicated non-motion anchor so Framer Motion never overrides translate(-50%, -100%) */}
            <AnimatePresence>
              {ready && catTooltip.hovered && (
                <div
                  className={styles.lunaAnchor}
                  style={{
                    left: `${catTooltip.x}px`,
                    top: `${Math.max(58, catTooltip.y)}px`,
                  }}
                >
                  <motion.div
                    role="tooltip"
                    className={styles.lunaCloud}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <span className={styles.lunaText}>
                      Her name is <strong className={styles.lunaName}>Luna</strong>
                    </span>
                    <span className={styles.cloudDotLg} aria-hidden="true" />
                    <span className={styles.cloudDotSm} aria-hidden="true" />
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

            {!ready && (
              <div className={styles.loadingState} aria-hidden="true">
                <img
                  src={heroCharImg}
                  alt=""
                  referrerPolicy="no-referrer"
                  className={styles.loadingPreview}
                />
              </div>
            )}
          </>
        ) : (
          <div className={styles.fallbackStage}>
            <img
              src={heroCharImg}
              alt="Illustrated monochrome portrait of Yash standing still in the center"
              referrerPolicy="no-referrer"
              className={styles.fallbackImg}
            />
            <img
              src={lunaCatImg}
              alt="Luna the orange indie cat sitting calmly beside Yash"
              referrerPolicy="no-referrer"
              className={styles.fallbackCat}
            />
          </div>
        )}
      </div>

      <div className={styles.captionWrap}>
        <div className="container">
          <p className={styles.caption}>Finally, some traffic on my website.</p>
        </div>
      </div>
    </section>
  );
}

export default CrowdScene;
