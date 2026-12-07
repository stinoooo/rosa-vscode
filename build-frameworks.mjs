// Grammars for the web frameworks and template languages VS Code shows as
// plain text on its own: Astro, Svelte, Vue and MDX, and Liquid, Nunjucks,
// Jinja, Twig, EJS and Blade.
//
// These files are markup with other languages inside, so their grammars are
// written here by hand instead of from the tables in build-grammars.mjs. The
// code inside them (TypeScript, JavaScript, CSS, SCSS, Less, JSON, YAML, PHP,
// Markdown and HTML) comes from the grammars VS Code ships, so it reads the
// same as in a .ts or .css file. Everything Rosa adds is named the way the
// theme already colors it: tags, components, attributes, directives,
// template tags, filters and the braces around expressions.
//
// build-grammars.mjs imports this file and writes the grammars, the language
// settings and package.json.

const R = String.raw;

// The languages VS Code ships whose grammars these files embed.
export const EMBEDDED = {
  'source.ts': 'typescript',
  'source.tsx': 'typescriptreact',
  'source.js': 'javascript',
  'source.css': 'css',
  'source.css.scss': 'scss',
  'source.css.less': 'less',
  'source.json': 'json',
  'source.yaml': 'yaml',
  'source.php': 'php',
  'text.pug': 'jade',
};
const pick = (...scopes) => Object.fromEntries(scopes.map((s) => [s, EMBEDDED[s]]));

// HTML void elements, which never get a closing tag, for indentation.
const VOID = 'area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr';

// ---------------------------------------------------------------------------
// Markup: Astro, Svelte, Vue and MDX share their tags and attributes.
// ---------------------------------------------------------------------------

const tagPunct = (L) => ({
  begin: `punctuation.definition.tag.begin.${L}`,
  end: `punctuation.definition.tag.end.${L}`,
});

// A tag name: components (PascalCase or dotted, such as Foo.Bar) read as
// types, HTML elements as tags.
const COMPONENT = R`[A-Z][\w$]*(?:\.[\w$]+)*|[a-z_$][\w$]*(?:\.[\w$]+)+`;
const ELEMENT = R`[a-zA-Z][\w-]*(?::[\w-]+)?`;

function markupRepository(L, { attributes, expression }) {
  const p = tagPunct(L);
  const repo = {
    comment: {
      begin: '<!--',
      end: '-->',
      name: `comment.block.html.${L}`,
      captures: { 0: { name: `punctuation.definition.comment.${L}` } },
    },
    doctype: {
      match: R`(<!)((?i:doctype))\b([^>]*)(>)`,
      captures: {
        1: { name: p.begin },
        2: { name: `entity.name.tag.doctype.${L}` },
        3: { name: `entity.other.attribute-name.doctype.${L}` },
        4: { name: p.end },
      },
    },
    entities: {
      match: R`(&)(?:[a-zA-Z][a-zA-Z0-9]*|#\d+|#[xX][0-9a-fA-F]+)(;)`,
      name: `constant.character.entity.${L}`,
    },
    fragment: {
      match: R`(</?)(>)`,
      captures: { 1: { name: p.begin }, 2: { name: p.end } },
    },
    'tag-close': {
      match: R`(</)(?:(${COMPONENT})|(${ELEMENT}))\s*(>)`,
      captures: {
        1: { name: p.begin },
        2: { name: `support.class.component.${L}` },
        3: { name: `entity.name.tag.html.${L}` },
        4: { name: p.end },
      },
    },
    'tag-open': {
      begin: R`(<)(?:(${COMPONENT})|(${ELEMENT}))(?=[\s/>]|$)`,
      beginCaptures: {
        1: { name: p.begin },
        2: { name: `support.class.component.${L}` },
        3: { name: `entity.name.tag.html.${L}` },
      },
      end: R`(/?>)`,
      endCaptures: { 1: { name: p.end } },
      name: `meta.tag.${L}`,
      patterns: [{ include: '#attributes' }],
    },
    attributes: { patterns: attributes },
    'attribute-name': {
      match: R`[^\s"'<>/={}\x{0000}-\x{001F}]+`,
      name: `entity.other.attribute-name.${L}`,
    },
    'attribute-value': {
      patterns: [
        {
          match: R`(=)\s*([^\s"'=<>\x{0060}{}]+)`,
          captures: {
            1: { name: `punctuation.separator.key-value.${L}` },
            2: { name: `string.unquoted.${L}` },
          },
        },
        { match: '=', name: `punctuation.separator.key-value.${L}` },
        { include: '#string-double' },
        { include: '#string-single' },
      ],
    },
  };
  const stringInside = expression.inStrings ? [{ include: '#expression' }, { include: '#entities' }] : [{ include: '#entities' }];
  for (const [key, q, kind] of [['string-double', '"', 'double'], ['string-single', "'", 'single']]) {
    repo[key] = {
      begin: q,
      end: q,
      beginCaptures: { 0: { name: `punctuation.definition.string.begin.${L}` } },
      endCaptures: { 0: { name: `punctuation.definition.string.end.${L}` } },
      name: `string.quoted.${kind}.${L}`,
      patterns: stringInside,
    };
  }
  repo.expression = {
    begin: R`\{`,
    end: R`\}`,
    beginCaptures: { 0: { name: `punctuation.section.embedded.begin.${L}` } },
    endCaptures: { 0: { name: `punctuation.section.embedded.end.${L}` } },
    name: `meta.embedded.expression.${L}`,
    contentName: expression.scope,
    // The expression rules of the TypeScript grammar, as in `return ...`, so
    // { a: 1 } reads as an object and not a block.
    patterns: [{ include: `${expression.scope}#expression` }],
  };
  return repo;
}

