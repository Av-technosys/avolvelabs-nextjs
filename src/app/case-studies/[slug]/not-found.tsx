import Link from "next/link";

export default function CaseStudyNotFound() {
  return <main id="main-content" className="mx-auto min-h-[60vh] w-[min(1200px,calc(100%-40px))] pb-24 pt-40"><h1 className="font-playfair text-4xl font-bold text-[#0B1425]">Case study not found</h1><p className="mt-5 font-poppins text-[#526174]">This case study is unavailable or has not been published.</p><Link href="/case-studies" className="mt-8 inline-block font-semibold text-[#0A369D] underline">Back to case studies</Link></main>;
}
