"use client";

import { MessageSquare, Star, CheckCircle, AlertTriangle, Lightbulb } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/src/components/auth-provider";
import { Modal, InlineAlert, Spinner } from "@/src/components/ui";
import { api, getErrorMessage } from "@/src/lib/api";

interface FeedbackModalProps {
  open: boolean;
  onClose: () => void;
}

export function FeedbackModal({ open, onClose }: FeedbackModalProps) {
  const { user, token } = useAuth();
  const [type, setType] = useState<"REVIEW" | "COMPLAINT" | "FEATURE_REQUEST">("REVIEW");
  const [rating, setRating] = useState(5);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await api.submitFeedback(
        {
          type,
          rating,
          subject: subject.trim(),
          message: message.trim(),
          guestName: !user ? guestName.trim() : undefined,
          guestEmail: !user ? guestEmail.trim() : undefined,
        },
        token,
      );

      setSuccess(true);
      setSubject("");
      setMessage("");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setSuccess(false);
    setError("");
    onClose();
  }

  return (
    <Modal
      open={open}
      title="💬 Feedback & Complaints"
      onClose={handleReset}
      actions={
        <button type="button" className="button button-secondary" onClick={handleReset}>
          {success ? "Close" : "Cancel"}
        </button>
      }
    >
      {success ? (
        <div style={{ textAlign: "center", padding: "1.5rem 0" }}>
          <CheckCircle size={48} style={{ color: "var(--success)", marginBottom: "0.75rem" }} />
          <h3 style={{ fontSize: "1.25rem", margin: "0 0 0.4rem" }}>Thank You for Your Feedback!</h3>
          <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", margin: 0 }}>
            Your submission has been sent directly to the System Admin team. We appreciate your input!
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: "grid", gap: "1rem" }}>
          {error && <InlineAlert>{error}</InlineAlert>}

          {/* Feedback Type Selection */}
          <div>
            <label className="field-label" style={{ marginBottom: "0.5rem" }}>
              What would you like to submit?
            </label>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "0.5rem" }}>
              <button
                type="button"
                className={`card-select ${type === "REVIEW" ? "selected" : ""}`}
                style={{
                  padding: "0.6rem 0.4rem",
                  textAlign: "center",
                  border: type === "REVIEW" ? "2px solid var(--primary)" : "1px solid var(--border)",
                  borderRadius: "0.5rem",
                  background: "var(--surface)",
                  cursor: "pointer",
                }}
                onClick={() => setType("REVIEW")}
              >
                <Star size={18} style={{ color: "#f59e0b", marginBottom: "0.2rem" }} />
                <span style={{ display: "block", fontSize: "0.8rem", fontWeight: 700 }}>Review</span>
              </button>

              <button
                type="button"
                className={`card-select ${type === "COMPLAINT" ? "selected" : ""}`}
                style={{
                  padding: "0.6rem 0.4rem",
                  textAlign: "center",
                  border: type === "COMPLAINT" ? "2px solid var(--danger)" : "1px solid var(--border)",
                  borderRadius: "0.5rem",
                  background: "var(--surface)",
                  cursor: "pointer",
                }}
                onClick={() => setType("COMPLAINT")}
              >
                <AlertTriangle size={18} style={{ color: "var(--danger)", marginBottom: "0.2rem" }} />
                <span style={{ display: "block", fontSize: "0.8rem", fontWeight: 700 }}>Complaint</span>
              </button>

              <button
                type="button"
                className={`card-select ${type === "FEATURE_REQUEST" ? "selected" : ""}`}
                style={{
                  padding: "0.6rem 0.4rem",
                  textAlign: "center",
                  border: type === "FEATURE_REQUEST" ? "2px solid var(--success)" : "1px solid var(--border)",
                  borderRadius: "0.5rem",
                  background: "var(--surface)",
                  cursor: "pointer",
                }}
                onClick={() => setType("FEATURE_REQUEST")}
              >
                <Lightbulb size={18} style={{ color: "var(--success)", marginBottom: "0.2rem" }} />
                <span style={{ display: "block", fontSize: "0.8rem", fontWeight: 700 }}>Idea / Feature</span>
              </button>
            </div>
          </div>

          {/* Star Rating for Reviews */}
          {type === "REVIEW" && (
            <div>
              <label className="field-label" style={{ marginBottom: "0.3rem" }}>
                Rating
              </label>
              <div style={{ display: "flex", gap: "0.4rem" }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    style={{ background: "none", border: 0, cursor: "pointer", padding: "2px" }}
                    onClick={() => setRating(star)}
                  >
                    <Star
                      size={24}
                      style={{
                        color: star <= rating ? "#f59e0b" : "var(--border)",
                        fill: star <= rating ? "#f59e0b" : "none",
                      }}
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          {!user && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
              <label className="field-label">
                Your Name
                <input
                  type="text"
                  className="input"
                  placeholder="Optional name"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                />
              </label>
              <label className="field-label">
                Your Email
                <input
                  type="email"
                  className="input"
                  placeholder="you@example.com"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                />
              </label>
            </div>
          )}

          <label className="field-label">
            Subject
            <input
              type="text"
              className="input"
              placeholder={type === "COMPLAINT" ? "Brief issue title..." : "Summary of your feedback..."}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
              maxLength={120}
            />
          </label>

          <label className="field-label">
            Message / Details
            <textarea
              className="input"
              rows={4}
              placeholder={
                type === "COMPLAINT"
                  ? "Describe what happened or what problem you encountered..."
                  : "Tell us what you love or what we can improve..."
              }
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
              maxLength={2000}
              style={{ resize: "vertical" }}
            />
          </label>

          <button
            type="submit"
            className="button button-primary button-large"
            disabled={loading || !subject.trim() || !message.trim()}
            style={{ width: "100%", marginTop: "0.5rem" }}
          >
            {loading ? <Spinner size="small" /> : <MessageSquare size={18} />} Send Feedback to Admin
          </button>
        </form>
      )}
    </Modal>
  );
}
