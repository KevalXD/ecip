import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";

export function CtaSection() {
  return (
    <Section className="py-20 lg:py-28">
      <Container className="flex flex-col items-center text-center">
        <Reveal>
          <h2 className="text-display-2 text-fg text-balance max-w-[20ch]">
            Transform enterprise information into intelligence.
          </h2>
        </Reveal>
        <Reveal delay={0.06}>
          <p className="mt-4 text-body-lg text-fg-secondary max-w-[50ch]">
            Start with the business objects and artifacts you already have —
            ECIP builds the context around them.
          </p>
        </Reveal>
        <Reveal delay={0.12}>
          <div className="mt-8">
            <Link href="/dashboard">
              <Button size="lg">
                Open workspace
                <ArrowRight className="size-4" strokeWidth={2} />
              </Button>
            </Link>
          </div>
        </Reveal>
      </Container>
    </Section>
  );
}
