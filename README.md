# SP Regex Tester

Free in-browser regular expression tester — test, replace and understand
regular expressions using the JavaScript RegExp engine. No account, no
sign-up, nothing you type leaves your device.

**Live site:** https://spiamahmed69.github.io/sp-regex-tester/
**GitHub:** https://github.com/spiamahmed69/sp-regex-tester
**Project 26 of the SP Siam Ahmed Projects collection.**

## What it does

- **Live matching** — type a pattern and test text; every match is highlighted
  as you type, with a list showing the match text, its index and captured groups.
- **Flags** — toggle `g`, `i`, `m`, `s`, `u`, with a plain-language note for
  each flag that is on.
- **Replace** — live replaced output with `$1`, `$&` and `$$` support, exactly
  as JavaScript does, plus a replacement count.
- **Pattern library** — 14 ready-made patterns (email, URL, Bangladeshi mobile
  number, date, strong password, hex colour, IPv4, 24-hour time, username,
  numbers with commas, HTML tag, capitalised word, hashtag, Taka amount),
  each with an example that matches and one that does not.
- **Plain-language explanations** — the current pattern is broken into pieces
  and each piece is explained in plain words. Anything the explainer cannot
  explain is labelled "Not explained", never guessed.
- **Saved test cases** — save a pattern with test text and the expected match
  count, then run all test cases at once and see PASS/FAIL. Stored only in
  this browser's local storage.

## Honest limits

- Uses JavaScript regex syntax only. Patterns from other languages mostly
  work, but lookarounds and character classes can differ.
- The date pattern checks the YYYY-MM-DD shape only, not whether the date
  is real (2026-13-45 would still match).
- Match listing stops at 500 matches so a very long text cannot freeze the page.
- SEO makes a page findable by Google; it does not guarantee a ranking,
  a position or a date. Google decides what to index and when.

## Pages

- `index.html` — the regex tester app
- `features.html` — feature list
- `how-to.html` — step-by-step guide
- `faq.html` — frequently asked questions (FAQPage JSON-LD)
- `developer.html` — about SP Siam Ahmed
- `404.html` — not-found page (noindex)

## Stack

HTML5 + CSS3 + Vanilla JavaScript (ES6+) only. No build step, no libraries,
no external network requests. All regex work happens in the browser.

## Developer

Developed by **SP Siam Ahmed** — Full Stack Web Developer, CEO Nlith Agency.
Project by Nlith Agency — https://nlith-agency.netlify.app/
