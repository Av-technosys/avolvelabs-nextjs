import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import styles from "@/app/pages.module.css";
import GhostFibers from "@/components/GhostFibers";

import BlogContentFrame from "@/components/blogs/article/BlogContentFrame";
import type { PublicCaseStudy, PublicCaseStudySummary } from "@/lib/db/public-case-studies";

export default function CaseStudyTemplate({ study, otherStudies }: { study: PublicCaseStudy; otherStudies: PublicCaseStudySummary[] }) {
  const { title, category, image, description, customDetails, highlights, content, reviewText, reviewerName, reviewerCompany } = study;
  const highlightRowCount = Math.ceil(highlights.length / 4);
  const highlightsPerRow = Math.floor(highlights.length / Math.max(1, highlightRowCount));
  const extraRows = highlights.length % Math.max(1, highlightRowCount);
  const highlightRows = Array.from({ length: highlightRowCount }, (_, row) => {
    const size = highlightsPerRow + (row < extraRows ? 1 : 0);
    const start = row * highlightsPerRow + Math.min(row, extraRows);
    return highlights.slice(start, start + size);
  });
  const highlightSpans = ["", "lg:col-span-12", "lg:col-span-6", "lg:col-span-4", "lg:col-span-3"];

  return (
    <main id="main-content" tabIndex={-1} className="min-h-dvh bg-white font-sans text-[#09111f] outline-none">
      
      <section className="relative overflow-hidden bg-gradient-to-b from-[#e6efff]/50 via-[#f0f8ff]/30 to-white pb-8 pt-32 md:pb-10 md:pt-40">
        <div className="absolute inset-0 pointer-events-none opacity-40">
          <GhostFibers
            lightMode
            lineColor="#9bb1e8"
            glowColor="#dce9ff"
            speed={0.05}
            scale={1.4}
            rotation={10}
            layers={5}
            dpr={1}
            fps={30}
          />
        </div>

        <div className={`${styles.container} relative z-10`}>
          <Link
            href="/case-studies"
            className="inline-flex items-center gap-2 text-[#0a369d] font-semibold text-[15px] hover:text-[#0a2472] transition-colors group/link mb-8 w-fit"
          >
            <ArrowLeft size={16} className="transition-transform duration-300 group-hover/link:-translate-x-1" />
            <span className="border-b border-[#0a369d]/40 group-hover/link:border-[#0a369d] transition-colors pb-0.5">
              Back to Case Studies
            </span>
          </Link>

          <span className="block font-sans text-[10px] font-bold not-italic leading-[15px] tracking-[2px] text-[#0A369D] uppercase mb-4">
            {category} • Case Study
          </span>

          <h1 className="mb-8 max-w-5xl break-words text-[28px] font-semibold leading-tight tracking-[-.6px] text-[#0B1425] sm:text-[36px]">
            {title}
          </h1>

          {customDetails.length > 0 && <dl className="grid w-full grid-cols-1 gap-y-6 rounded-[20px] bg-white/90 px-4 py-6 shadow-[0_15px_40px_rgba(10,54,157,0.06)] ring-1 ring-slate-200/80 sm:grid-cols-2 sm:px-6 sm:py-7 lg:grid-cols-12">
            {customDetails.map((detail, index) => {
              const startsRow = index === 0 || (customDetails.length >= 5 && index === 3);
              const divider = startsRow ? "lg:before:hidden" : "lg:before:block";
              const span = customDetails.length === 1 ? "lg:col-span-12" : customDetails.length === 2 ? "lg:col-span-6" : customDetails.length === 4 ? "lg:col-span-3" : customDetails.length === 5 && index >= 3 ? "lg:col-span-6" : "lg:col-span-4";
              return <div key={index} className={`relative min-w-0 px-4 text-center before:absolute before:left-0 before:top-1/2 before:hidden before:h-10 before:w-px before:-translate-y-1/2 before:bg-[#0a369d]/20 ${index % 2 === 0 ? "sm:before:hidden" : "sm:before:block"} ${customDetails.length % 2 === 1 && index === customDetails.length - 1 ? "sm:col-span-2" : ""} ${span} ${divider}`}>
                <dt className="mb-2 break-words text-[10px] font-semibold uppercase leading-4 tracking-[1.5px] text-[#0a369d]">{detail.label}</dt>
                <dd className="whitespace-pre-wrap break-words font-poppins text-[14px] font-medium leading-6 text-[#0B1425]">{detail.value}</dd>
              </div>;
            })}
          </dl>}


        </div>
      </section>

      <section className="bg-white pb-10 pt-6 md:pb-12 md:pt-8">
        <div className={styles.container}>
          <div className="mb-8 border-b border-slate-200 pb-8">
            <p className="font-poppins text-[15px] font-normal leading-7 text-[#526174]">
              {description}
            </p>
          </div>

          <div className="relative mb-10 aspect-[16/9] max-h-[600px] w-full overflow-hidden rounded-2xl bg-[#f8f9fa] sm:mb-12 md:rounded-3xl">
            <Image
              src={image}
              alt={title}
              fill
              unoptimized
              className="object-cover"
              priority
            />
          </div>

        </div>
      </section>

      {highlights.length > 0 && <section aria-labelledby="case-study-highlights" className="bg-[#F0F8FF] py-12 text-[#0B1425] md:py-16">
        <div className={styles.container}>
          <h2 id="case-study-highlights" className="mb-8 text-[28px] font-medium leading-tight tracking-[-.6px] sm:mb-10 sm:text-[36px]">Highlights</h2>
          <div className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-12 lg:gap-x-10">
            {highlightRows.flatMap((row, rowIndex) => row.map((highlight, index) => {
              const itemIndex = rowIndex * highlightsPerRow + Math.min(rowIndex, extraRows) + index;
              const spansTablet = highlights.length % 2 === 1 && itemIndex === highlights.length - 1;
              return <div key={`${rowIndex}-${index}`} className={`row-span-2 grid min-w-0 grid-rows-subgrid gap-y-4 pb-8 ${spansTablet ? "sm:col-span-12" : "sm:col-span-6"} ${highlightSpans[row.length]}`}>
                <h3 className="break-words text-[22px] font-medium leading-[1.3] tracking-[-.3px] text-[#0a369d] sm:text-[24px]">{highlight.topic}</h3>
                <p className="max-w-prose whitespace-pre-wrap break-words font-poppins text-[14px] leading-6 text-[#526174]">{highlight.text}</p>
              </div>;
            }))}
          </div>
        </div>
      </section>}

      <section className="bg-white py-12 md:py-16">
        <div className={styles.container}>
          <BlogContentFrame html={content} />
          {reviewText?.trim() && reviewerName?.trim() && reviewerCompany?.trim() && <figure aria-labelledby="case-study-review-heading" className="mt-12 rounded-2xl bg-[#F0F8FF] p-6 sm:p-10">
            <h2 id="case-study-review-heading" className="mb-5 text-[10px] font-semibold uppercase leading-5 tracking-[1.5px] text-[#0a369d]">Client review</h2>
            <blockquote className="max-w-4xl whitespace-pre-wrap break-words text-xl font-medium leading-relaxed tracking-[-.3px] text-[#0B1425] sm:text-2xl"><p>&ldquo;{reviewText}&rdquo;</p></blockquote>
            <figcaption className="mt-6"><p className="break-words text-sm font-semibold text-[#0B1425]">{reviewerName}</p><p className="mt-1 break-words font-poppins text-[13px] leading-6 text-[#526174]">{reviewerCompany}</p></figcaption>
          </figure>}
        </div>
      </section>

      {otherStudies.length > 0 && <section aria-labelledby="other-case-studies" className="border-t border-[#0a369d]/10 bg-[#F0F8FF]/50 py-16 md:py-24">
        <div className={styles.container}>
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <h2 id="other-case-studies" className="text-[26px] font-semibold leading-tight tracking-[-.6px] sm:text-[32px]">Other case studies</h2>
            <Link href="/case-studies" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#0a369d] hover:underline">All case studies<ArrowUpRight size={17} aria-hidden="true" /></Link>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {otherStudies.map(other => <article key={other.id} className="group flex min-w-0 flex-col overflow-hidden rounded-[20px] border border-[#0a369d]/10 bg-white">
              <Link href={other.link} tabIndex={-1} aria-hidden="true" className="relative block aspect-[16/10] overflow-hidden bg-[#F0F8FF]">
                <Image src={other.image} alt="" fill unoptimized sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw" className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.03]" />
              </Link>
              <div className="flex flex-1 flex-col p-6">
                <p className="text-[10px] font-bold uppercase leading-5 tracking-[1.5px] text-[#0a369d]">{other.category}</p>
                <h3 className="mt-3 text-xl font-semibold leading-snug tracking-[-.4px]"><Link href={other.link} className="break-words transition-colors hover:text-[#0a369d]">{other.title}</Link></h3>
                <p className="mb-6 mt-3 line-clamp-3 font-poppins text-[15px] leading-7 text-[#526174]">{other.description}</p>
                <Link href={other.link} aria-label={`Read ${other.title}`} className="mt-auto inline-flex min-h-11 items-center gap-2 border-t border-[#0a369d]/10 pt-4 text-sm font-semibold text-[#0a369d] hover:underline">Read case study<ArrowUpRight size={16} aria-hidden="true" /></Link>
              </div>
            </article>)}
          </div>
        </div>
      </section>}

    </main>
  );
}