// A <script> or <style> block whose content is another language. `when` is a
// lookahead on the attributes, such as lang="ts", so the first block whose
// `when` fits wins and the last one is the default.
function block(L, tag, when, scope) {
  const p = tagPunct(L);
  return {
    begin: R`(<)(${tag})\b${when}`,
    beginCaptures: { 1: { name: p.begin }, 2: { name: `entity.name.tag.${tag}.html.${L}` } },
    end: R`(</)(${tag})\s*(>)`,
    endCaptures: { 1: { name: p.begin }, 2: { name: `entity.name.tag.${tag}.html.${L}` }, 3: { name: p.end } },
    name: `meta.${tag}.${L}`,
    patterns: [
      {
        begin: '(>)',
        beginCaptures: { 1: { name: p.end } },
        end: R`(?=</${tag}\s*>)`,
        contentName: `meta.embedded.block.${L} ${scope}`,
        patterns: [{ include: scope }],
      },
      { include: '#attributes' },
    ],
  };
}
const lang = (...names) => R`(?=[^>]*\blang\s*=\s*["']?(?:${names.join('|')})\b)`;
const attr = (pattern) => R`(?=[^>]*\b${pattern})`;

function styles(L) {
  return [
    block(L, 'style', lang('scss'), 'source.css.scss'),
    block(L, 'style', lang('less'), 'source.css.less'),
    block(L, 'style', '', 'source.css'),
  ];
}

// A directive such as client:load, on:click|once or bind:value: its prefix
// reads like a decorator, its name like an attribute and its modifiers like
// constants.
function directive(L, prefixes, modifierSep) {
  const mods = modifierSep === '|' ? R`((?:\|[\w-]+)*)` : R`((?:\.[\w-]+)*)`;
  const sep = modifierSep === '|' ? R`\|` : R`\.`;
  return {
    match: R`(?<![\w:-])(${prefixes.join('|')})(:)([\w$.-]+?)${mods}(?=[\s=/>]|$)`,
    captures: {
      1: { name: `keyword.control.directive.${L}` },
      2: { name: `punctuation.separator.namespace.${L}` },
      3: { name: `entity.other.attribute-name.${L}` },
      4: { patterns: [{ match: R`(${sep})([\w-]+)`, captures: { 1: { name: `punctuation.separator.modifier.${L}` }, 2: { name: `support.constant.modifier.${L}` } } }] },
    },
  };
}

// --- Astro ------------------------------------------------------------------

function astro() {
  const L = 'astro';
  const repo = markupRepository(L, {
    expression: { scope: 'source.tsx' },
    attributes: [
      { include: '#expression' },
      directive(L, ['client', 'server', 'set', 'is', 'define', 'transition', 'class'], '.'),
      { include: '#attribute-name' },
      { include: '#attribute-value' },
    ],
  });
  repo.frontmatter = {
    begin: R`\A(---)\s*$`,
    end: R`^(---)\s*$`,
    beginCaptures: { 1: { name: 'punctuation.definition.frontmatter.astro' } },
    endCaptures: { 1: { name: 'punctuation.definition.frontmatter.astro' } },
    contentName: 'meta.embedded.block.frontmatter.astro source.ts',
    patterns: [{ include: 'source.ts' }],
  };
  return {
    name: 'Astro',
    scopeName: 'source.astro',
    patterns: [
      { include: '#frontmatter' },
      { include: '#comment' },
      { include: '#doctype' },
      // Astro bundles a plain <script> as TypeScript. With is:inline or a
      // type it stays as written.
      block(L, 'script', attr(R`type\s*=\s*["']?application/(?:ld\+)?json`), 'source.json'),
      block(L, 'script', attr(R`is:inline`), 'source.js'),
      block(L, 'script', '', 'source.ts'),
      ...styles(L),
      { include: '#expression' },
      { include: '#fragment' },
      { include: '#tag-close' },
      { include: '#tag-open' },
      { include: '#entities' },
    ],
    repository: repo,
  };
}

// --- Svelte -----------------------------------------------------------------

