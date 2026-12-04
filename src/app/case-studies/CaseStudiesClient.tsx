"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import CaseStudiesHero from "@/components/caseStudiesHero";
import styles from "@/app/pages.module.css";
import { motion } from "framer-motion";

import type { PublicCaseStudySummary } from "@/lib/db/public-case-studies";

export default function CaseStudiesClient({ cards }: { cards: PublicCaseStudySummary[] }) {
  const featured = cards[0];
  const rest = cards.slice(1);

  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <CaseStudiesHero />
      
      <section className="bg-white py-20 md:py-32 relative z-10">
        <div className={styles.container}>
          
          {featured && (
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="group relative mb-32 md:mb-48 block"
          >
            <div className="relative h-[400px] md:h-[600px] w-full overflow-hidden rounded-[24px] md:rounded-[40px] bg-[#f8f9fa]">
              <Image
                src={featured.image}
                alt={featured.title}
                fill
                unoptimized
                className="object-cover transition-transform duration-[1.5s] ease-out group-hover:scale-[1.03]"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-60" />
            </div>

            <div className="relative -mt-24 md:-mt-32 mx-4 md:mx-12 lg:mx-20 bg-white/90 p-8 md:p-12 rounded-[20px] md:rounded-[32px] shadow-[0_20px_60px_rgba(10, 54, 157,0.06)] border border-white backdrop-blur-xl">
              <span className="block font-sans text-[10px] font-bold not-italic leading-[15px] tracking-[2px] text-[#0A369D] uppercase mb-4">
                Featured • {featured.category}
              </span>
              <h2 className="font-sans text-[26px] font-semibold leading-tight tracking-[-.6px] sm:text-[32px] text-[#0B1425] mb-6">
                {featured.title}
              </h2>
              <p className="font-poppins text-[15px] font-normal not-italic leading-[24.375px] tracking-normal text-[#526174] max-w-3xl">
                {featured.description}
              </p>
              {featured.link && (
                <div className="pt-6">
                  <Link
                    href={featured.link}
                    className="inline-flex items-center gap-2 text-[#0a369d] font-semibold text-[15px] hover:text-[#0a2472] transition-colors group/link"
                  >
                    <span className="border-b border-[#0a369d]/40 group-hover/link:border-[#0a369d] transition-colors pb-0.5">
                      Read Full Case Study
                    </span>
                    <ArrowRight size={16} className="transition-transform duration-300 group-hover/link:translate-x-1" />
                  </Link>
                </div>
              )}
            </div>
          </motion.div>

          )}
          {!cards.length && <p className="py-12 text-center font-poppins text-[#526174]">New case studies are on the way. Check back soon.</p>}
          <div className="flex flex-col gap-24 md:gap-40">
            {rest.map((card, index) => {
              const isEven = index % 2 === 0;

              return (
                <motion.div 
                  key={card.id}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                  className={`flex flex-col ${isEven ? 'md:flex-row' : 'md:flex-row-reverse'} gap-10 md:gap-20 items-center group`}
                >
                  <div className="w-full md:w-1/2 relative h-[300px] md:h-[480px] rounded-[20px] md:rounded-[32px] overflow-hidden bg-[#f8f9fa]">
                    <Image
                      src={card.image}
                      alt={card.title}
                      fill
                      unoptimized
                      className="object-cover transition-transform duration-[1.5s] ease-out group-hover:scale-[1.04]"
                    />
                  </div>

                  <div className="w-full md:w-1/2 flex flex-col justify-center">
                    <span className="block font-sans text-[10px] font-bold not-italic leading-[15px] tracking-[2px] text-[#0A369D] uppercase mb-4">
                      {card.category}
                    </span>
                    <h3 className="font-sans text-[26px] font-semibold leading-tight tracking-[-.6px] sm:text-[32px] text-[#0B1425] mb-6">
                      {card.title}
                    </h3>
                    <p className="font-poppins text-[15px] font-normal not-italic leading-[24.375px] tracking-normal text-[#526174]">
                      {card.description}
                    </p>
                    {card.link && (
                      <div className="pt-6">
                        <Link
                          href={card.link}
                          className="inline-flex items-center gap-2 text-[#0a369d] font-semibold text-[15px] hover:text-[#0a2472] transition-colors group/link"
                        >
                          <span className="border-b border-[#0a369d]/40 group-hover/link:border-[#0a369d] transition-colors pb-0.5">
                            Read Full Case Study
                          </span>
                          <ArrowRight size={16} className="transition-transform duration-300 group-hover/link:translate-x-1" />
                        </Link>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>

        </div>
      </section>
    </main>
  );
}
