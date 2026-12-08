import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// One folder per article: src/content/articles/<slug>/index.md, images next to it.
const articles = defineCollection({
  loader: glob({ base: "./src/content/articles", pattern: "*/index.md" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    draft: z.boolean().default(false),
  }),
});

// Minutes, or a range of minutes such as [30, 35].
const minutes = z.union([
  z.number().int().positive(),
  z
    .tuple([z.number().int().positive(), z.number().int().positive()])
    .refine(([min, max]) => min < max, "A range is [shortest, longest]"),
]);

// One folder per recipe: src/content/recipes/<id>/fr.md and en.md, and an optional photo.
// Both files are required (checked in src/lib/recipes.ts). The id is "<folder>/<lang>",
// set here because the glob loader would otherwise use the `slug` field as the id.
const recipes = defineCollection({
  loader: glob({
    base: "./src/content/recipes",
    pattern: "*/{fr,en}.md",
    generateId: ({ entry }) => entry.replace(/\.md$/, ""),
  }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string().min(1),
        description: z.string().min(1),
        // The last part of the URL, in the language of the file.
        slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Lowercase ASCII words joined by hyphens"),
        pubDate: z.coerce.date(),
        updatedDate: z.coerce.date().optional(),
        draft: z.boolean().default(false),
        image: image().optional(),
        imageAlt: z.string().min(1).optional(),
        servings: z.number().int().positive(),
        // Shown instead of "Serves 4" when the recipe makes something else ("Makes 12 cookies").
        yield: z.string().min(1).optional(),
        prepTime: minutes,
        cookTime: minutes.optional(),
        // Resting, rising, marinating or chilling: not in schema.org, but counted in totalTime.
        restTime: minutes.optional(),
        category: z.string().min(1),
        cuisine: z.string().min(1).optional(),
        keywords: z.array(z.string().min(1)).default([]),
        ingredients: z.array(z.string().min(1)).min(1),
        steps: z.array(z.string().min(1)).min(1),
      })
      .refine((data) => !data.image || data.imageAlt, {
        message: "imageAlt is required when there is an image",
        path: ["imageAlt"],
      }),
});

export const collections = { articles, recipes };
