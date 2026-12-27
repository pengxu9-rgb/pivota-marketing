"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { emitMarketingEvent } from "@/lib/analytics";
import { merchantSignupPath, routePaths } from "@/lib/marketing";

const interestOptions = ["Channel partner", "Merchant", "Agent builder", "Other"] as const;

const initialForm = {
  name: "",
  company: "",
  email: "",
  phone: "",
  interest: "",
  message: "",
};

const ContactSection = () => {
  const [formData, setFormData] = useState(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus(null);

    if (!formData.interest) {
      setStatus({
        type: "error",
        message: "Choose what best describes your interest.",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const result = await response.json().catch(() => null);
      if (!response.ok || result?.ok !== true) throw new Error("Request failed");

      // The provider already accepted the email. Analytics failures must not
      // prompt visitors to submit the same request again.
      try {
        emitMarketingEvent({
          event: "contact_form_submit",
          page: routePaths.home,
          placement: "contact_section",
          interest: formData.interest,
        });
      } catch {
        console.warn("Contact analytics unavailable");
      }

      setFormData(initialForm);
      setStatus({
        type: "success",
        message: "Thanks. We sent your request to contact@pivota.cc.",
      });
    } catch (error) {
      console.error("Contact form error", error);
      setStatus({
        type: "error",
        message: "We could not send your request right now. Email contact@pivota.cc.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="bg-[#f7f7fb]">
      <div className="portal-width grid items-start gap-10 py-16 lg:grid-cols-[0.88fr_1.12fr] lg:py-24">
        <div className="space-y-6">
          <h2 className="text-4xl font-medium tracking-[-0.05em] text-zinc-950 sm:text-5xl">
            Talk to Pivota.
          </h2>
          <p className="max-w-md text-base leading-7 text-zinc-600">
            Tell us about your agent or store. We can help you check platform coverage, explore sales
            commissions, or plan a payment integration.
          </p>
          {formData.interest === "Channel partner" && (
            <p className="max-w-md leading-7 text-zinc-600">
              Interested in a pilot? With partner permission, we’d like to test how verified purchases
              and affiliate outcomes can improve offer matching, and how to choose a payment route
              the merchant accepts and the buyer can authorize.
            </p>
          )}
          <a
            className="inline-block font-medium text-[var(--pv-primary)] hover:underline"
            href="mailto:contact@pivota.cc"
          >
            contact@pivota.cc
          </a>
          <div className="flex flex-col items-start gap-4">
            <Link href={routePaths.agents} className="inline-flex items-center gap-2 font-medium hover:underline">
              Explore integration options <ArrowRight aria-hidden className="size-4" />
            </Link>
            <Link
              href={merchantSignupPath}
              className="inline-flex items-center gap-2 font-medium hover:underline"
            >
              Sign up as a merchant <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
        </div>
        <div className="rounded-2xl border border-black/10 bg-white p-5 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Full name</Label>
                <Input id="name" name="name" value={formData.name} onChange={handleChange} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="company">Company</Label>
                <Input
                  id="company"
                  name="company"
                  value={formData.company}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" name="phone" value={formData.phone} onChange={handleChange} />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="interest">Interest</Label>
              <select
                id="interest"
                name="interest"
                value={formData.interest}
                onChange={handleChange}
                required
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
              >
                <option value="">Select an option</option>
                {interestOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="message">Message</Label>
              {formData.interest === "Channel partner" && (
                <p id="partner-brief" className="text-sm leading-5 text-zinc-600">
                  Share your target market, one public product URL and where the buyer would check out.
                  Tell us what you’d like to test. Please leave out credentials and buyer details.
                </p>
              )}
              <Textarea
                aria-describedby={formData.interest === "Channel partner" ? "partner-brief" : undefined}
                id="message"
                name="message"
                rows={5}
                value={formData.message}
                onChange={handleChange}
                placeholder="What would you like your agent or store to do?"
              />
            </div>

            {status ? (
              <p
                role="status"
                className={
                  status.type === "success" ? "text-sm text-primary" : "text-sm text-destructive"
                }
              >
                {status.message}
              </p>
            ) : null}

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              <Send className="mr-2 h-4 w-4" />
              {isSubmitting ? "Sending..." : "Contact us"}
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
