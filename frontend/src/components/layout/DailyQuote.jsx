import { useEffect, useState } from "react";
import { Quote, Pause, Play } from "lucide-react";

import { getLocalDate } from "../../utils/formatters";

const quotes = [
  "Small savings today build greater freedom tomorrow.",
  "Every rupee saved brings a goal closer.",
  "Control your spending before it controls you.",
  "Financial freedom begins with daily discipline.",
  "Save with purpose, spend with confidence.",
  "A good budget gives every rupee a direction.",
  "Consistency matters more than perfection.",
  "Your future deserves thoughtful decisions today.",
  "Track your money, transform your habits.",
  "Progress begins with one responsible decision.",
  "Spend on what matters, save for what comes next.",
  "Financial confidence grows through awareness.",
  "Make your money support your dreams.",
  "Plan today for a more peaceful tomorrow.",
  "Build habits that your future self will appreciate.",
  "Every transaction tells part of your financial story.",
  "Small improvements create lasting change.",
  "A clear plan makes financial goals achievable.",
  "Choose intention over impulse.",
  "Saving is a commitment to your future.",
  "Your financial journey begins with awareness.",
  "Focus on progress, not comparison.",
  "A little discipline can make a big difference.",
  "Give your financial goals the attention they deserve.",
  "Spend wisely and celebrate your progress.",
  "A balanced budget creates room for possibilities.",
  "Good decisions today create better opportunities.",
  "Understand your expenses and own your future.",
  "Financial strength is built one habit at a time.",
  "Make every day count toward your goals.",
  "The best investment in your future is a better habit.",
];

function getDailyQuote() {
  const date = getLocalDate();

  const dayNumber = Math.floor(
    Date.parse(`${date}T00:00:00Z`) / 86400000
  );

  return quotes[dayNumber % quotes.length];
}

export default function DailyQuote() {
  const [quote, setQuote] = useState(getDailyQuote);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const refresh = () => setQuote(getDailyQuote());

    const timer = setInterval(refresh, 30000);

    window.addEventListener("focus", refresh);

    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, []);

  return (
    <div className="flex min-w-0 items-center gap-2 border-b border-brand-100 bg-brand-50 px-4 py-2.5 lg:hidden">

      <Quote
        size={17}
        className="shrink-0 text-brand-700"
      />

      <p className="sr-only">
        Daily quotation: {quote}
      </p>

      <div className="min-w-0 flex-1 overflow-hidden">

        <div
          aria-hidden="true"
          className={`daily-quote-track ${
            paused ? "daily-quote-paused" : ""
          }`}
        >
          <span>{quote}</span>
          <span>{quote}</span>
        </div>

      </div>

      <button
        type="button"
        onClick={() => setPaused(!paused)}
        aria-label={
          paused ? "Resume quotation" : "Pause quotation"
        }
        className="shrink-0 rounded-lg p-1.5 text-brand-700 motion-reduce:hidden"
      >
        {paused ? (
          <Play size={14} />
        ) : (
          <Pause size={14} />
        )}
      </button>

    </div>
  );
}