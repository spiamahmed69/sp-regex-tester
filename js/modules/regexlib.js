/* SP Regex Tester — pure regex logic (no DOM).
   Works in the browser as a plain script (window.RegexLib)
   and in Node for testing (module.exports). */
(function (root, factory) {
  var lib = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = lib;
  root.RegexLib = lib;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ---- Pattern library: 14 ready-made patterns, each with a working
     example that matches and an example that must NOT match. ---- */
  var PATTERNS = [
    { id: 'email', name: 'Email address', pattern: '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}',
      description: 'A common email shape: name, @, domain and a dot with at least two letters.',
      matchExample: 'siam@example.com', noMatchExample: 'hello@.com' },
    { id: 'url', name: 'Website URL', pattern: 'https?:\\/\\/(?:www\\.)?[a-zA-Z0-9-]+(?:\\.[a-zA-Z0-9-]+)+(?:\\/[^\\s]*)?',
      description: 'A web address starting with http:// or https://, with an optional path.',
      matchExample: 'https://spiamahmed69.github.io/sp-regex-tester/', noMatchExample: 'www.example.com' },
    { id: 'bd-mobile', name: 'Bangladeshi mobile number', pattern: '01[3-9]\\d{8}',
      description: 'An 11-digit Bangladeshi mobile number starting with 01, followed by 3–9.',
      matchExample: '01712345678', noMatchExample: '01112345678' },
    { id: 'date', name: 'Date (YYYY-MM-DD)', pattern: '\\d{4}-\\d{2}-\\d{2}',
      description: 'A date in year-month-day shape. It checks the shape only, not whether the date is real — 2026-13-45 would still match.',
      matchExample: '2026-11-30', noMatchExample: '30-11-2026' },
    { id: 'strong-password', name: 'Strong password', pattern: '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$',
      description: 'At least 8 characters with a lowercase letter, an uppercase letter, a digit and a symbol. Use it against a whole password, not a longer text.',
      matchExample: 'Siam@2026', noMatchExample: 'password1' },
    { id: 'hex-colour', name: 'Hex colour code', pattern: '#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3})?\\b',
      description: 'A # followed by 3 or 6 hexadecimal digits, for example #6D28D9.',
      matchExample: '#6D28D9', noMatchExample: '#GGG' },
    { id: 'ipv4', name: 'IPv4 address', pattern: '\\b(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)(?:\\.(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)){3}\\b',
      description: 'Four numbers from 0 to 255 separated by dots. Numbers above 255 do not match.',
      matchExample: '192.168.0.1', noMatchExample: '999.1.1.1' },
    { id: 'time-24h', name: 'Time (24-hour)', pattern: '\\b(?:[01]\\d|2[0-3]):[0-5]\\d\\b',
      description: 'A time from 00:00 to 23:59. Hours above 23 and minutes above 59 do not match.',
      matchExample: '14:30', noMatchExample: '25:99' },
    { id: 'username', name: 'Username (3–16 characters)', pattern: '^[a-zA-Z0-9_]{3,16}$',
      description: 'Letters, digits and underscores only, 3 to 16 characters. Use it against a whole username, not a longer text.',
      matchExample: 'sp_siam_1', noMatchExample: 'ab' },
    { id: 'number-commas', name: 'Number with commas', pattern: '\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?',
      description: 'A number written with thousand separators, for example 1,234,567. A plain number with no commas does not match.',
      matchExample: '1,234,567', noMatchExample: '1234' },
    { id: 'html-tag', name: 'HTML tag', pattern: '<\\/?[a-zA-Z][^>]*>',
      description: 'An opening or closing HTML tag, including its attributes.',
      matchExample: '<div class="box">', noMatchExample: '5 < 10' },
    { id: 'capital-word', name: 'Capitalised word', pattern: '\\b[A-Z][a-z]+\\b',
      description: 'A word that starts with a capital letter and continues with lowercase letters.',
      matchExample: 'Dhaka', noMatchExample: 'dhaka' },
    { id: 'hashtag', name: 'Hashtag', pattern: '#[a-zA-Z0-9_]+',
      description: 'A # followed by letters, digits or underscores.',
      matchExample: '#regex', noMatchExample: '# hello' },
    { id: 'taka-amount', name: 'Amount in Taka', pattern: '৳\\s?[\\d,]+(?:\\.\\d{2})?',
      description: 'An amount written with the Taka sign ৳, with optional commas and two decimal places.',
      matchExample: '৳1,500', noMatchExample: '1500' }
  ];

  var FLAG_INFO = {
    g: 'Global — find all matches, not just the first one.',
    i: 'Case-insensitive — A matches a, and a matches A.',
    m: 'Multiline — ^ and $ match the start and end of each line, not just the whole text.',
    s: 'Dot-all — the dot (.) also matches line breaks.',
    u: 'Unicode — the pattern is read as a sequence of Unicode code points.'
  };

  function compileRegex(source, flags) {
    try {
      return { regex: new RegExp(source, flags || ''), error: null };
    } catch (e) {
      return { regex: null, error: e.message };
    }
  }

  function toMatch(m) {
    var groups = [];
    for (var i = 1; i < m.length; i++) groups.push(m[i] === undefined ? null : m[i]);
    return { text: m[0], index: m.index, groups: groups };
  }

  /* Find matches. If the g flag is off, only the first match is returned.
     Empty matches are handled so the loop can never run forever. */
  function findMatches(source, flags, text) {
    var c = compileRegex(source, flags);
    if (c.error) return { matches: [], error: c.error, total: 0 };
    var re = c.regex;
    var matches = [];
    if (!re.global) {
      var m = re.exec(text);
      if (m) matches.push(toMatch(m));
      return { matches: matches, error: null, total: matches.length };
    }
    var mm;
    re.lastIndex = 0;
    while ((mm = re.exec(text)) !== null) {
      matches.push(toMatch(mm));
      if (mm[0] === '') re.lastIndex++;
      if (matches.length > 500) break; /* safety cap for very long texts */
    }
    return { matches: matches, error: null, total: matches.length };
  }

  function countMatches(source, flags, text) {
    var f = (flags || '').indexOf('g') === -1 ? (flags || '') + 'g' : (flags || '');
    var r = findMatches(source, f, text);
    if (r.error) return { count: -1, error: r.error };
    return { count: r.total, error: null };
  }

  function replaceText(source, flags, text, replacement) {
    var c = compileRegex(source, flags);
    if (c.error) return { result: null, error: c.error, replaced: 0 };
    var before = findMatches(source, flags, text); /* flags as given: without g this is 1 at most */
    var replaced = before.error ? 0 : before.total;
    return { result: text.replace(c.regex, replacement), error: null, replaced: replaced };
  }

  function runTestCase(tc) {
    var r = countMatches(tc.pattern, tc.flags || '', tc.text);
    if (r.error) return { pass: false, actual: null, error: r.error };
    return { pass: r.count === tc.expected, actual: r.count, error: null };
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* Highlight every match in the text with <mark>. Returns escaped HTML. */
  function highlightText(source, flags, text) {
    var f = (flags || '').indexOf('g') === -1 ? (flags || '') + 'g' : (flags || '');
    var r = findMatches(source, f, text);
    if (r.error) return { html: escapeHtml(text), error: r.error };
    var out = '';
    var pos = 0;
    r.matches.forEach(function (m) {
      out += escapeHtml(text.slice(pos, m.index));
      if (m.text === '') {
        out += '<mark class="empty" title="Empty match here"></mark>';
      } else {
        out += '<mark>' + escapeHtml(m.text) + '</mark>';
      }
      pos = m.index + m.text.length;
    });
    out += escapeHtml(text.slice(pos));
    return { html: out, error: null };
  }

  /* ---- Plain-language explainer: a small tokenizer for common regex. ----
     Anything it cannot explain is labelled "Not explained" — never invented. */
  var ESCAPES = {
    d: 'Matches a digit (0–9).',
    D: 'Matches any character that is not a digit.',
    w: 'Matches a word character — a letter, digit or underscore.',
    W: 'Matches any character that is not a word character.',
    s: 'Matches a whitespace character (space, tab or line break).',
    S: 'Matches any character that is not whitespace.',
    b: 'Matches a word boundary — the edge between a word character and a non-word character.',
    B: 'Matches a position that is not a word boundary.',
    n: 'Matches a line break (newline).',
    t: 'Matches a tab character.',
    r: 'Matches a carriage return.',
    '0': 'Matches the null character.'
  };

  function explainPattern(source) {
    var tokens = [];
    var i = 0;
    while (i < source.length) {
      var ch = source[i];
      if (ch === '^') {
        tokens.push({ part: '^', meaning: 'Matches the start of the string (or the start of a line when the m flag is on).' });
        i++;
      } else if (ch === '$') {
        tokens.push({ part: '$', meaning: 'Matches the end of the string (or the end of a line when the m flag is on).' });
        i++;
      } else if (ch === '.') {
        tokens.push({ part: '.', meaning: 'Matches any single character except a line break (with the s flag, a line break too).' });
        i++;
      } else if (ch === '\\') {
        var nx = source[i + 1];
        if (nx === undefined) {
          tokens.push({ part: '\\', meaning: 'A backslash at the end of the pattern. Not explained.' });
          i++;
        } else if (nx === 'x' && /^[0-9a-fA-F]{2}$/.test(source.slice(i + 2, i + 4))) {
          tokens.push({ part: source.slice(i, i + 4), meaning: 'Matches the character with hexadecimal code ' + source.slice(i + 2, i + 4) + '.' });
          i += 4;
        } else if (nx === 'u' && /^[0-9a-fA-F]{4}$/.test(source.slice(i + 2, i + 6))) {
          tokens.push({ part: source.slice(i, i + 6), meaning: 'Matches the Unicode character U+' + source.slice(i + 2, i + 6) + '.' });
          i += 6;
        } else if ((nx === 'p' || nx === 'P') && source[i + 2] === '{') {
          var close = source.indexOf('}', i + 3);
          if (close !== -1) {
            var prop = source.slice(i + 3, close);
            tokens.push({ part: source.slice(i, close + 1), meaning: nx === 'p'
              ? 'Matches a character with the Unicode property "' + prop + '".'
              : 'Matches a character without the Unicode property "' + prop + '".' });
            i = close + 1;
          } else {
            tokens.push({ part: source.slice(i, i + 2), meaning: 'Not explained.' });
            i += 2;
          }
        } else if (ESCAPES[nx] !== undefined) {
          tokens.push({ part: '\\' + nx, meaning: ESCAPES[nx] });
          i += 2;
        } else {
          tokens.push({ part: '\\' + nx, meaning: 'Matches the literal character "' + nx + '".' });
          i += 2;
        }
      } else if (ch === '[') {
        var j = i + 1;
        var negated = source[j] === '^';
        if (negated) j++;
        if (source[j] === ']') j++;
        while (j < source.length && source[j] !== ']') {
          if (source[j] === '\\') j++;
          j++;
        }
        if (j >= source.length) {
          tokens.push({ part: '[', meaning: 'An unclosed character set. Not explained.' });
          i++;
        } else {
          var setText = source.slice(i, j + 1);
          tokens.push({ part: setText, meaning: negated
            ? 'Matches any one character that is NOT in the set ' + setText + '.'
            : 'Matches any one character from the set ' + setText + '.' });
          i = j + 1;
        }
      } else if (ch === '(') {
        if (source.slice(i, i + 3) === '(?:') {
          tokens.push({ part: '(?:', meaning: 'Opens a non-capturing group — the group is used for grouping only and does not appear in the match list.' });
          i += 3;
        } else if (source.slice(i, i + 3) === '(?=') {
          tokens.push({ part: '(?=', meaning: 'Opens a lookahead — the text after this point must match what follows, but it is not part of the match.' });
          i += 3;
        } else if (source.slice(i, i + 3) === '(?!') {
          tokens.push({ part: '(?!', meaning: 'Opens a negative lookahead — the text after this point must NOT match what follows.' });
          i += 3;
        } else if (source.slice(i, i + 4) === '(?<=') {
          tokens.push({ part: '(?<=', meaning: 'Opens a lookbehind — the text before this point must match what follows.' });
          i += 4;
        } else if (source.slice(i, i + 4) === '(?<!') {
          tokens.push({ part: '(?<!', meaning: 'Opens a negative lookbehind — the text before this point must NOT match what follows.' });
          i += 4;
        } else if (source.slice(i, i + 3) === '(?<') {
          var end = source.indexOf('>', i + 3);
          if (end !== -1) {
            var name = source.slice(i + 3, end);
            tokens.push({ part: source.slice(i, end + 1), meaning: 'Opens a named capturing group called "' + name + '" — its match appears in the match list under that name.' });
            i = end + 1;
          } else {
            tokens.push({ part: '(', meaning: 'Opens a capturing group.' });
            i++;
          }
        } else {
          tokens.push({ part: '(', meaning: 'Opens a capturing group — whatever it matches appears in the match list as a group.' });
          i++;
        }
      } else if (ch === ')') {
        tokens.push({ part: ')', meaning: 'Closes the group.' });
        i++;
      } else if (ch === '*' || ch === '+' || ch === '?') {
        var word = ch === '*' ? 'Zero or more' : ch === '+' ? 'One or more' : 'Zero or one';
        var part = ch;
        var lazy = source[i + 1] === '?';
        if (lazy) { part += '?'; i++; }
        tokens.push({ part: part, meaning: word + ' of the previous item' + (lazy ? ', matching as few characters as possible (lazy).' : '.') });
        i++;
      } else if (ch === '{') {
        var m = /^\{(\d+)(,(\d*))?\}/.exec(source.slice(i));
        if (m) {
          var q = m[0];
          var lazyQ = source[i + q.length] === '?';
          var meaning;
          if (m[2] === undefined) meaning = 'Exactly ' + m[1] + ' of the previous item.';
          else if (m[3] === '') meaning = m[1] + ' or more of the previous item.';
          else meaning = 'Between ' + m[1] + ' and ' + m[3] + ' of the previous item.';
          if (lazyQ) { q += '?'; meaning = meaning.replace(/\.$/, ', matching as few characters as possible (lazy).'); }
          tokens.push({ part: q, meaning: meaning });
          i += q.length;
        } else {
          tokens.push({ part: '{', meaning: 'Matches the literal character "{".' });
          i++;
        }
      } else if (ch === '|') {
        tokens.push({ part: '|', meaning: 'Or — matches either the part before it or the part after it.' });
        i++;
      } else {
        tokens.push({ part: ch, meaning: 'Matches the literal character "' + ch + '".' });
        i++;
      }
    }
    return tokens;
  }

  return {
    PATTERNS: PATTERNS,
    FLAG_INFO: FLAG_INFO,
    compileRegex: compileRegex,
    findMatches: findMatches,
    countMatches: countMatches,
    replaceText: replaceText,
    runTestCase: runTestCase,
    explainPattern: explainPattern,
    escapeHtml: escapeHtml,
    highlightText: highlightText
  };
});
