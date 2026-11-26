"use client";

import { ArrowUpRight, BookOpen, Braces, Compass, Sparkles } from "lucide-react";

const suggestions = [
  {
    icon: Sparkles,
    title: "Explain quantum computing",
    subtitle: "Simply, with an everyday analogy",
    prompt: "Explain quantum computing simply, using an everyday analogy.",
    color: "lavender",
  },
  {
    icon: Braces,
    title: "Write a Python function",
    subtitle: "Turn an idea into clean code",
    prompt: "Write a Python function that removes duplicates from a list while preserving order. Explain how it works.",
    color: "mint",
  },
  {
    icon: Compass,
    title: "Plan a 3-day trip",
    subtitle: "Build an itinerary around my interests",
    prompt: "Help me plan a balanced 3-day trip with sightseeing, great food, and some time to relax. Ask me where I want to go first.",
    color: "peach",
  },
  {
    icon: BookOpen,
    title: "Help me study for exams",
    subtitle: "Make a realistic study plan",
    prompt: "Help me make a realistic study plan for my upcoming exams. Ask me what subjects and dates I need to prepare for.",
    color: "blue",
  },
];

export default function WelcomeScreen({ onSelect, disabled }) {
  return (
    <div className="welcome-screen flex flex-1 flex-col justify-center py-10 sm:py-14">
      <div className="mb-8">
        <div className="mb-5 inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-[10px] font-medium text-[var(--muted)] shadow-sm">
          <Sparkles size={12} className="text-violet-500" />
          A little intelligence, a lot of possibility
        </div>
        <h2 className="max-w-[620px] text-[34px] font-medium leading-[1.15] tracking-[-0.055em] sm:text-[46px]">
          Good ideas start
          <br />
          with a{" "}
          <span className="gradient-text font-semibold">conversation.</span>
        </h2>
        <p className="mt-4 max-w-md text-[13px] leading-6 text-[var(--muted)] sm:text-[14px]">
          Curious about something? Need a hand getting started? I’m here for all of it.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
        {suggestions.map((suggestion) => {
          const Icon = suggestion.icon;
          return (
            <button
              key={suggestion.title}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(suggestion.prompt)}
              className="suggestion-card group text-left"
            >
              <span className={`suggestion-icon suggestion-${suggestion.color}`}>
                <Icon size={17} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12px] font-semibold">
                  {suggestion.title}
                </span>
                <span className="mt-1 block truncate text-[10px] text-[var(--muted)]">
                  {suggestion.subtitle}
                </span>
              </span>
              <ArrowUpRight
                size={15}
                className="shrink-0 text-[var(--muted)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-violet-500"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
