"use client";
import posthog from "posthog-js";
import type { AnchorHTMLAttributes } from "react";

type TrackedLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { contactMethod: string; location: string };

export function TrackedContactLink({ contactMethod, location, onClick, ...props }: TrackedLinkProps) {
  return <a
    {...props}
    onClick={event => {
      posthog.capture("contact_link_clicked", { contact_method: contactMethod, location });
      onClick?.(event);
    }}
  />;
}