function svelte() {
  const L = 'svelte';
  const repo = markupRepository(L, {
    expression: { scope: 'source.ts', inStrings: true },
    attributes: [
      { include: '#expression' },
      directive(L, ['on', 'bind', 'class', 'style', 'use', 'transition', 'in', 'out', 'animate', 'let'], '|'),
      { include: '#attribute-name' },
      { include: '#attribute-value' },
    ],
  });
  // {#if ...}, {:else if ...}, {/each} and friends.
  repo.block = {
    begin: R`(\{)\s*([#:/])(else\s+if|if|else|each|await|then|catch|key|snippet)\b`,
    beginCaptures: {
      1: { name: 'punctuation.section.embedded.begin.svelte' },
      2: { name: 'punctuation.definition.keyword.svelte' },
      3: { name: 'keyword.control.svelte' },
    },
    end: R`\}`,
    endCaptures: { 0: { name: 'punctuation.section.embedded.end.svelte' } },
    name: 'meta.embedded.expression.svelte',
    contentName: 'source.ts',
    patterns: [
      { match: R`\b(as|then|catch)\b`, name: 'keyword.control.svelte' },
      // The index in {#each eggs as egg, i (egg.id)}, not a call.
      { match: R`(?<=,)\s*([A-Za-z_$][\w$]*)(?=\s*\([^()]*\)\s*\})`, captures: { 1: { name: 'variable.other.readwrite.svelte' } } },
      { include: 'source.ts#expression' },
    ],
  };
  // {@html ...}, {@render ...}, {@const ...}, {@debug ...}, {@attach ...}.
  repo.special = {
    begin: R`(\{)\s*(@)(html|render|const|debug|attach)\b`,
    beginCaptures: {
      1: { name: 'punctuation.section.embedded.begin.svelte' },
      2: { name: 'punctuation.definition.keyword.svelte' },
      3: { name: 'keyword.control.svelte' },
    },
    end: R`\}`,
    endCaptures: { 0: { name: 'punctuation.section.embedded.end.svelte' } },
    name: 'meta.embedded.expression.svelte',
    contentName: 'source.ts',
    patterns: [{ include: 'source.ts#expression' }],
  };
  // Blocks and special tags inside attribute values and strings, too.
  repo.expression = { patterns: [{ include: '#block' }, { include: '#special' }, repo.expression] };
  return {
    name: 'Svelte',
    scopeName: 'source.svelte',
    patterns: [
      { include: '#comment' },
      { include: '#doctype' },
      block(L, 'script', lang('ts', 'typescript'), 'source.ts'),
      block(L, 'script', '', 'source.js'),
      ...styles(L),
      { include: '#expression' },
      { include: '#tag-close' },
      { include: '#tag-open' },
      { include: '#entities' },
    ],
    repository: repo,
  };
}

// --- Vue --------------------------------------------------------------------

function vue() {
  const L = 'vue';
  const DIRECTIVE = R`(?<![\w:@#.-])(?:(v-[\w-]+)(?:(:)([\w-]+|\[[^\]]*\]))?|([:@#])([\w-]+|\[[^\]]*\]))((?:\.[\w-]+)*)`;
  const directiveCaptures = {
    1: { name: 'keyword.control.directive.vue' },
    2: { name: 'punctuation.separator.namespace.vue' },
    3: { name: 'entity.other.attribute-name.vue' },
    4: { name: 'keyword.control.directive.vue' },
    5: { name: 'entity.other.attribute-name.vue' },
    6: { patterns: [{ match: R`(\.)([\w-]+)`, captures: { 1: { name: 'punctuation.separator.modifier.vue' }, 2: { name: 'support.constant.modifier.vue' } } }] },
  };
  const repo = markupRepository(L, {
    expression: { scope: 'source.ts' },
    attributes: [
      // v-if="ready", :title="name", @click.prevent="save": the value is code.
      {
        begin: R`${DIRECTIVE}\s*(=)\s*(["'])`,
        beginCaptures: {
          ...directiveCaptures,
          7: { name: 'punctuation.separator.key-value.vue' },
          8: { name: 'punctuation.definition.string.begin.vue' },
        },
        end: R`(\8)`,
        endCaptures: { 1: { name: 'punctuation.definition.string.end.vue' } },
        name: 'meta.attribute.directive.vue',
        contentName: 'meta.embedded.expression.vue source.ts',
        patterns: [{ include: 'source.ts#expression' }],
      },
      { match: R`${DIRECTIVE}(?=[\s/>]|$)`, captures: directiveCaptures },
      { include: '#attribute-name' },
      { include: '#attribute-value' },
    ],
  });
  repo.mustache = {
    begin: R`\{\{`,
    end: R`\}\}`,
    beginCaptures: { 0: { name: 'punctuation.section.embedded.begin.vue' } },
    endCaptures: { 0: { name: 'punctuation.section.embedded.end.vue' } },
    name: 'meta.embedded.expression.vue',
    contentName: 'source.ts',
    patterns: [{ include: 'source.ts#expression' }],
  };
  repo['template-content'] = {
    patterns: [
      { include: '#comment' },
      { include: '#mustache' },
      { include: '#tag-close' },
      { include: '#tag-open' },
      { include: '#entities' },
    ],
  };
  // The blocks of a single file component start at the left edge, which
  // tells the outer <template> from the ones nested inside it.
  const top = (tag, when, inner, scope) => {
    const p = tagPunct(L);
    return {
      begin: R`^(<)(${tag})\b${when}`,
      beginCaptures: { 1: { name: p.begin }, 2: { name: `entity.name.tag.${tag}.html.vue` } },
      end: R`^(</)(${tag})\s*(>)`,
      endCaptures: { 1: { name: p.begin }, 2: { name: `entity.name.tag.${tag}.html.vue` }, 3: { name: p.end } },
      name: `meta.${tag}.vue`,
      patterns: [
        {
          begin: '(>)',
          beginCaptures: { 1: { name: p.end } },
          end: R`(?=^</${tag}\s*>)`,
          ...(scope ? { contentName: `meta.embedded.block.vue ${scope}` } : {}),
          patterns: [{ include: inner }],
        },
        { include: '#attributes' },
      ],
    };
  };
  return {
    name: 'Vue',
    scopeName: 'source.vue',
    patterns: [
      { include: '#comment' },
      top('template', lang('pug', 'jade'), 'text.pug', 'text.pug'),
      top('template', '', '#template-content'),
      top('script', lang('tsx'), 'source.tsx', 'source.tsx'),
      top('script', lang('ts', 'typescript'), 'source.ts', 'source.ts'),
      top('script', lang('jsx'), 'source.js', 'source.js'),
      top('script', '', 'source.js', 'source.js'),
      top('style', lang('scss'), 'source.css.scss', 'source.css.scss'),
      top('style', lang('less'), 'source.css.less', 'source.css.less'),
      top('style', '', 'source.css', 'source.css'),
      top('i18n', lang('ya?ml'), 'source.yaml', 'source.yaml'),
      top('i18n', '', 'source.json', 'source.json'),
      // Any other custom block keeps its tags colored.
      { include: '#tag-close' },
      { include: '#tag-open' },
    ],
    repository: repo,
  };
}

