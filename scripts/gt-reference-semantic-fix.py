#!/usr/bin/env python3
"""One-shot deterministic cleanup for the GT reference branch."""

from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]


def replace_once(text: str, old: str, new: str, label: str) -> str:
    if text.count(old) != 1:
        raise SystemExit(f"{label}: expected exactly one match, found {text.count(old)}")
    return text.replace(old, new, 1)


php = ROOT / "wp-content/themes/gt-marketplace-theme/inc/reference-commerce.php"
text = php.read_text()
text = replace_once(
    text,
    " * @param array<int,string> $class Additional classes.\n",
    " * @param array<int,string> $additional_classes Additional classes.\n",
    "reference-commerce doc parameter",
)
text = replace_once(
    text,
    "function gt_marketplace_reference_product_post_classes( array $classes, array $class, int $product_id ): array {\n",
    "function gt_marketplace_reference_product_post_classes( array $classes, array $additional_classes, int $product_id ): array {\n    unset( $additional_classes );\n",
    "reference-commerce function parameter",
)

rating_pattern = re.compile(
    r"(\s*)<span class=\"gt-filter-chip is-active\"><\?php echo esc_html\( sprintf\( __\( '%d★ فأكثر', 'gt-marketplace-theme' \), \$rating \) \); \?></span><\?php endif; \?>"
)
match = rating_pattern.search(text)
if match is None:
    raise SystemExit("reference-commerce active rating label pattern not found")
indent = match.group(1)
rating_replacement = (
    f"{indent}<?php\n"
    f"{indent}/* translators: %d: minimum star rating shown by the active catalog filter. */\n"
    f"{indent}$rating_label = sprintf( __( '%d★ فأكثر', 'gt-marketplace-theme' ), $rating );\n"
    f"{indent}?>\n"
    f"{indent}<span class=\"gt-filter-chip is-active\"><?php echo esc_html( $rating_label ); ?></span><?php endif; ?>"
)
text = rating_pattern.sub(rating_replacement, text, count=1)

stars_pattern = re.compile(
    r"(\s*)<option value=\"<\?php echo esc_attr\( \(string\) \$stars \); \?>\" <\?php selected\( \$rating, \$stars \); \?>><\?php echo esc_html\( sprintf\( __\( '%d★ فأكثر', 'gt-marketplace-theme' \), \$stars \) \); \?></option><\?php endforeach; \?>"
)
match = stars_pattern.search(text)
if match is None:
    raise SystemExit("reference-commerce rating option pattern not found")
indent = match.group(1)
stars_replacement = (
    f"{indent}<?php\n"
    f"{indent}/* translators: %d: minimum star rating shown in a catalog filter option. */\n"
    f"{indent}$stars_label = sprintf( __( '%d★ فأكثر', 'gt-marketplace-theme' ), $stars );\n"
    f"{indent}?>\n"
    f"{indent}<option value=\"<?php echo esc_attr( (string) $stars ); ?>\" <?php selected( $rating, $stars ); ?>><?php echo esc_html( $stars_label ); ?></option><?php endforeach; ?>"
)
text = stars_pattern.sub(stars_replacement, text, count=1)
php.write_text(text)

