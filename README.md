# Transductive Open Source

[Project directory](https://transductive.github.io/) · [Design guide](https://transductive.github.io/design/) · [Transductive on GitHub](https://github.com/Transductive)

This repository publishes the organization homepage and the shared design files. Each project owns its site, guides, and deployment at its existing URL.

## Project directory

| Project | Website | Code |
| --- | --- | --- |
| Lakecursor | [Project site](https://transductive.github.io/lakecursor/) | [lakecursor](https://github.com/Transductive/lakecursor) |
| Probe | [Project site](https://transductive.github.io/probe/) | [probe](https://github.com/Transductive/probe) |
| Open Lake Upsert | [Project site](https://transductive.github.io/open-lake-upsert/) | [open-lake-upsert](https://github.com/Transductive/open-lake-upsert) |
| Basis | [Project site](https://transductive.github.io/basis/) | [basis](https://github.com/Transductive/basis) |
| Object Storage Controller | [Project site](https://transductive.github.io/object-storage-controller/) | [object-storage-controller](https://github.com/Transductive/object-storage-controller) |
| Presence | [Project site](https://transductive.github.io/presence/) | [presence](https://github.com/Transductive/presence) |
| Origin CLI | [Project site](https://transductive.github.io/origin-cli/) | [origin-cli](https://github.com/Transductive/origin-cli) |

Edit [site/index.html](site/index.html) to update a description, category, search keywords, or link. Use the project’s repository name as its row ID and keep the website, documentation, and source links in that order. When adding a project, update the expected list in [tools/site.test.mjs](tools/site.test.mjs). The directory and links work without JavaScript.

## Plugin Interoperability

The [OpenLineage table identity specification](site/spec/openlineage/README.md) provides a versioned dataset facet and paired Iceberg and Delta Lake examples for connector authors.

## Shared design

[site/design/v1/](site/design/v1/) is the source for the shared styles. The [live guide](https://transductive.github.io/design/) renders these files directly.

- [transductive.css](site/design/v1/transductive.css) defines light and dark colors, font faces, and CSS variables. Use it with an existing theme.
- [project.css](site/design/v1/project.css) imports those variables and sets the page width, navigation, typography, code samples, controls, guide lists, and footer. Use it on standalone project pages.
- Keep [fonts/](site/design/v1/fonts/) beside both stylesheets. Retain the [DM Sans](site/design/v1/fonts/dm-sans-OFL.txt) and [IBM Plex Mono](site/design/v1/fonts/plex-mono-OFL.txt) notices. The shared CSS carries the [Transductive contributors’ MIT notice](site/design/v1/CSS-LICENSE.txt).

Keep local copies so each site works from its own release, including offline previews. Load project overrides after the shared stylesheet. Use a new version directory for changes that break existing markup or variable names.

### Update a project

From this checkout, pass the static directory in a local project checkout. Use Node.js 22 or newer. No dependency installation is needed.

```sh
# Compare without writing. A difference returns a nonzero status.
node tools/sync-design.mjs --check ../probe/site

# Copy the styles and fonts. The tool leaves site.css and project scripts alone.
node tools/sync-design.mjs ../probe/site
node tools/sync-design.mjs --check ../probe/site

# Copy only the palette, type, fonts, and font notices for an existing theme.
node tools/sync-design.mjs --tokens ../presence/site/static
```

Review the project diff, preview light and dark mode, and submit it through the project’s own pull request. Probe, Origin CLI, Object Storage Controller, and Open Lake Upsert use the full layout. Presence integrates the variables into its documentation theme. Basis has a separate report layout and Lakecursor publishes a versioned field guide.

## Preview and verify

```sh
node --check site/directory.js
node --check site/design/guide.js
node --test tools/site.test.mjs
python -m http.server 8000 --bind 127.0.0.1 --directory site
```

Open [the local directory](http://127.0.0.1:8000/) and [the design guide](http://127.0.0.1:8000/design/). The local server serves this checkout only. Test project paths on the published site.

## Publishing

Open a pull request against `main`. The OSS directory workflow checks each project entry, static assets, and sync behavior. It publishes only `site/` from `main` through GitHub Pages. Avoid using a project’s URL prefix for organization content.
