"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Star, Gift, Check, Copy, X, Sparkles, Heart } from "lucide-react";
import { cn } from "@/lib/utils";

interface SurveyQuestion {
  id: string;
  question: string;
  type: string;
}

interface SurveyModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderId: string;
  onCompleted?: (discountCode: string) => void;
}

export function SurveyModal({
  isOpen,
  onClose,
  orderId,
  onCompleted,
}: SurveyModalProps) {
  const [survey, setSurvey] = useState<{ id: string; title: string; questions: SurveyQuestion[] } | null>(null);
  const [answers, setAnswers] = useState<Record<string, { rating?: number; text?: string }>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [discountCode, setDiscountCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load survey questions
  useEffect(() => {
    if (!isOpen) return;

    const fetchSurvey = async () => {
      try {
        setIsLoading(true);
        const res = await fetch("/api/surveys/active");
        const json = await res.json();
        if (json.data) {
          setSurvey(json.data);
          // Initialize answer defaults
          const initial: Record<string, { rating?: number; text?: string }> = {};
          json.data.questions.forEach((q: SurveyQuestion) => {
            initial[q.id] = q.type === "rating" ? { rating: 5 } : { text: "" };
          });
          setAnswers(initial);
        }
      } catch (e) {
        setError("Unable to load survey. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchSurvey();
  }, [isOpen]);

  if (!isOpen) return null;

  const handleRatingChange = (questionId: string, rating: number) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: { ...prev[questionId], rating },
    }));
  };

  const handleTextChange = (questionId: string, text: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: { ...prev[questionId], text },
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const formattedResponses = Object.entries(answers).map(([questionId, ans]) => ({
      questionId,
      rating: ans.rating,
      answerText: ans.text || undefined,
    }));

    try {
      const res = await fetch("/api/surveys/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId,
          surveyId: survey?.id,
          responses: formattedResponses,
        }),
      });

      const json = await res.json();

      if (!res.ok || json.error) {
        throw new Error(json.error || "Failed to submit survey");
      }

      const code = json.data.discountCode;
      setDiscountCode(code);
      if (onCompleted) {
        onCompleted(code);
      }
    } catch (err: any) {
      setError(err.message || "Failed to submit feedback.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyToClipboard = () => {
    if (!discountCode) return;
    navigator.clipboard.writeText(discountCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-md rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-2xl p-6 sm:p-7 space-y-5">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[var(--border-default)]/60 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-[var(--accent-gold)]/10 text-[var(--accent-gold)] border border-[var(--accent-gold)]/20">
              <Gift className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                {discountCode ? "Your Reward is Ready!" : "Guest Experience Survey"}
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                {discountCode ? "Enjoy a 15% discount on your next visit" : "Give feedback & unlock a 15% discount voucher"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-[var(--text-muted)] hover:text-[var(--text-primary)] p-1.5 rounded-lg hover:bg-[var(--bg-glass)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success / Voucher State */}
        {discountCode ? (
          <div className="text-center py-4 space-y-5">
            <div className="w-16 h-16 rounded-full bg-[var(--state-success)]/15 border border-[var(--state-success)]/30 text-[var(--state-success)] flex items-center justify-center mx-auto">
              <Sparkles className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <h3 className="text-lg font-extrabold text-[var(--text-primary)]">
                Thank You for Dining With Us!
              </h3>
              <p className="text-xs text-[var(--text-muted)] max-w-xs mx-auto">
                Your feedback helps us continuously improve our culinary craft and guest experience.
              </p>
            </div>

            {/* Voucher Box */}
            <div className="p-4 rounded-2xl bg-[var(--bg-base)] border border-[var(--accent-gold)]/40 text-center space-y-2">
              <span className="text-[10px] uppercase font-bold text-[var(--accent-gold)] tracking-widest block">
                Exclusive Promo Voucher
              </span>
              <div className="font-mono font-extrabold text-xl text-[var(--text-primary)] tracking-wider">
                {discountCode}
              </div>
              <button
                type="button"
                onClick={copyToClipboard}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-gold)]/10 hover:bg-[var(--accent-gold)]/20 text-xs font-semibold text-[var(--accent-gold)] transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Copied to Clipboard!" : "Copy Voucher Code"}</span>
              </button>
            </div>

            <Button
              className="w-full h-11 text-xs font-bold"
              onClick={onClose}
            >
              Done & Return to Menu
            </Button>
          </div>
        ) : (
          /* Survey Form State */
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs">
                {error}
              </div>
            )}

            {isLoading ? (
              <div className="py-12 text-center text-xs text-[var(--text-muted)]">
                Loading feedback questions...
              </div>
            ) : (
              <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-1">
                {survey?.questions.map((q, idx) => (
                  <div
                    key={q.id}
                    className="p-3.5 rounded-xl bg-[var(--bg-base)] border border-[var(--border-default)] space-y-2"
                  >
                    <label className="text-xs font-semibold text-[var(--text-primary)] block">
                      {idx + 1}. {q.question}
                    </label>

                    {q.type === "rating" ? (
                      <div className="flex items-center gap-2 pt-1">
                        {[1, 2, 3, 4, 5].map((star) => {
                          const currentRating = answers[q.id]?.rating || 5;
                          const isFilled = star <= currentRating;
                          return (
                            <button
                              type="button"
                              key={star}
                              onClick={() => handleRatingChange(q.id, star)}
                              className="p-1 text-[var(--text-muted)] hover:scale-110 transition-transform"
                            >
                              <Star
                                className={cn(
                                  "w-6 h-6",
                                  isFilled
                                    ? "fill-[var(--accent-gold)] text-[var(--accent-gold)] drop-shadow-[0_0_8px_rgba(255,215,0,0.3)]"
                                    : "text-[var(--text-muted)] opacity-40"
                                )}
                              />
                            </button>
                          );
                        })}
                        <span className="ml-2 text-xs font-mono font-bold text-[var(--accent-gold)]">
                          {answers[q.id]?.rating || 5}/5
                        </span>
                      </div>
                    ) : (
                      <textarea
                        rows={2}
                        value={answers[q.id]?.text || ""}
                        onChange={(e) => handleTextChange(q.id, e.target.value)}
                        placeholder="Tell us what you liked or how we can improve..."
                        className="w-full p-2.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
                      />
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Footer Actions */}
            <div className="flex items-center justify-between pt-3 border-t border-[var(--border-default)] gap-3">
              <Button
                type="button"
                variant="ghost"
                onClick={onClose}
                className="h-10 px-4 text-xs text-[var(--text-muted)]"
              >
                Skip For Now
              </Button>

              <Button
                type="submit"
                disabled={isSubmitting || isLoading}
                className="h-10 px-5 text-xs font-bold"
              >
                {isSubmitting ? "Submitting..." : "Submit & Get 15% Off"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
