import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { HeroSummaryCard } from "./hero-summary-card";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-border">
      {/* Single, low-opacity radial glow — the only gradient in the hero. */}
      <div className="pointer-events-none absolute inset-0 bg-grain" aria-hidden />

      <Container className="relative grid grid-cols-1 gap-12 py-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-28">
        <div>
          <Reveal>
            <span className="text-label text-accent">Enterprise Context Intelligence</span>
          </Reveal>
          <Reveal delay={0.05}>
            <h1 className="mt-4 text-display-1 text-fg text-balance max-w-[18ch]">
              Understand what happened. Trust why. Continue the work.
            </h1>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-5 text-body-lg text-fg-secondary max-w-[54ch]">
              ECIP reconstructs the operational context behind any task —
              connecting emails, tickets, documents, and decisions into a
              single evidence-backed timeline.
            </p>
          </Reveal>
          <Reveal delay={0.15}>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/dashboard">
                <Button size="lg">
                  Open workspace
                  <ArrowRight className="size-4" strokeWidth={2} />
                </Button>
              </Link>
              <a href="#transformation">
                <Button variant="secondary" size="lg">
                  See how it works
                </Button>
              </a>
            </div>
          </Reveal>
        </div>

        <div className="flex justify-center lg:justify-end">
          <HeroSummaryCard />
        </div>
      </Container>
    </section>
  );
}