// --- MDX --------------------------------------------------------------------

function mdx() {
  const L = 'mdx';
  const repo = markupRepository(L, {
    expression: { scope: 'source.tsx' },
    attributes: [
      { include: '#expression' },
      { include: '#attribute-name' },
      { include: '#attribute-value' },
    ],
  });
  delete repo.doctype;
  return {
    name: 'MDX',
    scopeName: 'source.mdx',
    patterns: [
      {
        begin: R`\A(---)\s*$`,
        end: R`^(---|\.\.\.)\s*$`,
        beginCaptures: { 1: { name: 'punctuation.definition.frontmatter.mdx' } },
        endCaptures: { 1: { name: 'punctuation.definition.frontmatter.mdx' } },
        contentName: 'meta.embedded.block.frontmatter.mdx source.yaml',
        patterns: [{ include: 'source.yaml' }],
      },
      // import and export run to the next blank line.
      {
        begin: R`^(?=(?:import|export)\b)`,
        end: R`^(?=\s*$)`,
        name: 'meta.embedded.block.esm.mdx source.tsx',
        patterns: [{ include: 'source.tsx' }],
      },
      { include: 'text.html.markdown' },
    ],
    // Components and {expressions} anywhere in the Markdown, except in code.
    injections: {
      'L:source.mdx - (comment | string | markup.fenced_code | markup.inline.raw | markup.raw | meta.embedded | meta.tag.mdx)': {
        patterns: [
          { include: '#comment' },
          { include: '#expression' },
          { include: '#fragment' },
          { include: '#tag-close' },
          { include: '#tag-open' },
        ],
      },
    },
    repository: repo,
  };
}

// ---------------------------------------------------------------------------
// Template languages: their tags work anywhere in the file, inside HTML
// attributes, strings, <script> and <style> too, so they are injected over
// the HTML the file is written in.
// ---------------------------------------------------------------------------

// The inside of {{ }} and {% %} in Liquid, Nunjucks, Jinja and Twig.
function templateExpression(L, spec) {
  return {
    patterns: [
      { begin: '"', end: '"', name: `string.quoted.double.${L}`, patterns: [{ match: R`\\.`, name: `constant.character.escape.${L}` }] },
      { begin: "'", end: "'", name: `string.quoted.single.${L}`, patterns: [{ match: R`\\.`, name: `constant.character.escape.${L}` }] },
      { match: R`\b\d+(?:\.\d+)?\b`, name: `constant.numeric.${L}` },
      { match: R`\b(?:${spec.constants.join('|')})\b`, name: `constant.language.${L}` },
      // Tests, as in egg is not defined.
      {
        match: R`\b(is)\s+(?:(not)\s+)?([A-Za-z_]\w*)`,
        captures: { 1: { name: `keyword.operator.word.${L}` }, 2: { name: `keyword.operator.word.${L}` }, 3: { name: `support.function.test.${L}` } },
      },
      { match: R`\b(?:${spec.words.join('|')})\b`, name: `keyword.operator.word.${L}` },
      { match: R`\b(?:${spec.language.join('|')})\b`, name: `variable.language.${L}` },
      {
        match: R`(\|)\s*([A-Za-z_][\w]*)`,
        captures: { 1: { name: `punctuation.separator.filter.${L}` }, 2: { name: `support.function.filter.${L}` } },
      },
      { match: R`(\.)([A-Za-z_][\w-]*)`, captures: { 1: { name: `punctuation.accessor.${L}` }, 2: { name: `variable.other.property.${L}` } } },
      { match: R`([A-Za-z_][\w]*)(?=\s*\()`, name: `entity.name.function.${L}` },
      // Named arguments: limit: 5 in Liquid, and (name=value) elsewhere.
      spec.argument === ':'
        ? { match: R`([A-Za-z_][\w-]*)\s*(:)(?!:)`, captures: { 1: { name: `variable.parameter.${L}` }, 2: { name: `punctuation.separator.key-value.${L}` } } }
        : { match: R`([(,])\s*([A-Za-z_]\w*)\s*(=)(?!=)`, captures: { 1: { name: `punctuation.${L}` }, 2: { name: `variable.parameter.${L}` }, 3: { name: `keyword.operator.assignment.${L}` } } },
      { match: R`[A-Za-z_][\w${spec.hyphen ? '-' : ''}]*`, name: `variable.other.readwrite.${L}` },
      { match: R`==|!=|<=|>=|\?\?|\?:|\.\.|\*\*|//|[<>+\-*/%~?:=]`, name: `keyword.operator.${L}` },
      { match: R`[,()\[\]{}]`, name: `punctuation.${L}` },
    ],
  };
}

