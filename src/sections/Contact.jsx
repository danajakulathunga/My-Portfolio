import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import emailjs from "@emailjs/browser";
import {
  FaCheckCircle,
  FaCode,
  FaEnvelope,
  FaMapMarkerAlt,
  FaPaperPlane,
  FaTimes,
} from "react-icons/fa";
import { useSectionAnimation } from "../hooks/useSectionAnimation";

function Contact() {
  const { ref: sectionRef, animateClass } = useSectionAnimation({
    threshold: 0.15,
    rootMargin: "0px",
  });
  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [isClosingToast, setIsClosingToast] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const toastTimersRef = useRef({ hide: null, remove: null });

  const clearToastTimers = () => {
    if (toastTimersRef.current.hide) {
      window.clearTimeout(toastTimersRef.current.hide);
      toastTimersRef.current.hide = null;
    }
    if (toastTimersRef.current.remove) {
      window.clearTimeout(toastTimersRef.current.remove);
      toastTimersRef.current.remove = null;
    }
  };

  const dismissToast = () => {
    clearToastTimers();
    setIsClosingToast(true);
    toastTimersRef.current.remove = window.setTimeout(() => {
      setSubmitted(false);
      setIsClosingToast(false);
    }, 360);
  };

  const showSuccessToast = () => {
    clearToastTimers();
    setIsClosingToast(false);
    setSubmitted(true);
    toastTimersRef.current.hide = window.setTimeout(() => {
      setIsClosingToast(true);
      toastTimersRef.current.remove = window.setTimeout(() => {
        setSubmitted(false);
        setIsClosingToast(false);
      }, 360);
    }, 5000);
  };

  useEffect(() => () => clearToastTimers(), []);

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = "Name is required.";
    if (!form.email.trim()) {
      newErrors.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = "Enter a valid email address.";
    }
    if (!form.message.trim()) newErrors.message = "Message is required.";
    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setSendError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

    if (!serviceId || !templateId || !publicKey) {
      setSendError(
        "Email is not configured. Please set VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_TEMPLATE_ID, and VITE_EMAILJS_PUBLIC_KEY.",
      );
      return;
    }

    setSending(true);
    setSendError("");

    try {
      await emailjs.send(
        serviceId,
        templateId,
        {
          from_name: form.name,
          reply_to: form.email,
          to_email: "danajakulathunga3@gmail.com",
          message: form.message,
        },
        publicKey,
      );

      showSuccessToast();
      setForm({ name: "", email: "", message: "" });
    } catch (err) {
      const detail = err?.text || err?.message || "Unknown error";
      setSendError(
        "Unable to send right now. Please verify your EmailJS service/template/public key and template fields (from_name, reply_to, to_email, message).",
      );
      console.error("Email send error", detail);
    } finally {
      setSending(false);
    }
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      className={`section contact-section ${animateClass}`}
    >
      <div className="container contact-container">
        <div className="section-header">
          <h2 className="section-title">
            Start a <span className="section-title-accent">Conversation</span>
          </h2>
          <p className="section-subtitle">
            Have a project in mind or just want to say hello? Send a message
            using the form below.
          </p>
        </div>

        <div className="contact-shell">
          {/* Left Studio Info Panel */}
          <aside id="contact-info-card" className="contact-info-panel">
            <h3 className="contact-info-heading">
              Let&apos;s build something impactful together.
            </h3>
            <p className="contact-info-copy">
              Whether you need a custom full-stack web application, mobile app,
              or clean UI/UX design, feel free to reach out directly.
            </p>

            <div className="contact-detail-list">
              <a
                href="mailto:danajakulathunga3@gmail.com"
                className="contact-detail-item"
              >
                <span className="contact-detail-icon" aria-hidden="true">
                  <FaEnvelope />
                </span>
                <div>
                  <span className="contact-detail-label">Direct Email</span>
                  <span className="contact-detail-value">
                    danajakulathunga3@gmail.com
                  </span>
                </div>
              </a>

              <div className="contact-detail-item">
                <span
                  className="contact-detail-icon contact-detail-icon--blue"
                  aria-hidden="true"
                >
                  <FaMapMarkerAlt />
                </span>
                <div>
                  <span className="contact-detail-label">Location</span>
                  <span className="contact-detail-value">Sri Lanka</span>
                </div>
              </div>

              <div className="contact-detail-item">
                <span
                  className="contact-detail-icon contact-detail-icon--gold"
                  aria-hidden="true"
                >
                  <FaCode />
                </span>
                <div>
                  <span className="contact-detail-label">Specialties</span>
                  <span className="contact-detail-value">
                    MERN · Next.js · Flutter · UI/UX
                  </span>
                </div>
              </div>
            </div>
          </aside>

          {/* Right Interactive Form Panel */}
          <form
            id="contact-form-card"
            className="contact-form"
            onSubmit={handleSubmit}
            noValidate
          >
            <div className="form-field">
              <label htmlFor="name">Name</label>
              <input
                id="name"
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                placeholder="Your name"
              />
              {errors.name && <p className="field-error">{errors.name}</p>}
            </div>

            <div className="form-field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
              />
              {errors.email && <p className="field-error">{errors.email}</p>}
            </div>

            <div className="form-field form-field--full">
              <label htmlFor="message">Message</label>
              <textarea
                id="message"
                name="message"
                rows={5}
                value={form.message}
                onChange={handleChange}
                placeholder="Tell me about your project or idea..."
              />
              {errors.message && (
                <p className="field-error">{errors.message}</p>
              )}
            </div>

            <div className="contact-form-footer">
              <button
                type="submit"
                className="btn btn-primary contact-submit-btn"
                disabled={sending}
              >
                <FaPaperPlane aria-hidden="true" />
                <span>{sending ? "Sending..." : "Send Message"}</span>
              </button>
            </div>

            {sendError && (
              <p className="field-error contact-feedback">{sendError}</p>
            )}
          </form>
        </div>
      </div>

      {submitted &&
        !sendError &&
        createPortal(
          <div
            className={`contact-top-toast${isClosingToast ? " is-closing" : ""}`}
            role="status"
            aria-live="polite"
          >
            <span className="contact-success-icon" aria-hidden="true">
              <FaCheckCircle />
            </span>
            <p className="form-success contact-success-text">
              Message sent! I will get back to you soon.
            </p>
            <button
              type="button"
              className="contact-toast-close"
              onClick={dismissToast}
              aria-label="Dismiss notification"
            >
              <FaTimes aria-hidden="true" />
            </button>
            <span className="contact-toast-progress" aria-hidden="true" />
          </div>,
          document.body,
        )}
    </section>
  );
}

export default Contact;
