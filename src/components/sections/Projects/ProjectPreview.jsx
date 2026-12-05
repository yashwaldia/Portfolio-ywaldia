import styles from './Projects.module.css';

/**
 * Bespoke miniature UI preview cards tailored to each project's real domain.
 * Rendered purely in HTML/CSS/SVG — crisp in both dark and light themes, zero external images.
 */
function ProjectPreview({ id }) {
  switch (id) {
    case 'pihealth':
      return (
        <div className={`${styles.mockShell} ${styles.mockPiHealth}`} aria-hidden="true">
          <div className={styles.mockTopBar}>
            <span className={styles.mockAppName}>Pi Health</span>
            <span className={styles.mockMeta}>Today · Synced</span>
          </div>

          <div className={styles.mockVitalsRow}>
            <div className={styles.mockRingWrap}>
              <svg viewBox="0 0 44 44" className={styles.mockRingSvg}>
                <circle cx="22" cy="22" r="18" className={styles.mockRingTrack} />
                <circle
                  cx="22"
                  cy="22"
                  r="18"
                  className={styles.mockRingFill}
                  strokeDasharray="94 113"
                />
              </svg>
              <span className={styles.mockRingNum}>86</span>
            </div>
            <div className={styles.mockVitalsStats}>
              <div>
                <span className={styles.mockMetricLabel}>Heart Rate</span>
                <strong className={styles.mockMetricVal}>72 bpm</strong>
              </div>
              <div>
                <span className={styles.mockMetricLabel}>SpO2 Level</span>
                <strong className={styles.mockMetricVal}>98%</strong>
              </div>
            </div>
          </div>

          <div className={styles.mockChecklist}>
            <div className={styles.mockCheckItem}>
              <span className={styles.mockCheckDone}>✓</span>
              <span>Morning Vitamin D3</span>
              <span className={styles.mockTime}>08:30</span>
            </div>
            <div className={styles.mockCheckItem}>
              <span className={styles.mockCheckDone}>✓</span>
              <span>Hydration Target · 2.4L</span>
              <span className={styles.mockTime}>14:00</span>
            </div>
            <div className={styles.mockCheckItem}>
              <span className={styles.mockCheckPending} />
              <span>Evening Blood Pressure</span>
              <span className={styles.mockTime}>20:00</span>
            </div>
          </div>
        </div>
      );

    case 'visionflow':
      return (
        <div className={`${styles.mockShell} ${styles.mockVision}`} aria-hidden="true">
          <div className={styles.mockTopBar}>
            <span className={styles.mockAppName}>VisionFlow Scan</span>
            <span className={styles.mockMeta}>Edge + Gemini</span>
          </div>

          <div className={styles.mockViewfinder}>
            <span className={`${styles.vfCorner} ${styles.vfTL}`} />
            <span className={`${styles.vfCorner} ${styles.vfTR}`} />
            <span className={`${styles.vfCorner} ${styles.vfBL}`} />
            <span className={`${styles.vfCorner} ${styles.vfBR}`} />

            <svg viewBox="0 0 180 86" className={styles.mockVisionSvg}>
              <polygon
                points="90,10 142,32 130,74 50,74 38,32"
                fill="rgba(20, 184, 166, 0.1)"
                stroke="#14b8a6"
                strokeWidth="1.6"
              />
              <polyline
                points="38,32 90,46 142,32"
                fill="none"
                stroke="#14b8a6"
                strokeWidth="1.1"
                strokeOpacity="0.7"
              />
              <line
                x1="90"
                y1="10"
                x2="90"
                y2="74"
                stroke="#14b8a6"
                strokeWidth="1.1"
                strokeDasharray="3 3"
                strokeOpacity="0.65"
              />
              <circle cx="90" cy="46" r="3" fill="#14b8a6" />
            </svg>
          </div>

          <div className={styles.mockMetricGrid}>
            <div className={styles.mockMetricBox}>
              <span className={styles.mockMetricLabel}>Pattern Match</span>
              <strong className={styles.mockFeatureTitle}>96.4% Score</strong>
              <span className={styles.mockVisionAccent}>Contours Mapped</span>
            </div>
            <div className={styles.mockMetricBox}>
              <span className={styles.mockMetricLabel}>Edge Pipeline</span>
              <strong className={styles.mockFeatureTitle}>Sharp API</strong>
              <span className={styles.mockStateGood}>2048px Ready</span>
            </div>
          </div>
        </div>
      );

    case 'taskflow':
      return (
        <div className={`${styles.mockShell} ${styles.mockTaskFlow}`} aria-hidden="true">
          <div className={styles.mockTopBar}>
            <span className={styles.mockAppName}>TaskFlow Board</span>
            <span className={styles.mockMeta}>Admin · Socket</span>
          </div>

          <div className={styles.mockKanban}>
            <div className={styles.mockCol}>
              <span className={styles.mockColTitle}>In Progress</span>
              <div className={styles.mockKanbanCard}>
                <strong>JWT Rotation</strong>
                <span>Auth API · High</span>
              </div>
              <div className={styles.mockKanbanCard}>
                <strong>RBAC Middleware</strong>
                <span>Roles · Review</span>
              </div>
            </div>

            <div className={styles.mockCol}>
              <span className={styles.mockColTitle}>Completed</span>
              <div className={`${styles.mockKanbanCard} ${styles.mockKanbanDone}`}>
                <strong>Socket Sync</strong>
                <span>Live Events</span>
              </div>
              <div className={`${styles.mockKanbanCard} ${styles.mockKanbanDone}`}>
                <strong>Docker Stack</strong>
                <span>Mongo + API</span>
              </div>
            </div>
          </div>

          <div className={styles.mockBarFooter}>
            <span>Sprint Velocity</span>
            <div className={styles.mockProgressBar}>
              <span style={{ width: '78%' }} />
            </div>
            <strong>78%</strong>
          </div>
        </div>
      );

    case 'chartmaster':
      return (
        <div className={`${styles.mockShell} ${styles.mockChartMaster}`} aria-hidden="true">
          <div className={styles.mockTopBar}>
            <span className={styles.mockAppName}>NVDA · 15m</span>
            <span className={styles.mockGain}>+4.28%</span>
          </div>

          <div className={styles.mockCandleStage}>
            <svg viewBox="0 0 210 88" className={styles.mockCandleSvg}>
              <line x1="0" y1="24" x2="210" y2="24" stroke="currentColor" strokeOpacity="0.1" strokeDasharray="3 3" />
              <line x1="0" y1="54" x2="210" y2="54" stroke="currentColor" strokeOpacity="0.1" strokeDasharray="3 3" />
              {/* Candlesticks */}
              <g>
                <line x1="20" y1="50" x2="20" y2="76" stroke="#ef4444" strokeWidth="1.5" />
                <rect x="16" y="56" width="8" height="14" rx="1.5" fill="#ef4444" />

                <line x1="44" y1="42" x2="44" y2="70" stroke="#22c55e" strokeWidth="1.5" />
                <rect x="40" y="48" width="8" height="16" rx="1.5" fill="#22c55e" />

                <line x1="68" y1="36" x2="68" y2="62" stroke="#22c55e" strokeWidth="1.5" />
                <rect x="64" y="40" width="8" height="16" rx="1.5" fill="#22c55e" />

                <line x1="92" y1="40" x2="92" y2="64" stroke="#ef4444" strokeWidth="1.5" />
                <rect x="88" y="44" width="8" height="12" rx="1.5" fill="#ef4444" />

                <line x1="116" y1="28" x2="116" y2="54" stroke="#22c55e" strokeWidth="1.5" />
                <rect x="112" y="32" width="8" height="16" rx="1.5" fill="#22c55e" />

                <line x1="140" y1="18" x2="140" y2="44" stroke="#22c55e" strokeWidth="1.5" />
                <rect x="136" y="22" width="8" height="16" rx="1.5" fill="#22c55e" />

                <line x1="164" y1="22" x2="164" y2="42" stroke="#ef4444" strokeWidth="1.5" />
                <rect x="160" y="25" width="8" height="10" rx="1.5" fill="#ef4444" />

                <line x1="188" y1="10" x2="188" y2="34" stroke="#22c55e" strokeWidth="1.5" />
                <rect x="184" y="14" width="8" height="15" rx="1.5" fill="#22c55e" />
              </g>
              {/* Moving average curve */}
              <path
                d="M12 64 Q60 52, 108 42 T196 18"
                fill="none"
                stroke="#ffcd42"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <div className={styles.mockSignalRow}>
            <div>
              <span className={styles.mockMetricLabel}>Structure</span>
              <strong>Bullish Breakout</strong>
            </div>
            <div>
              <span className={styles.mockMetricLabel}>Support</span>
              <strong>$184.20</strong>
            </div>
          </div>
        </div>
      );

    case 'n8n':
      return (
        <div className={`${styles.mockShell} ${styles.mockN8n}`} aria-hidden="true">
          <div className={styles.mockTopBar}>
            <span className={styles.mockAppName}>n8n Pipeline</span>
            <span className={styles.mockMeta}>Every 10 min</span>
          </div>

          <div className={styles.mockFlow}>
            {[
              { step: '01', name: 'Schedule Trigger', detail: 'Cron · 10m interval', accent: '#f97316' },
              { step: '02', name: 'WordPress REST', detail: 'GET published posts', accent: '#38bdf8' },
              { step: '03', name: 'Gemini 2.5 AI', detail: 'SEO title, meta & tags', accent: '#ffcd42' },
              { step: '04', name: 'Update Post', detail: 'POST enhanced payload', accent: '#10b981' },
            ].map((node, idx) => (
              <div key={node.step} className={styles.mockFlowGroup}>
                <div className={styles.mockFlowNode}>
                  <span
                    className={styles.mockFlowStep}
                    style={{ color: node.accent }}
                  >
                    {node.step}
                  </span>
                  <div className={styles.mockFlowText}>
                    <strong>{node.name}</strong>
                    <span>{node.detail}</span>
                  </div>
                </div>
                {idx < 3 && <span className={styles.mockFlowWire} />}
              </div>
            ))}
          </div>
        </div>
      );

    case 'alzcare':
    default:
      return (
        <div className={`${styles.mockShell} ${styles.mockAlzCare}`} aria-hidden="true">
          <div className={styles.mockTopBar}>
            <span className={styles.mockAppName}>AlzCare Voice</span>
            <span className={styles.mockMeta}>EN · हिंदी</span>
          </div>

          <div className={styles.mockChatList}>
            <div className={styles.mockBubbleUser}>
              “Where did I keep my morning pills?”
            </div>
            <div className={styles.mockBubbleAi}>
              They are in the blue organizer on your kitchen counter. Would you like me to remind you at 8 PM too?
            </div>
          </div>

          <div className={styles.mockVoiceBar}>
            <div className={styles.mockVoiceBars}>
              {[36, 68, 94, 54, 82, 44, 70, 38].map((h, idx) => (
                <span key={idx} style={{ height: `${h}%` }} />
              ))}
            </div>
            <span className={styles.mockVoiceHint}>Listening · Speech Kit</span>
          </div>
        </div>
      );
  }
}

export default ProjectPreview;
