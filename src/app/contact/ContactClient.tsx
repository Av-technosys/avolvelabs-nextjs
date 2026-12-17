"use client";

import React from "react";
import {
  IconPhone,
  IconMail,
  IconMapPin,
} from "@tabler/icons-react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import ContactForm from "./ContactForm";
import styles from "@/app/pages.module.css";

const offices = [
  ["Jaipur", "Rajasthan, India", "INDIA", "/images/talk1.png"],
  [
    "Frisco",
    "Texas (Dallas Fort Worth Area), U.S.A.",
    "UNITED STATES",
    "/images/talk2.png",
  ],
  ["Worcester", "United Kingdom", "UNITED KINGDOM", "/images/talk3.png"],
] as const;

const contactItems = [
  {
    icon: <IconMapPin size={22} className="text-[#0a369d]" />,
    content: (
      <>
        <p className="text-[17px] font-[760] text-[#09111f]">Avolvelabs Pvt. Ltd.</p>
        <p className="mt-1 text-[14.5px] leading-relaxed text-[#526174]">
          Jaipur, Rajasthan, India
        </p>
      </>
    ),
  },
  {
    icon: <IconPhone size={22} className="text-[#0a369d]" />,
    href: "tel:+917877727352",
    content: <p className="text-[16px] font-[500] text-[#526174]">+91-7877727352</p>,
  },
  {
    icon: <IconMail size={22} className="text-[#0a369d]" />,
    href: "https://mail.google.com/mail/?view=cm&fs=1&to=Support@avolvelabs.com",
    content: (
      <p className="break-all text-[16px] font-[500] text-[#526174]">
        support@avolvelabs.com
      </p>
    ),
  },
];

const ContactClient = () => {
  return (
    <main className="bg-[#f0f8ff] text-[#09111f] selection:bg-[#0a369d] selection:text-white">
      {/* Hero Section */}
      <section className="bg-[#f0f8ff] relative z-10 pt-40 pb-16 md:pt-48 md:pb-20 lg:pt-[220px] lg:pb-[100px]">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid lg:grid-cols-[1.2fr_1fr] gap-14 lg:gap-24 items-start">
            
            {/* Left side: Heading */}
            <div>
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.58, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                className={styles.pageHeroH1}
                style={{ textWrap: "balance" } as React.CSSProperties}
              >
                Let&apos;s Start a <br className="hidden md:block"/><span className={styles.pageHeroAccent}>Conversation.</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.54, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className={styles.pageHeroDesc}
              >
                Ready to transform your CRM experience? Connect with our experts
                and discover how Avolvelabs can drive measurable growth for your
                business.
              </motion.p>
            </div>

            {/* Right side: Contact Details */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="lg:pl-10 divide-y divide-[#dde6f5]"
            >
              {contactItems.map((item, i) => {
                const content = (
                  <div className="flex items-center gap-4 py-5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-white border border-[#0a369d]/10 shadow-[0_2px_8px_rgba(10, 54, 157,0.07)]">
                      {item.icon}
                    </div>
                    <div>{item.content}</div>
                  </div>
                );

                return item.href ? (
                  <Link
                    key={i}
                    href={item.href}
                    target={item.href.startsWith("http") ? "_blank" : undefined}
                    className="group block hover:opacity-75 transition-opacity duration-200"
                  >
                    {content}
                  </Link>
                ) : (
                  <div key={i}>
                    {content}
                  </div>
                );
              })}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Form Section */}
      <section className="bg-white px-6 py-20 lg:py-28 relative">
        <div className="mx-auto w-[min(900px,calc(100%-40px))]">
          <div className="mb-14">
            <div className={styles.sectionHeadCenter}>
               <span className={`${styles.eyebrow} !text-[#0a369d] !font-[800] uppercase tracking-[1.5px]`}>REACH OUT</span>
               <h2 className={styles.sectionTitle}>
                 Request a <span className={styles.sectionAccent}>Call Back.</span>
               </h2>
            </div>
          </div>

          <ContactForm />
        </div>
      </section>

      {/* Offices Section */}
      <section className="bg-white px-6 py-20 lg:py-28 overflow-hidden">
        <div className="mx-auto w-[min(1200px,calc(100%-40px))]">

          {/* Header */}
          <div className={`${styles.sectionHeadCenter} mb-14`}>
            <span className={`${styles.eyebrow} !text-[#0a369d] !font-[800]`}>REACH US</span>
            <h2 className={styles.sectionTitle}>
              Where To Find <span className={styles.sectionAccent}>Us.</span>
            </h2>
          </div>

          {/* Rows with dividers */}
          <div className="divide-y divide-[#e8eef8]">
            {offices.map(([city, subtitle, tag, image], idx) => (
              <motion.div
                key={city}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, delay: idx * 0.1, ease: [0.22, 1, 0.36, 1] }}
                className="group grid grid-cols-[auto_1fr_auto] md:grid-cols-[56px_1fr_260px] items-center gap-6 py-9 md:py-10"
              >
                {/* Index */}
                <span className="text-[11px] font-[800] text-[#0a369d]/25 tracking-[1px] tabular-nums">
                  0{idx + 1}
                </span>

                {/* City info */}
                <div>
                  <span className="text-[10.5px] font-[800] uppercase tracking-[1.8px] text-[#0a369d] block mb-1.5">
                    {tag}
                  </span>
                  <h3 className="text-[26px] md:text-[32px] font-[760] text-[#09111f] leading-none tracking-tight">
                    {city}
                  </h3>
                  <p className="text-[13.5px] text-[#526174] mt-2 leading-relaxed">
                    {subtitle}
                  </p>
                </div>

                {/* Image — natural, no bg container */}
                <div className="hidden md:block relative h-[110px] w-[260px] overflow-hidden rounded-[14px]">
                  <Image
                    src={image}
                    alt={`${city}, ${subtitle}`}
                    fill
                    priority={idx === 0}
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                  />
                </div>
              </motion.div>
            ))}
          </div>

        </div>
      </section>
    </main>
  );
};

export default ContactClient;