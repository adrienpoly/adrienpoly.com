import { getCollection, type CollectionEntry } from "astro:content";

export const LANGS = ["fr", "en"] as const;
export type Lang = (typeof LANGS)[number];

/** The URL segment of the recipes section, in each language. */
export const SECTION: Record<Lang, string> = { fr: "recettes", en: "recipes" };

type Entry = CollectionEntry<"recipes">;
type Minutes = Entry["data"]["prepTime"];

export interface Recipe {
  /** The folder name, shared by both languages. */
  id: string;
  lang: Lang;
  url: string;
  entry: Entry;
  data: Entry["data"];
}

export interface LocalizedRecipe {
  recipe: Recipe;
  translation: Recipe;
}

export const LABELS = {
  fr: {
    recipes: "Recettes",
    listDescription: "Les recettes d’Adrien Poly, en français et en anglais.",
    empty: "Aucune recette publiée pour l’instant.",
    allRecipes: "← Toutes les recettes",
    otherLanguage: "Read in English",
    otherLanguageList: "Recipes in English",
    draft: "Brouillon",
    servings: (n: number) => `Pour ${n} personne${n > 1 ? "s" : ""}`,
    yieldLabel: "Portions",
    prep: "Préparation",
    cook: "Cuisson",
    rest: "Repos",
    ingredients: "Ingrédients",
    steps: "Préparation",
    notes: "Notes",
    to: "à",
    hoursAndMinutes: (h: number, m: number) => (m ? `${h} h ${String(m).padStart(2, "0")}` : `${h} h`),
  },
  en: {
    recipes: "Recipes",
    listDescription: "Recipes by Adrien Poly, in English and French.",
    empty: "Nothing published yet.",
    allRecipes: "← All recipes",
    otherLanguage: "Lire en français",
    otherLanguageList: "Recettes en français",
    draft: "Draft",
    servings: (n: number) => `Serves ${n}`,
    yieldLabel: "Yield",
    prep: "Prep",
    cook: "Cook",
    rest: "Rest",
    ingredients: "Ingredients",
    steps: "Method",
    notes: "Notes",
    to: "to",
    hoursAndMinutes: (h: number, m: number) => (m ? `${h} hr ${m} min` : `${h} hr`),
  },
} as const;

export function sectionUrl(lang: Lang): string {
  return `/${lang}/${SECTION[lang]}/`;
}

function toRecipe(entry: Entry): Recipe {
  const [id, lang] = entry.id.split("/") as [string, Lang];
  return { id, lang, entry, data: entry.data, url: `${sectionUrl(lang)}${entry.data.slug}/` };
}

/**
 * Every recipe in one language with its translation, newest first.
 * Drafts are visible in dev and left out of production builds.
 * Throws (and so fails the build) when a recipe misses a language, when its two files
 * disagree on being a draft, or when two recipes share a slug.
 */
export async function getRecipes(lang: Lang): Promise<LocalizedRecipe[]> {
  const byId = new Map<string, Partial<Record<Lang, Recipe>>>();
  for (const entry of await getCollection("recipes")) {
    const recipe = toRecipe(entry);
    byId.set(recipe.id, { ...byId.get(recipe.id), [recipe.lang]: recipe });
  }

  const slugs = new Set<string>();
  const pairs: LocalizedRecipe[] = [];
  for (const [id, versions] of byId) {
    for (const l of LANGS) {
      if (!versions[l]) throw new Error(`Recipe "${id}" has no ${l}.md: every recipe needs fr.md and en.md.`);
      const slugKey = `${l}/${versions[l].data.slug}`;
      if (slugs.has(slugKey)) throw new Error(`Recipe "${id}": the ${l} slug "${versions[l].data.slug}" is already used.`);
      slugs.add(slugKey);
    }
    const { fr, en } = versions as Record<Lang, Recipe>;
    if (fr.data.draft !== en.data.draft) {
      throw new Error(`Recipe "${id}": fr.md and en.md must both be drafts or both be published.`);
    }
    if (fr.data.draft && !import.meta.env.DEV) continue;
    pairs.push(lang === "fr" ? { recipe: fr, translation: en } : { recipe: en, translation: fr });
  }

  return pairs.sort((a, b) => b.recipe.data.pubDate.valueOf() - a.recipe.data.pubDate.valueOf());
}

/** The longest duration of a time or a range, in minutes. */
export function maxMinutes(time: Minutes): number {
  return Array.isArray(time) ? time[1] : time;
}

/** ISO 8601 duration, as schema.org expects: 95 → "PT1H35M". */
export function isoDuration(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const rest = totalMinutes % 60;
  return `PT${hours ? `${hours}H` : ""}${rest || !hours ? `${rest}M` : ""}`;
}

function formatOne(totalMinutes: number, lang: Lang): string {
  const hours = Math.floor(totalMinutes / 60);
  const rest = totalMinutes % 60;
  return hours ? LABELS[lang].hoursAndMinutes(hours, rest) : `${rest} min`;
}

/** "20 min", "1 h 15" / "1 hr 15 min", "30 à 35 min" / "30 to 35 min". */
export function formatMinutes(time: Minutes, lang: Lang): string {
  if (!Array.isArray(time)) return formatOne(time, lang);
  const [min, max] = time;
  if (max < 60) return `${min} ${LABELS[lang].to} ${max} min`;
  return `${formatOne(min, lang)} ${LABELS[lang].to} ${formatOne(max, lang)}`;
}

export function yieldText(recipe: Recipe): string {
  return recipe.data.yield ?? LABELS[recipe.lang].servings(recipe.data.servings);
}

const AUTHOR = { "@type": "Person", name: "Adrien Poly", url: "https://adrienpoly.com/" };

/** schema.org Recipe, as read by search engines: https://schema.org/Recipe */
export function recipeJsonLd(recipe: Recipe, pageUrl: URL, imageUrl?: URL) {
  const { data } = recipe;
  const prep = maxMinutes(data.prepTime);
  const cook = data.cookTime ? maxMinutes(data.cookTime) : 0;
  const rest = data.restTime ? maxMinutes(data.restTime) : 0;
  return {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: data.title,
    description: data.description,
    url: pageUrl.href,
    inLanguage: recipe.lang,
    ...(imageUrl && { image: [imageUrl.href] }),
    author: AUTHOR,
    datePublished: data.pubDate.toISOString().slice(0, 10),
    ...(data.updatedDate && { dateModified: data.updatedDate.toISOString().slice(0, 10) }),
    recipeYield: [String(data.servings), yieldText(recipe)],
    prepTime: isoDuration(prep),
    ...(data.cookTime && { cookTime: isoDuration(cook) }),
    totalTime: isoDuration(prep + cook + rest),
    recipeCategory: data.category,
    ...(data.cuisine && { recipeCuisine: data.cuisine }),
    ...(data.keywords.length && { keywords: data.keywords.join(", ") }),
    recipeIngredient: data.ingredients,
    recipeInstructions: data.steps.map((text, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      text,
      url: `${pageUrl.href}#step-${index + 1}`,
    })),
  };
}

/** JSON for an inline <script>: "<" is escaped so the text can never close the tag. */
export function jsonForScript(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