function templateGrammar(spec) {
  const L = spec.id;
  const tagWord = `keyword.control.${L}`;
  const embedded = `meta.template.expression.${L}`;
  const open = () => ({ name: `punctuation.section.embedded.begin.${L}` });
  const repo = {
    expression: templateExpression(L, spec),
    output: {
      begin: R`\{\{[-~+]?`,
      end: R`[-~+]?\}\}`,
      beginCaptures: { 0: open() },
      endCaptures: { 0: { name: `punctuation.section.embedded.end.${L}` } },
      name: embedded,
      patterns: [{ include: '#expression' }],
    },
    tag: {
      begin: R`(\{%[-~+]?)\s*([A-Za-z_]\w*)?`,
      end: R`[-~+]?%\}`,
      beginCaptures: { 1: open(), 2: { name: tagWord } },
      endCaptures: { 0: { name: `punctuation.section.embedded.end.${L}` } },
      name: embedded,
      patterns: [{ match: R`\b(?:${spec.tagWords.join('|')})\b`, name: tagWord }, { include: '#expression' }],
    },
    raw: {
      begin: R`(\{%[-~+]?)\s*(${spec.raw})\s*([-~+]?%\})`,
      end: R`(\{%[-~+]?)\s*(end${spec.raw})\s*([-~+]?%\})`,
      captures: { 1: open(), 2: { name: tagWord }, 3: { name: `punctuation.section.embedded.end.${L}` } },
      contentName: `meta.raw.${L}`,
      patterns: spec.base ? [{ include: spec.base }] : [],
    },
  };
  const injected = [];
  if (spec.hashComments) {
    repo.comment = {
      begin: R`\{#`,
      end: R`#\}`,
      name: `comment.block.${L}`,
      captures: { 0: { name: `punctuation.definition.comment.${L}` } },
    };
    injected.push({ include: '#comment' });
  }
  if (L === 'liquid') {
    repo.comment = {
      begin: R`(\{%-?)\s*(comment)\s*(-?%\})`,
      end: R`(\{%-?)\s*(endcomment)\s*(-?%\})`,
      name: 'comment.block.liquid',
    };
    repo['inline-comment'] = { begin: R`\{%-?\s*#`, end: R`-?%\}`, name: 'comment.line.number-sign.liquid' };
    // {% liquid %} holds one tag per line, without the braces.
    repo['liquid-tag'] = {
      begin: R`(\{%-?)\s*(liquid)\b`,
      end: R`-?%\}`,
      beginCaptures: { 1: open(), 2: { name: tagWord } },
      endCaptures: { 0: { name: 'punctuation.section.embedded.end.liquid' } },
      name: embedded,
      patterns: [
        { match: R`^\s*(#.*)$`, captures: { 1: { name: 'comment.line.number-sign.liquid' } } },
        { match: R`^\s*([a-z_]\w*)`, captures: { 1: { name: tagWord } } },
        { match: R`\b(?:${spec.tagWords.join('|')})\b`, name: tagWord },
        { include: '#expression' },
      ],
    };
    // Shopify sections keep JSON, JavaScript and CSS in their own tags.
    for (const [tag, scope] of [['schema', 'source.json'], ['javascript', 'source.js'], ['stylesheet', 'source.css'], ['style', 'source.css']]) {
      repo[`block-${tag}`] = {
        begin: R`(\{%-?)\s*(${tag})\s*(-?%\})`,
        end: R`(\{%-?)\s*(end${tag})\s*(-?%\})`,
        captures: { 1: open(), 2: { name: tagWord }, 3: { name: 'punctuation.section.embedded.end.liquid' } },
        contentName: `meta.embedded.block.liquid ${scope}`,
        patterns: [{ include: scope }],
      };
      injected.push({ include: `#block-${tag}` });
    }
    injected.push({ include: '#comment' }, { include: '#inline-comment' }, { include: '#liquid-tag' });
  }
  injected.push({ include: '#raw' }, { include: '#output' }, { include: '#tag' });
  return {
    name: spec.name,
    scopeName: spec.scope,
    patterns: spec.base ? [{ include: spec.base }] : [],
    injections: {
      [`L:${spec.scope} - (comment.block.${L} | comment.line.number-sign.${L} | ${embedded} | meta.raw.${L} | meta.embedded.block.${L})`]: { patterns: injected },
    },
    repository: repo,
  };
}

const JINJA_LIKE = {
  constants: ['true', 'false', 'True', 'False', 'none', 'None', 'null'],
  words: ['and', 'or', 'not', 'in', 'is'],
  language: ['loop', 'super', 'self', 'caller', 'varargs', 'kwargs'],
  tagWords: ['in', 'as', 'with', 'without', 'context', 'only', 'ignore', 'missing', 'recursive', 'scoped', 'required', 'from', 'import', 'else', 'elif', 'if'],
  argument: '=',
  raw: 'raw',
  hashComments: true,
};

