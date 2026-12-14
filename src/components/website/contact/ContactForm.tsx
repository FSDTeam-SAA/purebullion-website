"use client";

import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import GoldButton from "@/components/website/shared/GoldButton";
import { cn } from "@/lib/utils";
import { getErrorMessage } from "@/services/apiClient";
import { supportService } from "@/services/support.service";

interface Values {
  name: string;
  email: string;
  phone: string;
  message: string;
}
type Errors = Partial<Record<keyof Values, string>>;

const EMPTY: Values = { name: "", email: "", phone: "", message: "" };

function validate(v: Values): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = "Please enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) e.email = "Enter a valid email address.";
  if (!/^[+()\d\s-]{7,20}$/.test(v.phone.trim())) e.phone = "Enter a valid phone number.";
  if (v.message.trim().length < 10) e.message = "Message must be at least 10 characters.";
  return e;
}

const fieldClass =
  "w-full rounded-lg border border-[#697370] bg-transparent p-4 text-base leading-[1.2] text-white outline-none transition-colors placeholder:text-pb-muted focus:border-pb-bronze";

export default function ContactForm() {
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});

  const submitMutation = useMutation({
    mutationFn: supportService.submitContact,
    onSuccess: (res) => {
      toast.success(
        res.message || "Your message has been sent successfully. Our support team will get back to you soon.",
      );
      setValues(EMPTY);
    },
    onError: (err) => {
      toast.error(getErrorMessage(err));
    },
  });

  const set = (k: keyof Values) => (
    ev: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setValues((p) => ({ ...p, [k]: ev.target.value }));
    if (errors[k]) setErrors((p) => ({ ...p, [k]: undefined }));
  };

  const onSubmit = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (submitMutation.isPending) return;
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    submitMutation.mutate({
      name: values.name.trim(),
      email: values.email.trim(),
      phoneNumber: values.phone.trim() || undefined,
      message: values.message.trim(),
    });
  };

  const label = "text-base font-medium leading-[1.2] text-white";
  const err = (k: keyof Values) =>
    errors[k] ? <p className="text-sm text-red-400">{errors[k]}</p> : null;

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className="flex flex-1 flex-col gap-4 rounded-lg bg-[rgba(192,146,72,0.1)] p-5"
    >
      <div className="flex flex-col gap-3">
        <label htmlFor="cf-name" className={label}>Name</label>
        <input id="cf-name" disabled={submitMutation.isPending} value={values.name} onChange={set("name")} placeholder="Enter your full name" className={cn(fieldClass, errors.name && "border-red-400")} />
        {err("name")}
      </div>
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="flex flex-1 flex-col gap-3">
          <label htmlFor="cf-email" className={label}>Email</label>
          <input id="cf-email" type="email" disabled={submitMutation.isPending} value={values.email} onChange={set("email")} placeholder="Enter your email address" className={cn(fieldClass, errors.email && "border-red-400")} />
          {err("email")}
        </div>
        <div className="flex flex-1 flex-col gap-3">
          <label htmlFor="cf-phone" className={label}>Phone Number</label>
          <input id="cf-phone" type="tel" disabled={submitMutation.isPending} value={values.phone} onChange={set("phone")} placeholder="Enter your phone number" className={cn(fieldClass, errors.phone && "border-red-400")} />
          {err("phone")}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3">
        <label htmlFor="cf-message" className={label}>Message</label>
        <textarea id="cf-message" disabled={submitMutation.isPending} value={values.message} onChange={set("message")} placeholder="Write your message here..." className={cn(fieldClass, "min-h-[160px] flex-1 resize-none", errors.message && "border-red-400")} />
        {err("message")}
      </div>
      <GoldButton type="submit" disabled={submitMutation.isPending} className="mx-auto text-[#080b0c]">
        {submitMutation.isPending ? "Sending..." : "Send Message"}
      </GoldButton>
    </form>
  );
}
