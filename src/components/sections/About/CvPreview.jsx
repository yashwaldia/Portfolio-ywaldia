import { useState, useRef, useEffect } from 'react';
import styles from './CvPreview.module.css';

const CV_EMBED = 'https://docs.google.com/document/d/1XNoR1V4nSs4bmTwm2FmwyOBC9UlB4ovCCoJmU9HfsOU/preview';

function CvPreview({ children }) {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const timer = useRef(null);

  const show = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(true), 250);
  };
  const hide = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setOpen(false);
      setLoaded(false);
    }, 200);
  };

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <span
      className={styles.wrap}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      {children}
      {open && (
        <div className={styles.popup} role="dialog" aria-label="CV preview">
          {!loaded && (
            <div className={styles.loader}>
              <div className={styles.spinner} />
            </div>
          )}
          <iframe
            src={CV_EMBED}
            title="CV preview"
            className={`${styles.frame} ${loaded ? styles.ready : ''}`}
            onLoad={() => setLoaded(true)}
          />
        </div>
      )}
    </span>
  );
}

export default CvPreview;