const TEMPLATES = [
  {
    id: 'liquid', name: 'Liquid', extensions: ['.liquid'], scope: 'text.html.liquid', base: 'text.html.basic',
    constants: ['true', 'false', 'nil', 'null', 'empty', 'blank'],
    words: ['and', 'or', 'contains'],
    language: ['forloop', 'tablerowloop'],
    tagWords: ['in', 'with', 'as', 'for', 'reversed', 'else', 'elsif', 'when', 'by'],
    argument: ':',
    raw: 'raw',
    hyphen: true,
    comments: { block: ['{% comment %}', '{% endcomment %}'] },
  },
  {
    id: 'nunjucks', name: 'Nunjucks', extensions: ['.njk', '.nunjucks', '.njs'], scope: 'text.html.nunjucks', base: 'text.html.basic',
    ...JINJA_LIKE,
    comments: { block: ['{#', '#}'] },
  },
  {
    id: 'jinja-html', name: 'Jinja HTML', extensions: ['.html.j2', '.htm.j2', '.html.jinja', '.html.jinja2', '.jinja.html', '.j2.html'],
    scope: 'text.html.jinja', base: 'text.html.basic',
    ...JINJA_LIKE,
    comments: { block: ['{#', '#}'] },
  },
  {
    id: 'jinja', name: 'Jinja', extensions: ['.jinja', '.jinja2', '.j2'], scope: 'source.jinja',
    ...JINJA_LIKE,
    comments: { block: ['{#', '#}'] },
  },
  {
    id: 'twig', name: 'Twig', extensions: ['.twig', '.html.twig'], scope: 'text.html.twig', base: 'text.html.basic',
    ...JINJA_LIKE,
    words: ['and', 'or', 'not', 'in', 'is', 'matches', 'starts', 'ends', 'with', 'b-and', 'b-or', 'b-xor'],
    language: ['loop', '_self', '_context', '_charset'],
    raw: 'verbatim',
    comments: { block: ['{#', '#}'] },
  },
];

// EJS: <% JavaScript %> in HTML.
function ejs() {
  const L = 'ejs';
  return {
    name: 'EJS',
    scopeName: 'text.html.ejs',
    patterns: [{ include: 'text.html.basic' }],
    injections: {
      'L:text.html.ejs - (comment.block.ejs | meta.template.expression.ejs)': {
        patterns: [
          { match: R`<%%|%%>`, name: 'constant.character.escape.ejs' },
          { begin: R`<%#`, end: R`[-_]?%>`, name: 'comment.block.ejs', captures: { 0: { name: 'punctuation.definition.comment.ejs' } } },
          {
            begin: R`<%[_=-]?`,
            end: R`[-_]?%>`,
            beginCaptures: { 0: { name: `punctuation.section.embedded.begin.${L}` } },
            endCaptures: { 0: { name: `punctuation.section.embedded.end.${L}` } },
            name: 'meta.template.expression.ejs',
            contentName: 'source.js',
            patterns: [{ include: '#javascript' }],
          },
        ],
      },
    },
    // A tag often opens a block that a later tag closes, as in
    // <% if (x) { %> ... <% } %>. VS Code's JavaScript grammar would run on
    // past the %> looking for the }, so each tag is read on its own here.
    repository: {
      javascript: {
        patterns: [
          { begin: '"', end: R`"|$`, name: 'string.quoted.double.js', patterns: [{ match: R`\\.`, name: 'constant.character.escape.js' }] },
          { begin: "'", end: R`'|$`, name: 'string.quoted.single.js', patterns: [{ match: R`\\.`, name: 'constant.character.escape.js' }] },
          {
            begin: '`',
            end: '`',
            name: 'string.template.js',
            patterns: [
              { match: R`\\.`, name: 'constant.character.escape.js' },
              { begin: R`\$\{`, end: R`\}`, captures: { 0: { name: 'punctuation.definition.template-expression.js' } }, patterns: [{ include: '#javascript' }] },
            ],
          },
          { begin: R`/\*`, end: R`\*/`, name: 'comment.block.js' },
          { match: R`//.*?(?=[-_]?%>|$)`, name: 'comment.line.double-slash.js' },
          { match: R`\b(?:0[xX][0-9a-fA-F_]+|\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?n?)\b`, name: 'constant.numeric.js' },
          { match: R`\b(?:true|false|null|undefined|NaN|Infinity)\b`, name: 'constant.language.js' },
          { match: R`\b(?:this|super|locals)\b`, name: 'variable.language.js' },
          { match: R`\b(?:if|else|for|of|in|while|do|switch|case|default|break|continue|return|try|catch|finally|throw|await|yield|include)\b`, name: 'keyword.control.js' },
          { match: R`\b(?:var|let|const|function|async|class|new|delete|typeof|instanceof|void)\b`, name: 'storage.type.js' },
          { match: R`=>`, name: 'storage.type.function.arrow.js' },
          { match: R`(\.)\s*([A-Za-z_$][\w$]*)(?=\s*\()`, captures: { 1: { name: 'punctuation.accessor.js' }, 2: { name: 'entity.name.function.js' } } },
          { match: R`(\.)\s*([A-Za-z_$][\w$]*)`, captures: { 1: { name: 'punctuation.accessor.js' }, 2: { name: 'variable.other.property.js' } } },
          { match: R`[A-Za-z_$][\w$]*(?=\s*\()`, name: 'entity.name.function.js' },
          { match: R`[A-Za-z_$][\w$]*`, name: 'variable.other.readwrite.js' },
          { match: R`===|!==|==|!=|<=|>=|&&|\|\||\?\?|\+\+|--|[-+*/%=<>!?:&|^~]`, name: 'keyword.operator.js' },
          { match: R`[{}()\[\],;]`, name: 'punctuation.js' },
        ],
      },
    },
  };
}

