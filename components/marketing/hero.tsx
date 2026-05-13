"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/typography";

const stagger = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

const item = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.21, 0.47, 0.32, 0.98] } },
};

export function Hero() {
  return (
    <motion.section
      initial="hidden"
      animate="visible"
      variants={stagger}
      className="px-8 lg:px-12 pt-20 lg:pt-28 pb-20 max-w-[1320px] mx-auto"
    >
      <motion.div variants={item}>
        <Eyebrow accent>
          Decision intelligence for industrial capital projects · FEL-1 → FID
        </Eyebrow>
      </motion.div>

      <motion.h1
        variants={item}
        className="font-serif text-[64px] sm:text-[88px] lg:text-[104px] leading-[0.92] tracking-[-0.035em] font-medium text-ink mt-6 max-w-[1100px] text-balance"
      >
        Most capital projects fail
        <br />
        <span className="italic text-accent">before they start.</span>
      </motion.h1>

      <motion.p
        variants={item}
        className="text-[19px] lg:text-[20px] leading-[1.5] text-ink-2 mt-10 max-w-[680px]"
      >
        A structured FEL-1 readiness assessment for your specialty chemicals,
        petrochemicals, or oil &amp; gas project — capex and schedule calibrated
        to Indian execution reality, scored against the AACE Class 5 standard,
        built on 25 years of project development practice.
      </motion.p>

      <motion.p
        variants={item}
        className="font-mono text-[13.5px] text-ink mt-5 max-w-[680px]"
      >
        In under 12 minutes. No documents required to start.
      </motion.p>

      <motion.div variants={item} className="flex flex-wrap items-center gap-4 mt-12">
        <Button size="lg" asChild>
          <Link href="/sign-up">Start your project assessment →</Link>
        </Button>
        <Eyebrow>Free · Corporate email required · 12 min</Eyebrow>
      </motion.div>
    </motion.section>
  );
}
