import { createFileRoute, redirect } from "@tanstack/react-router";
import { findBeatByShortCode } from "../../lib/beats.functions";

export const Route = createFileRoute("/s/$code")({
  loader: async ({ params }) => {
    let slug: string | undefined;
    try {
      const beat = await findBeatByShortCode({ data: params.code });
      slug = beat?.slug;
    } catch {
      slug = undefined;
    }
    if (slug) {
      throw redirect({ to: "/p/$slug", params: { slug } });
    }
    throw redirect({ to: "/" });
  },
  component: () => null,
});
