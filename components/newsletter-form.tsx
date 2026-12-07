"use client";

import { useState } from "react";
import { ArrowRight } from "@/components/icons";
import { useShop } from "@/components/shop-provider";

export function NewsletterForm() {
  const { chrome } = useShop();
  const [contact, setContact] = useState("");
  const [status, setStatus] = useState<"idle" | "saved">("idle");

  if (status === "saved") {
    return <p className="border border-line px-4 py-3 text-[12px] text-mist">{chrome.newsletter.saved}</p>;
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!contact.trim()) return;
        setStatus("saved");
      }}
      className="flex items-center border-b border-line pb-2 focus-within:border-mist/50"
    >
      <input
        required
        value={contact}
        onChange={(event) => setContact(event.target.value)}
        placeholder={chrome.newsletter.placeholder}
        aria-label={chrome.newsletter.placeholder}
        className="w-full bg-transparent py-2 text-[13px] text-chalk placeholder:text-dim focus:outline-none"
      />
      <button
        type="submit"
        aria-label={chrome.newsletter.submit}
        className="flex h-8 w-8 shrink-0 items-center justify-center text-mist transition-colors hover:text-chalk"
      >
        <ArrowRight className="h-4 w-4 rtl-flip" />
      </button>
    </form>
  );
}
