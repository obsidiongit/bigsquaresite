import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const nextConfig: NextConfig = {
  // Trailing slashes are ON sitewide (sitemap.md). Next redirects
  // /path -> /path/ with a 308, which satisfies "enforced with redirects".
  trailingSlash: true,
  // .mdx joins the module graph so content/blog/*.mdx can be imported
  // (app/(marketing)/blog/[slug]/page.tsx). No MDX file is a route.
  pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
  // `npm run dev:safe` (scripts/dev-safe.mjs) sets BIGSQUARE_SAFE_DEV:
  // trade a little compile speed for a lower memory peak. Webpack's
  // option only applies under --webpack, Turbopack's only under --turbo.
  ...(process.env.BIGSQUARE_SAFE_DEV && {
    experimental: {
      webpackMemoryOptimizations: true,
      turbopackMemoryEviction: "full" as const,
    },
  }),
  // Instagram link: bigsquaremarketing.com/ig opens the book-a-call page on
  // go-pages (repo obsidiongit/go-pages). Temporary (307) so it can be
  // repointed without browsers caching it. Query strings (UTMs) pass through.
  async redirects() {
    return [{ source: "/ig", destination: "https://go.bigsquaremarketing.com/ig", permanent: false }];
  },
};

/* MDX wiring (Pane A, 2026-08-30). Plugins are named as STRINGS: the
   default bundler here is Turbopack, which cannot take JS functions.
   remark-frontmatter strips the YAML block from the rendered body;
   lib/blog.ts reads the same block with fs for the post metadata, so
   one file carries both the copy and its data. remark-gfm adds tables
   (blog v2, 2026-08-30). */
const withMDX = createMDX({
  options: {
    remarkPlugins: ["remark-frontmatter", "remark-gfm"],
    rehypePlugins: [],
  },
});

export default withMDX(nextConfig);
