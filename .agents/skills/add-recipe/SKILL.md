---
name: add-recipe
description: Add a cooking recipe to adrienpoly.com in French and English and open a pull request. Use when the user pastes or dictates a recipe (ingredients and steps, in any language or format) and wants it on the site, e.g. "ajoute cette recette", "publie cette recette sur le blog", "add this recipe", "nouvelle recette".
---

# Add a recipe

Turn the recipe the user gave into two Markdown files (French and English) in `site/src/content/recipes/`, check that the site builds, and open a pull request. Merging the PR publishes the recipe: never push to `master`.

Start from an up-to-date `master` (`git fetch origin && git switch -c recipe/<id> origin/master`). If `site/src/content/recipes/` does not exist there, stop and tell the user: the recipes section is not merged yet.

## 1. Read the recipe

From the user's text, collect: title, number of servings, preparation, cooking and resting times, ingredients with their quantities, the steps, and an optional photo.

- Keep every quantity, temperature and duration of the ingredients and steps exactly as given. Do not add, remove or "improve" ingredients or steps. If something looks missing (butter for the pan that is not in the list), leave it and mention it in the PR.
- The times in the header are **totals for the whole recipe**. When the user gives a time per item ("2 min par crêpe") or per batch, estimate the total, keep the user's wording in the step, and flag the estimate in the PR.
- Resting, rising, marinating or chilling goes in `restTime`, not in `prepTime`.
- If the number of servings or a time is missing, estimate it from the recipe and list each estimate in the PR description so the user can correct it.
- Tips, variations or storage advice that are not steps go in the Markdown body, shown under a "Notes" heading: plain paragraphs, or a list when there are several, without a label like "Astuce :" (the heading says it).

## 2. Write the two files

Create `site/src/content/recipes/<id>/fr.md` and `site/src/content/recipes/<id>/en.md`. `<id>` is the French slug (example: `souffle-au-fromage`). Check that the folder does not exist yet.

Copy the structure of the reference recipe, `site/src/content/recipes/souffle-au-fromage/fr.md` and `en.md`. Fields (validated by `site/src/content.config.ts`, a wrong field fails the build):

| Field | Required | Content |
| --- | --- | --- |
| `title` | yes | Name of the dish, in the file's language. |
| `description` | yes | One or two sentences describing the dish (no "this recipe…"). Used on the list, in search results and in the JSON-LD. |
| `slug` | yes | URL part in the file's language: lowercase ASCII, no accents, words joined by hyphens (`souffle-au-fromage`, `cheese-souffle`). |
| `pubDate` | yes | Today's date, `YYYY-MM-DD`. Same in both files. |
| `servings` | yes | Number of people, an integer (estimate it if not given). |
| `yield` | no | Only when the user says how many items the recipe makes: `Pour 12 cookies` / `Makes 12 cookies`. Shown instead of the servings. Do not estimate it. |
| `prepTime` | yes | Hands-on minutes: `20`, or a range `[15, 20]`. |
| `cookTime` | no | Total cooking minutes or a range: `[30, 35]`. Leave out for a no-cook recipe. |
| `restTime` | no | Resting, rising, marinating or chilling, in minutes or a range: `60`. Counted in the total time. |
| `category` | yes | FR: `Entrée`, `Plat`, `Dessert`, `Accompagnement`, `Boisson`, `Petit-déjeuner`, `Goûter`, `Sauce`. EN: `Starter`, `Main course`, `Dessert`, `Side dish`, `Drink`, `Breakfast`, `Snack`, `Sauce`. |
| `cuisine` | no | `Française` / `French`, `Italienne` / `Italian`… |
| `keywords` | no | 3 to 6 words, in the file's language. |
| `ingredients` | yes | One string per ingredient, quantity first. |
| `steps` | yes | One string per step, without the number. |
| `image`, `imageAlt` | no | See step 3. Both or neither. |
| `draft` | no | Leave out. The PR is the review. |

Language and style:

- **French**: keep the user's wording. Steps use "tu" in the imperative ("Préchauffe le four", "Mélange"), units as in French recipes (`g`, `cl`, `°C`), a space before the unit (`190 °C`, `40 g`), typographic apostrophes (`d’emmental`).
- **English**: translate faithfully, in the imperative ("Preheat the oven"), in British English (plain flour, frying pan, centre). Keep metric units; convert centilitres to millilitres (`30 cl` → `300 ml`), also in the notes; add Fahrenheit after oven temperatures (`190 °C (375 °F)`) and inches after pan sizes (`18 cm (7 in)`).
- **English title**: the name an English cook would search for. Keep the French word when English uses it (crêpes, soufflé, gratin); when the French title names an occasion or a place, the English description can explain it.
- The user's wording wins over these style rules: only fix spacing, apostrophes and obvious typos.
- Both files must say the same thing: same ingredients in the same order, same number of steps.
- Quote a YAML string that contains `: ` or starts with a special character (`"…"`).

## 3. Photo (optional)

- If the user gave a photo as a file in the workspace or as a URL, save it in the recipe folder as `photo.jpg` (or `photo.png`, `photo.webp`, keeping its format). Download a URL with `curl -fL -o`. Keep it under 5 MB.
- Add to **both** files `image: ./photo.jpg` and an `imageAlt` describing the photo, in each language.
- If the photo was only shown to you in the conversation and you cannot save it as a file, publish without it and say in the PR description: "To add the photo, upload it as `photo.jpg` to the recipe folder on this branch and add `image` and `imageAlt` to both files."
- Never use a photo found on the web, and never generate one. If the photo does not seem to show the dish, say so in the PR.

## 4. Check

From the repo root (Node 24, pnpm 9; run `corepack enable` first if `pnpm` is missing):

```sh
pnpm install --frozen-lockfile
pnpm --filter site check
pnpm --filter site build
```

Both must pass. Then confirm the pages exist and carry the structured data:

```sh
grep -c 'application/ld+json' site/dist/fr/recettes/<fr-slug>/index.html site/dist/en/recipes/<en-slug>/index.html
```

Each file must report `1`. The build fails with an explicit message if a language file is missing, a slug is taken, a field is invalid or `imageAlt` is missing: fix the files, do not change the schema.

## 5. Open the pull request

- Branch `recipe/<id>`, one commit: `Add recipe: <French title>`. Commit only the recipe folder.
- PR title: `Recette : <French title> / <English title>`.
- PR description, short:
  - the two URLs it will have: `https://adrienpoly.com/fr/recettes/<fr-slug>/` and `https://adrienpoly.com/en/recipes/<en-slug>/`;
  - photo: yes or no;
  - every estimate you made (servings, times, category) and every place where the translation needed a choice;
  - the commands you ran and their result.

Do not merge it.