// Blade: Laravel's {{ }} and @directives, with PHP inside, in HTML.
function blade() {
  const L = 'blade';
  const php = (begin, end, name = `meta.template.expression.${L}`) => ({
    begin,
    end,
    beginCaptures: { 0: { name: `punctuation.section.embedded.begin.${L}` } },
    endCaptures: { 0: { name: `punctuation.section.embedded.end.${L}` } },
    name,
    contentName: 'source.php',
    patterns: [{ include: 'source.php' }],
  });
  return {
    name: 'Blade',
    scopeName: 'text.html.php.blade',
    patterns: [{ include: 'text.html.basic' }],
    injections: {
      'L:text.html.php.blade - (comment.block.blade | meta.template.expression.blade | meta.embedded.block.blade | meta.raw.blade)': {
        patterns: [
          { begin: R`\{\{--`, end: R`--\}\}`, name: 'comment.block.blade', captures: { 0: { name: 'punctuation.definition.comment.blade' } } },
          // @{{ name }} and @@if print as they are.
          { match: R`@(?:\{\{.*?\}\}|\{!!.*?!!\}|@\w*)`, name: 'meta.escaped.blade' },
          php(R`\{!!`, R`!!\}`),
          php(R`\{\{`, R`\}\}`),
          {
            begin: R`(?<![\w@.])(@)(verbatim)\b`,
            end: R`(@)(endverbatim)\b`,
            captures: { 1: { name: 'punctuation.definition.keyword.blade' }, 2: { name: 'keyword.control.blade' } },
            contentName: 'meta.raw.blade',
            patterns: [{ include: 'text.html.basic' }],
          },
          {
            begin: R`(?<![\w@.])(@)(php)\b(?!\s*\()`,
            end: R`(@)(endphp)\b`,
            captures: { 1: { name: 'punctuation.definition.keyword.blade' }, 2: { name: 'keyword.control.blade' } },
            contentName: 'meta.embedded.block.blade source.php',
            patterns: [{ include: 'source.php' }],
          },
          {
            begin: R`(?<![\w@.])(@)([A-Za-z_]\w*)\s*(\()`,
            end: R`\)`,
            beginCaptures: {
              1: { name: 'punctuation.definition.keyword.blade' },
              2: { name: 'keyword.control.blade' },
              3: { name: 'punctuation.section.embedded.begin.blade' },
            },
            endCaptures: { 0: { name: 'punctuation.section.embedded.end.blade' } },
            name: 'meta.embedded.block.blade',
            contentName: 'source.php',
            patterns: [{ include: '#parens' }, { include: 'source.php' }],
          },
          // Not an Alpine @click="..." attribute or an email address.
          {
            match: R`(?<![\w@.])(@)([A-Za-z_]\w*)(?![\w.-]*\s*=)`,
            captures: { 1: { name: 'punctuation.definition.keyword.blade' }, 2: { name: 'keyword.control.blade' } },
          },
        ],
      },
    },
    repository: {
      parens: { begin: R`\(`, end: R`\)`, patterns: [{ include: '#parens' }, { include: 'source.php' }] },
    },
  };
}

// ---------------------------------------------------------------------------
// Language settings.
// ---------------------------------------------------------------------------

const QUOTES = ['"', "'", '`'];
function markupConfiguration({ comments, extraIndent, extraOutdent, quotes = QUOTES }) {
  const pairs = [['{', '}'], ['[', ']'], ['(', ')']];
  return {
    comments,
    brackets: [['<!--', '-->'], ['<', '>'], ...pairs],
    autoClosingPairs: [
      ...pairs.map(([open, close]) => ({ open, close })),
      ...quotes.map((q) => ({ open: q, close: q, notIn: ['string', 'comment'] })),
      { open: '<!--', close: ' -->', notIn: ['comment', 'string'] },
    ],
    surroundingPairs: [...pairs, ['<', '>'], ...quotes.map((q) => [q, q])],
    colorizedBracketPairs: pairs,
    wordPattern: R`(-?\d*\.\d\w*)|([^\s\`~!@#%^&*()=+\[{\]}\\|;:'",.<>/?]+)`,
    indentationRules: {
      increaseIndentPattern: R`<(?!\?|(?:${VOID})\b|[^>]*\/>)([-_.A-Za-z0-9:]+)(?=\s|>)\b[^>]*>(?!.*<\/\1>)|<!--(?!.*-->)|\{[^}"']*$${extraIndent ? `|${extraIndent}` : ''}`,
      decreaseIndentPattern: R`^\s*(<\/(?!html)[-_.A-Za-z0-9:]+\b[^>]*>|-->|\})${extraOutdent ? `|${extraOutdent}` : ''}`,
    },
    onEnterRules: [
      {
        beforeText: R`<(?!(?:${VOID}))([_:\w][_:\w\-.\d]*)([^/>]*(?!/)>)[^<]*$`,
        afterText: R`^<\/([_:\w][_:\w\-.\d]*)\s*>`,
        action: { indent: 'indentOutdent' },
      },
      { beforeText: R`<(?!(?:${VOID}))([_:\w][_:\w\-.\d]*)([^/>]*(?!/)>)[^<]*$`, action: { indent: 'indent' } },
    ],
  };
}

