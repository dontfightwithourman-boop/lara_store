"use client";

import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import { useShop } from "@/components/shop-provider";

export default function NotFound() {
  const { chrome, path } = useShop();

  return (
    <div className="shell flex min-h-[60vh] flex-col items-start justify-center py-20">
      <p className="eyebrow">{chrome.notFound.eyebrow}</p>
      <h1 className="mt-4 max-w-[520px] font-display text-[clamp(2rem,4.4vw,3rem)] leading-[1.1]">
        {chrome.notFound.title}
      </h1>
      <p className="mt-4 max-w-[440px] text-[14px] leading-[1.9] text-mist">{chrome.notFound.body}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href={path("/collections/all")} className="btn btn-primary">
          {chrome.notFound.browse}
          <ArrowRight className="h-4 w-4 rtl-flip" />
        </Link>
        <Link href={path("/")} className="btn btn-ghost">
          {chrome.notFound.home}
        </Link>
      </div>
    </div>
  );
}
