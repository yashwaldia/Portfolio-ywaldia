import { useState } from 'react';
import { motion } from 'framer-motion';
import { FiMail, FiLinkedin, FiGithub, FiMapPin, FiCheckCircle, FiAlertCircle, FiInfo } from 'react-icons/fi';
import SectionHeader from '../../shared/SectionHeader/SectionHeader';
import Button from '../../shared/Button/Button';
import styles from './Contact.module.css';

const CONTACT_EMAIL = 'ywaldia@gmail.com';
const FORMSUBMIT_TOKEN = '74d7103ed767c41ad963cd05f149edd6';
const FORMSUBMIT_ENDPOINT =
  import.meta.env.VITE_FORMSUBMIT_ENDPOINT || `https://formsubmit.co/ajax/${FORMSUBMIT_TOKEN}`;

const INITIAL_FORM = {
  name: '',
  email: '',
  subject: '',
  message: '',
  _honey: '',
};

const INFO = [
  { icon: <FiMail size={18} />,     label: 'Email',    value: CONTACT_EMAIL,                         href: `mailto:${CONTACT_EMAIL}` },
  { icon: <FiLinkedin size={18} />, label: 'LinkedIn', value: 'linkedin.com/in/yashwaldia',           href: 'https://linkedin.com/in/yashwaldia' },
  { icon: <FiGithub size={18} />,   label: 'GitHub',   value: 'github.com/yashwaldia',                href: 'https://github.com/yashwaldia' },
  { icon: <FiMapPin size={18} />,   label: 'Location', value: 'Greater Noida, Uttar Pradesh, India',  href: null },
];

function Contact() {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [status, setStatus] = useState('idle'); // 'idle' | 'loading' | 'success' | 'activation' | 'error'
  const [feedback, setFeedback] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (status !== 'idle' && status !== 'loading') {
      setStatus('idle');
      setFeedback('');
    }
  };

  const buildMailtoHref = () => {
    const subject = encodeURIComponent(formData.subject.trim() || 'Portfolio Inquiry');
    const body = encodeURIComponent(
      `Hi Yash,\n\n${formData.message.trim()}\n\n— ${formData.name.trim()}${formData.email.trim() ? ` (${formData.email.trim()})` : ''}`
    );
    return `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Silently ignore bot submissions that fill the hidden honeypot field
    if (formData._honey) {
      setStatus('success');
      setFeedback("Message sent! I'll get back to you within 24 hours.");
      setFormData(INITIAL_FORM);
      return;
    }

    const name = formData.name.trim();
    const email = formData.email.trim();
    const subject = formData.subject.trim();
    const message = formData.message.trim();

    if (!name || !email || !subject || !message) {
      setStatus('error');
      setFeedback('Please fill in all required fields before sending.');
      return;
    }

    setStatus('loading');
    setFeedback('');

    try {
      const response = await fetch(FORMSUBMIT_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          subject,
          message,
          _replyto: email,
          _subject: `[Portfolio] ${subject}`,
          _template: 'table',
          _captcha: 'false',
          _honey: '',
        }),
      });

      const data = await response.json().catch(() => ({}));
      const isSuccess = response.ok && String(data.success).toLowerCase() === 'true';

      if (isSuccess) {
        setStatus('success');
        setFeedback("Message sent! Thanks for reaching out — I'll reply soon.");
        setFormData(INITIAL_FORM);
        return;
      }

      const msg = typeof data.message === 'string' ? data.message : '';
      if (msg.toLowerCase().includes('activat')) {
        setStatus('activation');
        setFeedback(
          `One-time setup needed: FormSubmit just sent an activation link to ${CONTACT_EMAIL}. Click "Activate Form" in that email once, and all messages will deliver straight to your inbox.`
        );
        return;
      }

      setStatus('error');
      setFeedback(msg || 'Could not send your message right now.');
    } catch {
      setStatus('error');
      setFeedback('Network error while sending your message.');
    }
  };

  return (
    <section className={`${styles.contact} section`} id="contact">
      <div className="container">
        <SectionHeader title="Contact Me" subtitle="Get In Touch" />

        <div className={styles.grid}>
          {/* Info panel */}
          <motion.div
            className={styles.info}
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h3 className={styles.infoTitle}>Let's work together</h3>
            <p className={styles.infoDesc}>
              I'm open to full-time roles and freelance opportunities.
              Drop me a message and I'll get back within 24 hours.
            </p>

            <ul className={styles.infoList}>
              {INFO.map(({ icon, label, value, href }) => (
                <li key={label} className={styles.infoItem}>
                  <span className={styles.infoIcon}>{icon}</span>
                  <div>
                    <span className={styles.infoLabel}>{label}</span>
                    {href
                      ? <a href={href} target={href.startsWith('mailto:') ? undefined : '_blank'} rel={href.startsWith('mailto:') ? undefined : 'noopener noreferrer'} className={styles.infoValue}>{value}</a>
                      : <span className={styles.infoValue}>{value}</span>
                    }
                  </div>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Form */}
          <motion.form
            className={styles.form}
            onSubmit={handleSubmit}
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            {/* Hidden honeypot field for spam protection */}
            <input
              type="text"
              name="_honey"
              value={formData._honey}
              onChange={handleChange}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className={styles.honeypot}
            />

            <div className={styles.row}>
              <div className={styles.field}>
                <label htmlFor="contact-name" className={styles.label}>Name</label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Your name"
                  className={styles.input}
                />
              </div>
              <div className={styles.field}>
                <label htmlFor="contact-email" className={styles.label}>Email</label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="your@email.com"
                  className={styles.input}
                />
              </div>
            </div>
            <div className={styles.field}>
              <label htmlFor="contact-subject" className={styles.label}>Subject</label>
              <input
                id="contact-subject"
                name="subject"
                type="text"
                required
                value={formData.subject}
                onChange={handleChange}
                placeholder="Project / Opportunity"
                className={styles.input}
              />
            </div>
            <div className={styles.field}>
              <label htmlFor="contact-message" className={styles.label}>Message</label>
              <textarea
                id="contact-message"
                name="message"
                rows="5"
                required
                value={formData.message}
                onChange={handleChange}
                placeholder="Tell me about your project..."
                className={styles.textarea}
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={status === 'loading'}
              className={styles.submit}
            >
              {status === 'loading' ? 'Sending…' : 'Send Message'}
            </Button>

            {status === 'success' && (
              <p role="status" aria-live="polite" className={styles.msgSuccess}>
                <FiCheckCircle size={16} className={styles.msgIcon} />
                <span>{feedback}</span>
              </p>
            )}

            {status === 'activation' && (
              <p role="status" aria-live="polite" className={styles.msgInfo}>
                <FiInfo size={16} className={styles.msgIcon} />
                <span>{feedback}</span>
              </p>
            )}

            {status === 'error' && (
              <p role="alert" className={styles.msgError}>
                <FiAlertCircle size={16} className={styles.msgIcon} />
                <span>
                  {feedback}{' '}
                  <a href={buildMailtoHref()} className={styles.fallbackLink}>
                    Send via your email app instead
                  </a>
                </span>
              </p>
            )}
          </motion.form>
        </div>
      </div>
    </section>
  );
}

export default Contact;
