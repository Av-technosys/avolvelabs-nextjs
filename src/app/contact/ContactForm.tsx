import {
  IconArrowRight,
  IconBuilding,
  IconMail,
  IconMapPin,
  IconPhone,
  IconSend,
  IconUser,
} from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import styles from "@/app/pages.module.css";

const fields = [
  { name: "first_name", label: "First Name", placeholder: "Enter your first name", icon: IconUser, maxLength: 40, autoComplete: "given-name", required: true },
  { name: "last_name", label: "Last Name", placeholder: "Enter your last name", icon: IconUser, maxLength: 80, autoComplete: "family-name", required: true },
  { name: "phone", label: "Phone Number", placeholder: "Enter phone number", icon: IconPhone, maxLength: 40, autoComplete: "tel", type: "tel" },
  { name: "email", label: "Email Address", placeholder: "Enter your email", icon: IconMail, maxLength: 80, autoComplete: "email", type: "email", required: true },
  { name: "company", label: "Company Name", placeholder: "Enter company name", icon: IconBuilding, maxLength: 40, autoComplete: "organization" },
  { name: "country", label: "Country", placeholder: "Enter your country", icon: IconMapPin, maxLength: 40, autoComplete: "country-name" },
] as const;

export default function ContactForm() {
  return (
    <form
      action="https://webto.salesforce.com/servlet/servlet.WebToLead?encoding=UTF-8&orgId=00Df600000Hctg3"
      method="POST"
      acceptCharset="UTF-8"
      className="grid gap-x-12 gap-y-10 md:grid-cols-2"
    >
      <input type="hidden" name="oid" value="00Df600000Hctg3" />
      <input type="hidden" name="retURL" value="https://www.avolvelabs.com/" />
      <input type="hidden" id="lead_source" name="lead_source" value="Web" />

      {fields.map((field) => (
        <div key={field.name} className="group relative pt-2">
          <label
            htmlFor={field.name}
            className="text-[11px] font-bold uppercase tracking-wider text-[#526174] transition-colors group-focus-within:text-[#0a369d]"
          >
            {field.label}{"required" in field && field.required && " *"}
          </label>
          <div className="relative mt-2">
            <div aria-hidden="true" className="absolute left-0 top-1/2 -translate-y-1/2 text-[#526174] transition-colors group-focus-within:text-[#0a369d]">
              <field.icon size={18} />
            </div>
            <Input
              id={field.name}
              name={field.name}
              type={"type" in field ? field.type : "text"}
              maxLength={field.maxLength}
              autoComplete={field.autoComplete}
              required={"required" in field && field.required}
              placeholder={field.placeholder}
              className="h-[40px] rounded-none border-0 border-b border-[#0a369d]/20 bg-transparent px-0 pl-9 text-[15px] font-medium text-[#09111f] shadow-none outline-none transition-all duration-300 placeholder:text-[#526174]/40 focus-visible:border-[#0a369d] focus-visible:ring-0"
            />
          </div>
        </div>
      ))}

      <div className="group relative pt-2 md:col-span-2">
        <label
          htmlFor="00Nf600000zvxD7"
          className="text-[11px] font-bold uppercase tracking-wider text-[#526174] transition-colors group-focus-within:text-[#0a369d]"
        >
          Subject *
        </label>
        <Textarea
          id="00Nf600000zvxD7"
          name="00Nf600000zvxD7"
          wrap="soft"
          required
          placeholder="How can we help?"
          className="mt-3 min-h-[120px] resize-none rounded-none border-0 border-b border-[#0a369d]/20 bg-transparent p-0 text-[15px] font-medium text-[#09111f] shadow-none outline-none transition-all duration-300 placeholder:text-[#526174]/40 focus-visible:border-[#0a369d] focus-visible:ring-0"
        />
      </div>

      <div className="mt-6 flex justify-center md:col-span-2">
        <Button
          type="submit"
          name="submit"
          className={styles.btnPrimary}
        >
          <IconSend size={18} aria-hidden="true" />
          Send Message
          <IconArrowRight size={17} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1" />
        </Button>
      </div>
    </form>
  );
}