const HTML_COMMENTS = { blockComment: ['<!--', '-->'] };
const JINJA_INDENT = R`\{%[-+~]?\s*(?:if|elif|else|for|block|macro|call|filter|set(?![^%]*=)|raw|verbatim|with|embed|apply|autoescape|sandbox|spaceless|trans|cache|unless|case|when|capture|tablerow|paginate|form|schema|javascript|stylesheet|style|comment)\b(?!.*\{%[-+~]?\s*end)`;
const JINJA_OUTDENT = R`^\s*\{%[-+~]?\s*(?:end\w*|elif|elsif|else|when)\b`;

// ---------------------------------------------------------------------------
// The list build-grammars.mjs reads.
// ---------------------------------------------------------------------------

export const FRAMEWORKS = [
  {
    id: 'astro', name: 'Astro', extensions: ['.astro'], scope: 'source.astro',
    grammar: astro(),
    configuration: markupConfiguration({ comments: HTML_COMMENTS }),
    embedded: pick('source.ts', 'source.tsx', 'source.js', 'source.css', 'source.css.scss', 'source.css.less', 'source.json'),
    tokenTypes: { 'meta.embedded.expression': 'other' },
  },
  {
    id: 'svelte', name: 'Svelte', extensions: ['.svelte'], scope: 'source.svelte',
    grammar: svelte(),
    configuration: markupConfiguration({ comments: HTML_COMMENTS, extraIndent: R`\{[#:][^}]*\}\s*$`, extraOutdent: R`^\s*\{[/:]` }),
    embedded: pick('source.ts', 'source.js', 'source.css', 'source.css.scss', 'source.css.less'),
    tokenTypes: { 'meta.embedded.expression': 'other' },
  },
  {
    id: 'vue', name: 'Vue', extensions: ['.vue'], scope: 'source.vue',
    grammar: vue(),
    configuration: markupConfiguration({ comments: HTML_COMMENTS }),
    embedded: pick('source.ts', 'source.tsx', 'source.js', 'source.css', 'source.css.scss', 'source.css.less', 'source.json', 'source.yaml', 'text.pug'),
    tokenTypes: { 'meta.embedded.expression': 'other' },
  },
  {
    id: 'mdx', name: 'MDX', extensions: ['.mdx'], scope: 'source.mdx',
    grammar: mdx(),
    configuration: markupConfiguration({ comments: { blockComment: ['{/*', '*/}'] } }),
    embedded: pick('source.tsx', 'source.yaml'),
    tokenTypes: { 'meta.embedded.expression': 'other' },
  },
  ...TEMPLATES.map((spec) => ({
    id: spec.id, name: spec.name, extensions: spec.extensions, scope: spec.scope,
    grammar: templateGrammar(spec),
    configuration: {
      ...markupConfiguration({ comments: spec.comments, extraIndent: JINJA_INDENT, extraOutdent: JINJA_OUTDENT }),
      autoClosingPairs: [
        { open: '{', close: '}' }, { open: '[', close: ']' }, { open: '(', close: ')' },
        { open: '"', close: '"', notIn: ['string', 'comment'] }, { open: "'", close: "'", notIn: ['string', 'comment'] },
        { open: '<!--', close: ' -->', notIn: ['comment', 'string'] },
        // Typing { gives {}, so % and # only need their half of the end.
        { open: '{%', close: ' %', notIn: ['comment', 'string'] },
        ...(spec.hashComments ? [{ open: '{#', close: ' #', notIn: ['comment', 'string'] }] : []),
      ],
    },
    embedded: spec.base ? pick('source.css', 'source.js', ...(spec.id === 'liquid' ? ['source.json'] : [])) : {},
    tokenTypes: { [`meta.template.expression.${spec.id}`]: 'other' },
  })),
  {
    id: 'ejs', name: 'EJS', extensions: ['.ejs'], scope: 'text.html.ejs',
    grammar: ejs(),
    configuration: {
      ...markupConfiguration({ comments: { blockComment: ['<%#', '%>'] } }),
      autoClosingPairs: [
        { open: '{', close: '}' }, { open: '[', close: ']' }, { open: '(', close: ')' },
        { open: '"', close: '"', notIn: ['string', 'comment'] }, { open: "'", close: "'", notIn: ['string', 'comment'] },
        { open: '`', close: '`', notIn: ['string', 'comment'] },
        { open: '<!--', close: ' -->', notIn: ['comment', 'string'] },
        { open: '<%', close: ' %>', notIn: ['comment', 'string'] },
      ],
    },
    embedded: pick('source.js', 'source.css'),
    tokenTypes: { 'meta.template.expression.ejs': 'other' },
  },
  {
    id: 'blade', name: 'Blade', extensions: ['.blade.php'], scope: 'text.html.php.blade',
    grammar: blade(),
    configuration: markupConfiguration({
      comments: { blockComment: ['{{--', '--}}'] },
      extraIndent: R`^\s*@(?:if|elseif|else|unless|isset|empty|auth|guest|env|production|for|foreach|forelse|while|switch|case|default|section|push|prepend|once|component|slot|php|verbatim|can|cannot|error|fragment|session)\b(?!.*@end)`,
      extraOutdent: R`^\s*@(?:end\w+|else|elseif|empty|show|stop|append|overwrite|case|default)\b`,
    }),
    embedded: pick('source.php', 'source.js', 'source.css'),
    tokenTypes: { 'meta.template.expression.blade': 'other' },
  },
];
