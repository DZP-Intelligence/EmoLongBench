# EmoLongBench project site

Open `index.html` in a browser. The static page also works under a project subpath. It has no build step, remote font service, analytics, or API calls. Changes to `site/` on `main` automatically deploy to [GitHub Pages](https://dzp-intelligence.github.io/EmoLongBench/).

The language control in the top navigation switches the site between English and Simplified Chinese. The choice is saved in the browser for the next visit.

The top navigation includes a disabled paper button until the arXiv version is available. When it is public, replace the placeholder in index.html with a link to the paper.

To serve the page locally from the repository root, run

```sh
python -m http.server 8120 --bind 127.0.0.1 --directory site
```

## Updating the leaderboard

The current snapshot matches the manuscript’s main results table. It includes the 18 supporter models with all seven measures. The findings use the separate samples described by each analysis.

The Key findings section presents eight web-native cards rather than reproducing the manuscript figures. The cards summarize the long-horizon VPC analysis, history truncation, disclosure quality, harness comparison, disclosure responses, feedback failures, state-versus-rating differences, and simulated-user consistency. Values and sample descriptions are taken from the corresponding manuscript analyses. The i18n.js file contains the page translations and can be edited to update either language.

- Edit `results.js` with aggregate figures only. Use one row for each model with a complete set of results. Set `group` to `general` or `specialized`.
- For each measure, enter three numbers in order. The first is the estimate, followed by the lower and upper bounds of the profile-level 95% bootstrap interval. Enter percentages in the range 0–100. Use signed points per turn for Slope/T.
- Ranks use displayed point estimates within the selected group. Equal estimates share a rank. The CSV contains all rows in that group and all interval bounds, even if the table is collapsed.
- Check the model count in the page description and fallback markup when changing the roster.

The six-turn dialogue in `app.js` is a scripted illustration based on the fictional profile in `examples/profile_demo.json`. It is independent of the evaluation results. Keep research profiles, logs, transcripts, API keys and server configuration outside the site directory.

## Experimental figures

The overview shows verbal person-centeredness (VPC) across 120 turns for nine models. The sample includes 544 full-length conversations over 24 shared profiles. The curves reproduce the manuscript's local linear fit with a 50% span and tricube weights, evaluated at integer turns. The comparison of the first and last ten turns uses unsmoothed window means. This analysis covers a subset of the leaderboard sessions and one of its seven measures.

The interactive disclosure plot under the method description uses smoothed, profile-weighted means and 95% bootstrap intervals from 150 paired sessions per condition. The opening message is fixed. The two series start on turn 2 and stop at their respective median session lengths.

The Key findings cards are web-native summaries of aggregate analyses. The long-horizon trajectory and context values remain in `figures.js` for provenance, while the cards present their comparisons with HTML and CSS. The research materials and manuscript PDFs stay outside the site.

## Assets

The [EmoLongBench logo](assets/emolongbench-logo.png) is the original artwork from the manuscript. The favicon and touch icon are scaled copies. The site's primary blue (`#153E88`) matches the manuscript headings, and the accent (`#54ADE6`) comes from the logo. The charts retain the manuscript's data colors.

The outline icons were created for this page. Inter and Source Serif 4 are distributed under the SIL Open Font License. See [Inter](assets/Inter-OFL.txt) and [Source Serif 4](assets/Source-Serif-OFL.txt). The GitHub and provider marks come from [LobeHub Icons](https://github.com/lobehub/lobe-icons) 1.107.0 under the [MIT license](assets/brands/LICENSE.txt). Brand names and marks belong to their respective owners.
