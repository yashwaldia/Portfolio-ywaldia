import { useEffect, useRef, useState } from 'react';
import { CrowdWebGLStage } from './CrowdWebGLStage';
import heroCharImg from '../../../assets/images/yash_cute_tech_bw_1796372637270.jpg';
import crowdSheetA from '../../../assets/images/crowd_walkers_a_1796368826159.jpg';
import crowdSheetB from '../../../assets/images/crowd_walkers_b_1796368829820.jpg';
import crowdSheetC from '../../../assets/images/crowd_walkers_c_1796368828877.jpg';
import styles from './CrowdScene.module.css';

const CROWD_SHEETS = [crowdSheetA, crowdSheetB, crowdSheetC];

function CrowdScene() {
  const mountRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);

    const stage = new CrowdWebGLStage(el, {
      heroSrc: heroCharImg,
      crowdSheets: CROWD_SHEETS,
      onReady: () => {
        setReady(true);
      },
      onError: () => {
        setFallback(true);
      },
    });

    if (prefersReducedMotion) {
      stage.setPaused(true);
    }

    return () => {
      stage.dispose();
    };
  }, []);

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