interactions = ROOT / "wp-content/themes/gt-marketplace-theme/assets/js/reference-commerce-interactions.js"
text = interactions.read_text()
text = replace_once(
    text,
    "\t\tconst terms = searchPromptTerms();\n\t\tif (!terms.length) {\n\t\t\tterms.push(config.labels?.products || 'المنتجات');\n\t\t}\n",
    "\t\tconst terms = searchPromptTerms();\n\t\tif (!terms.length) {\n\t\t\treturn;\n\t\t}\n",
    "truthful search terms",
)
text = text.replace("document.activeElement !== input", "input.ownerDocument.activeElement !== input")
text = replace_once(
    text,
    "\t\t\tconst items = isRoot\n\t\t\t\t? tree\n\t\t\t\t: Array.isArray(category.children)\n\t\t\t\t\t? category.children\n\t\t\t\t\t: [];\n",
    "\t\t\tlet items = tree;\n\t\t\tif (!isRoot) {\n\t\t\t\titems = Array.isArray(category.children) ? category.children : [];\n\t\t\t}\n",
    "mobile drilldown nested ternary",
)
dots = """\t\tconst dots = document.createElement('span');
\t\tdots.className = 'gt-archive-gallery__dots';
\t\tconst dotNodes = images.map((_, index) => {
\t\t\tconst dot = document.createElement('i');
\t\t\tif (index === 0) {
\t\t\t\tdot.classList.add('is-active');
\t\t\t}
\t\t\tdots.append(dot);
\t\t\treturn dot;
\t\t});
\t\tgallery.append(dots);
\t\tcurrentMedia.replaceWith(gallery);

\t\tif (finePointer) {
\t\t\treturn;
\t\t}
"""
dots_replacement = """\t\tcurrentMedia.replaceWith(gallery);

\t\tif (finePointer) {
\t\t\treturn;
\t\t}

\t\tconst dots = document.createElement('span');
\t\tdots.className = 'gt-archive-gallery__dots';
\t\tconst dotNodes = images.map((_, index) => {
\t\t\tconst dot = document.createElement('i');
\t\t\tif (index === 0) {
\t\t\t\tdot.classList.add('is-active');
\t\t\t}
\t\t\tdots.append(dot);
\t\t\treturn dot;
\t\t});
\t\tgallery.append(dots);
"""
text = replace_once(text, dots, dots_replacement, "archive mobile gallery dots")
interactions.write_text(text)

ui = ROOT / "wp-content/themes/gt-marketplace-theme/assets/js/reference-ui.js"
text = ui.read_text()
old = """\t\t\t\tsections.forEach((section) => {
\t\t\t\t\tconst rail = section.querySelector(
\t\t\t\t\t\t'[data-gt-recently-viewed-rail]'
\t\t\t\t\t);
\t\t\t\t\tif (!rail) {
\t\t\t\t\t\treturn;
\t\t\t\t\t}
\t\t\t\t\trail.replaceChildren(...products.map(renderMiniProduct));
\t\t\t\t\tsection.hidden = false;
\t\t\t\t});
"""
new = """\t\t\t\tsections.forEach((recentSection) => {
\t\t\t\t\tconst rail = recentSection.querySelector(
\t\t\t\t\t\t'[data-gt-recently-viewed-rail]'
\t\t\t\t\t);
\t\t\t\t\tif (!rail) {
\t\t\t\t\t\treturn;
\t\t\t\t\t}
\t\t\t\t\trail.replaceChildren(...products.map(renderMiniProduct));
\t\t\t\t\trecentSection.hidden = false;
\t\t\t\t});
"""
ui.write_text(replace_once(text, old, new, "recently viewed shadowed section"))

gtbot = ROOT / "wp-content/themes/gt-marketplace-theme/assets/js/gtbot.js"
text = gtbot.read_text()
old = """\t\tconst minor = Number(prices.currency_minor_unit ?? 2);
\t\tconst raw = Number(prices.price);
\t\tif (!Number.isFinite(raw)) {
\t\t\treturn '';
\t\t}
\t\tconst amount = raw / 10 ** minor;
"""
new = """\t\tconst raw = Number(prices.price);
\t\tif (!Number.isFinite(raw)) {
\t\t\treturn '';
\t\t}
\t\tconst minor = Number(prices.currency_minor_unit ?? 2);
\t\tconst amount = raw / 10 ** minor;
"""
gtbot.write_text(replace_once(text, old, new, "GT Bot price ordering"))

polish = ROOT / "wp-content/themes/gt-marketplace-theme/assets/js/ui-polish.js"
polish.write_text(
    """(() => {\n\t'use strict';\n\n\t// Legacy rotating placeholder intentionally disabled. The reference commerce\n\t// search layer is the single source of truth and rotates verified WooCommerce\n\t// category/brand terms only.\n})();\n"""
)
