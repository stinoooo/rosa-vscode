# Changelog

## 1.7.0

- Colors for web frameworks: Astro, Svelte, Vue and MDX. The code inside
  them uses the TypeScript, JavaScript, CSS, SCSS, Less, JSON, YAML and
  Markdown colors VS Code already has, so a `<script lang="ts">`, a
  `<style lang="scss">` or Astro frontmatter reads like a file of its own.
  Components, directives such as `client:load`, `bind:value` and
  `@click.prevent`, Svelte blocks such as `{#if}` and `{#each}`, and every
  `{expression}` and `{{ interpolation }}` get Rosa colors.
- Colors for template languages: Liquid, Nunjucks, Jinja, Twig, EJS and
  Laravel Blade. Their tags, filters and comments read anywhere in the page,
  also inside HTML attributes, scripts and styles. Liquid's `{% schema %}`,
  `{% javascript %}` and `{% stylesheet %}` get JSON, JavaScript and CSS
  colors, and Blade's `@php` blocks and directives get PHP colors.
- Comments, brackets, auto-closing and indentation work in all ten, such as
  `{% %}` closing itself and Svelte blocks indenting.
- 9 new file icons: MDX, Liquid, Nunjucks, Jinja, Twig, EJS, Blade,
  Handlebars and Pug, which used to share the HTML icon.
- `astro.config`, `svelte.config`, `vue.config` and `nuxt.config` files show
  their framework's icon, and more framework config files are recognized.

## 1.6.0

- Colors for Godot: GDScript, shaders, and scene and resource files.
- Colors for 25 languages VS Code shows as plain text on its own: Kotlin,
  Dart, Zig, Scala, Elixir, Erlang, Haskell, OCaml, Elm, Nim, Crystal, Gleam,
  Odin, Solidity, GLSL, WGSL, TOML, Nix, Terraform, HCL, CMake, Protocol
  Buffers, GraphQL, Prisma and justfiles. Their code blocks in Markdown get
  colors too.
- 66 new file icons, for 120 in all. They cover more than 750 extensions and
  600 file names, against about 70 and 50 before: languages from C to Zig,
  Godot files down to `.import` and `.uid`, and audio, video, 3D models,
  design files, archives, disk images, documents, spreadsheets, slides, keys
  and certificates, binaries and notebooks. Audio no longer shares the video
  icon.
- Many more folders get icons, also as the root of a workspace. Folders that
  tools fill for you, such as `.godot`, `target` and `__pycache__`, are drawn
  quieter.
- Many more file names are recognized, such as the config files of common
  tools, lockfiles of every package manager, and CI files.
- Rosa colors more of what other languages' grammars and language servers
  mark: built-in types, namespaces, preprocessor lines, attributes, Rust
  lifetimes, `self`, fields, YAML and TOML keys, string interpolation, and
  deprecated code, which is struck through.
- The outline, breadcrumbs and suggestions show their icons in token colors.
  Sticky scroll, diffs, merge conflicts, debugging, testing, coverage, chat,
  notebooks and the source control graph are all in Rosa colors now.

## 1.5.0

- Show your sprout at an earlier stage: once it has grown past a stage, pick
  that stage under Look in the Sprout view, or with Rosa: Show my sprout at an
  earlier stage. It keeps growing underneath, and picking its real stage
  brings its own look back.

## 1.4.0

- Pick your dinosaur: while it's an egg, choose a sauropod, stegosaur,
  ceratopsian or raptor. Each one has its own drawing at every stage.
- Give your sprout a pattern after it hatches: Meadow, Desert, River or Ember.
- Under its bars you now see how long ago it hatched, its saves, and your
  streak of days in a row with a save.
- With Settings Sync on, your sprout comes along to your other computers.
- The Sprout view opens by itself the first time, instead of starting folded.
- Pet your sprout with the keyboard: Tab to it and press Enter or Space.
- A new setting turns off the speech bubbles.
- The sprout stops animating while its view is hidden, to spare your battery.

## 1.3.0

- Your sprout has a love bar. Click it to give it a pet, and a little heart
  floats up.
- Love empties over a day. A well-loved sprout sends hearts on its own, and a
  lonely one asks for a pet.

## 1.2.0

- Your sprout grows from real work: a save counts when it changed the file,
  and one file counts at most once a minute.
- Typing keeps your sprout awake.
- Every stage has its own drawing, from a big-headed hatchling to an adult
  with back plates.
- The egg rocks from the start, cracks as it gets close, and breaks open when
  it hatches.
- Once hatched, your sprout gets hungry and thirsty. Saves feed it, and
  clearing your errors gives it water. It never dies or loses growth.
- The status bar shows an egg until it hatches.

## 1.1.0

- Rosa Product Icons and Rosa File Icons.
- Your sprout, a pixel sauropod in the Explorer that grows as you save.

## 1.0.0

- Rosa Dark and Rosa Light.
