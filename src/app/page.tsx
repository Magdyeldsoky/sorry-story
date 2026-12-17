"use client";

import { AnimatePresence } from "framer-motion";
import { useState } from "react";
import NanoLoveTransition from "@/components/NanoLoveTransition";
import NanoStory from "@/components/NanoStory";

// نص الرسالة والاعتراف فاضي لحد ما نحتاجه تاني
const REAL_INTRO_TEXT = "";

const firstTwoNanoParagraphs = REAL_INTRO_TEXT.split("\n").filter(Boolean);

const remainingNanoParagraphs: string[] = [];

export default function Home() {
  const [step, setStep] = useState<"transition" | "story">("transition");

  return (
    <main className="min-h-screen bg-background text-foreground selection:bg-primary selection:text-primary-foreground">
      <AnimatePresence mode="wait">
        {step === "transition" && (
          <NanoLoveTransition
            key="transition"
            onComplete={() => setStep("story")}
          />
        )}

        {step === "story" && (
          <NanoStory
            key="story"
            firstParagraphs={firstTwoNanoParagraphs}
            remainingParagraphs={remainingNanoParagraphs}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
