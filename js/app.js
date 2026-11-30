/* SP Regex Tester — DOM wiring. All regex work is done by RegexLib
   (js/modules/regexlib.js) using the JavaScript RegExp engine, in the browser. */
(function () {
  'use strict';

  var LS_TESTS = 'spRegexTester.testCases';
  var SAMPLE_TEXT = 'Contact SP Siam Ahmed at siam@example.com or visit https://spiamahmed69.github.io/sp-regex-tester/ on 2026-11-30 at 14:30. Call 01712345678. The brand colour is #6D28D9 and the price is ৳1,500. The server is at 192.168.0.1. Dhaka is the capital. #regex is fun. <div> is an HTML tag.';

  var $ = function (id) { return document.getElementById(id); };

  var patternInput, testInput, replaceInput, patternError, highlightOutput,
    matchCount, matchList, replaceOutput, replaceNote, libraryGrid, explainList,
    flagList, testCaseList, testResults, notice, toast;

  var toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2600);
  }
  function showNotice(msg) {
    notice.textContent = msg;
    notice.hidden = false;
  }
  function hideNotice() { notice.hidden = true; }

  function copyText(text, okMsg) {
    function done() { showToast(okMsg); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
    } else {
      fallbackCopy(text, done);
    }
  }
  function fallbackCopy(text, done) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); done(); } catch (e) { showToast('Copy did not work in this browser.'); }
    document.body.removeChild(ta);
  }

  function getFlags() {
    var f = '';
    ['g', 'i', 'm', 's', 'u'].forEach(function (flag) {
      if ($('flag-' + flag).checked) f += flag;
    });
    return f;
  }

  function debounce(fn, ms) {
    var t = null;
    return function () {
      clearTimeout(t);
      t = setTimeout(fn, ms);
    };
  }

  function renderMatches() {
    var source = patternInput.value;
    var flags = getFlags();
    var text = testInput.value;

    if (!source) {
      patternError.hidden = true;
      highlightOutput.textContent = text;
      matchCount.textContent = 'Type a pattern above to see matches.';
      matchList.innerHTML = '<li class="muted">No pattern yet.</li>';
      renderReplace();
      renderExplain();
      return;
    }

    var found = RegexLib.findMatches(source, flags, text);
    if (found.error) {
      patternError.textContent = 'Invalid pattern: ' + found.error;
      patternError.hidden = false;
      highlightOutput.textContent = text;
      matchCount.textContent = 'No matches — fix the pattern first.';
      matchList.innerHTML = '<li class="muted">No matches.</li>';
      replaceOutput.textContent = '';
      replaceNote.textContent = '';
      renderExplain();
      return;
    }
    patternError.hidden = true;

    var hl = RegexLib.highlightText(source, flags, text);
    highlightOutput.innerHTML = hl.html || '<span class="muted">Nothing to show yet — type some test text above.</span>';
    matchCount.textContent = found.total === 0
      ? 'No matches found.'
      : found.total + (found.total === 1 ? ' match found.' : ' matches found.') + (flags.indexOf('g') === -1 ? ' (Only the first match is shown because the g flag is off.)' : '');

    if (found.total === 0) {
      matchList.innerHTML = '<li class="muted">No matches.</li>';
    } else {
      matchList.innerHTML = found.matches.map(function (m, n) {
        var groups = m.groups.length === 0
          ? '<span class="muted">no groups</span>'
          : m.groups.map(function (g, gi) {
              return '<span class="group-chip">Group ' + (gi + 1) + ': <code>' + RegexLib.escapeHtml(g === null ? '(no match)' : g) + '</code></span>';
            }).join(' ');
        return '<li><span class="match-num">#' + (n + 1) + '</span> <code class="match-text">' +
          RegexLib.escapeHtml(m.text === '' ? '(empty match)' : m.text) + '</code> ' +
          '<span class="muted">at index ' + m.index + '</span> ' + groups + '</li>';
      }).join('');
    }
    renderReplace();
    renderExplain();
  }

  function renderReplace() {
    var source = patternInput.value;
    var flags = getFlags();
    var text = testInput.value;
    var replacement = replaceInput.value;
    if (!source) { replaceOutput.textContent = ''; replaceNote.textContent = ''; return; }
    var r = RegexLib.replaceText(source, flags, text, replacement);
    if (r.error) {
      replaceOutput.textContent = '';
      replaceNote.textContent = 'Fix the pattern first — ' + r.error;
      return;
    }
    replaceOutput.textContent = r.result;
    replaceNote.textContent = r.replaced === 0
      ? 'Nothing was replaced.'
      : r.replaced + (r.replaced === 1 ? ' replacement made.' : ' replacements made.') +
        (flags.indexOf('g') === -1 ? ' (Only the first match was replaced because the g flag is off.)' : '') +
        ' $1 inserts group 1, $& inserts the whole match, $$ inserts a literal $.';
  }

  function renderExplain() {
    var source = patternInput.value;
    var flags = getFlags();
    var html = '';
    if (!source) {
      explainList.innerHTML = '<li class="muted">Type a pattern above to see what each part means.</li>';
      flagList.innerHTML = '';
      return;
    }
    html = RegexLib.explainPattern(source).map(function (t) {
      return '<li><code>' + RegexLib.escapeHtml(t.part) + '</code><span>' + RegexLib.escapeHtml(t.meaning) + '</span></li>';
    }).join('');
    explainList.innerHTML = html;
    var flagHtml = '';
    ['g', 'i', 'm', 's', 'u'].forEach(function (flag) {
      if (flags.indexOf(flag) !== -1) {
        flagHtml += '<li><code>' + flag + '</code><span>' + RegexLib.escapeHtml(RegexLib.FLAG_INFO[flag]) + '</span></li>';
      }
    });
    flagList.innerHTML = flagHtml || '<li class="muted">No flags are on.</li>';
  }

  function renderLibrary() {
    libraryGrid.innerHTML = RegexLib.PATTERNS.map(function (p) {
      return '<article class="card pattern-card"><h3>' + RegexLib.escapeHtml(p.name) + '</h3>' +
        '<p class="pattern-code"><code>' + RegexLib.escapeHtml(p.pattern) + '</code></p>' +
        '<p>' + RegexLib.escapeHtml(p.description) + '</p>' +
        '<p class="fineprint">Matches: <code>' + RegexLib.escapeHtml(p.matchExample) + '</code><br>Does not match: <code>' + RegexLib.escapeHtml(p.noMatchExample) + '</code></p>' +
        '<button class="btn btn-small" type="button" data-pattern-id="' + p.id + '">Use this pattern</button></article>';
    }).join('');
    libraryGrid.querySelectorAll('[data-pattern-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var p = RegexLib.PATTERNS.find(function (x) { return x.id === btn.getAttribute('data-pattern-id'); });
        if (!p) return;
        patternInput.value = p.pattern;
        $('flag-g').checked = true;
        renderMatches();
        patternInput.focus();
        showToast('Pattern loaded: ' + p.name);
      });
    });
  }

  /* ---- Saved test cases (localStorage) ---- */
  function loadTests() {
    try {
      var raw = localStorage.getItem(LS_TESTS);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }
  function saveTests(arr) {
    try { localStorage.setItem(LS_TESTS, JSON.stringify(arr)); } catch (e) { /* storage full or blocked */ }
  }

  function renderTestCases() {
    var tests = loadTests();
    if (tests.length === 0) {
      testCaseList.innerHTML = '<li class="muted">No saved test cases yet. Add one below.</li>';
      return;
    }
    testCaseList.innerHTML = tests.map(function (tc) {
      return '<li><div><b>' + RegexLib.escapeHtml(tc.name) + '</b> — expects <b>' + tc.expected + '</b> match' + (tc.expected === 1 ? '' : 'es') + '<br>' +
        '<code>/' + RegexLib.escapeHtml(tc.pattern) + '/' + RegexLib.escapeHtml(tc.flags || '') + '</code> against <code>' + RegexLib.escapeHtml(tc.text) + '</code></div>' +
        '<div class="tc-actions"><button class="btn btn-small" type="button" data-run-id="' + tc.id + '">Run</button> ' +
        '<button class="btn btn-small btn-danger" type="button" data-del-id="' + tc.id + '">Delete</button></div></li>';
    }).join('');
    testCaseList.querySelectorAll('[data-run-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var tc = loadTests().find(function (x) { return x.id === btn.getAttribute('data-run-id'); });
        if (tc) runAndShow([tc]);
      });
    });
    testCaseList.querySelectorAll('[data-del-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        saveTests(loadTests().filter(function (x) { return x.id !== btn.getAttribute('data-del-id'); }));
        renderTestCases();
        showToast('Test case deleted.');
      });
    });
  }

  function runAndShow(tests) {
    if (tests.length === 0) {
      testResults.innerHTML = '<li class="muted">No test cases to run.</li>';
      return;
    }
    var passed = 0;
    testResults.innerHTML = tests.map(function (tc) {
      var r = RegexLib.runTestCase(tc);
      if (r.pass) passed++;
      var detail = r.error
        ? 'Error: ' + RegexLib.escapeHtml(r.error)
        : 'Got ' + r.actual + ' match' + (r.actual === 1 ? '' : 'es') + ', expected ' + tc.expected + '.';
      return '<li class="' + (r.pass ? 'pass' : 'fail') + '"><b>' + (r.pass ? 'PASS' : 'FAIL') + '</b> — ' +
        RegexLib.escapeHtml(tc.name) + ' — ' + detail + '</li>';
    }).join('');
    showNotice(passed + ' of ' + tests.length + ' test case' + (tests.length === 1 ? '' : 's') + ' passed.');
  }

  function init() {
    patternInput = $('patternInput');
    testInput = $('testInput');
    replaceInput = $('replaceInput');
    patternError = $('patternError');
    highlightOutput = $('highlightOutput');
    matchCount = $('matchCount');
    matchList = $('matchList');
    replaceOutput = $('replaceOutput');
    replaceNote = $('replaceNote');
    libraryGrid = $('libraryGrid');
    explainList = $('explainList');
    flagList = $('flagList');
    testCaseList = $('testCaseList');
    testResults = $('testResults');
    notice = $('notice');
    toast = $('toast');

    var run = debounce(renderMatches, 200);
    patternInput.addEventListener('input', run);
    testInput.addEventListener('input', run);
    replaceInput.addEventListener('input', debounce(renderReplace, 200));
    ['g', 'i', 'm', 's', 'u'].forEach(function (flag) {
      $('flag-' + flag).addEventListener('change', renderMatches);
    });

    $('loadSampleBtn').addEventListener('click', function () {
      testInput.value = SAMPLE_TEXT;
      patternInput.value = '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}';
      $('flag-g').checked = true;
      renderMatches();
      showToast('Sample text loaded — it is labelled as a sample.');
    });

    $('copyMatchesBtn').addEventListener('click', function () {
      var source = patternInput.value;
      var flags = getFlags();
      var found = RegexLib.findMatches(source, flags, testInput.value);
      if (found.error || found.total === 0) { showToast(found.error ? 'Fix the pattern first.' : 'No matches to copy.'); return; }
      var lines = found.matches.map(function (m, n) {
        var groups = m.groups.map(function (g, gi) { return 'group ' + (gi + 1) + '=' + (g === null ? '(no match)' : g); }).join(', ');
        return (n + 1) + '. "' + m.text + '" at index ' + m.index + (groups ? ' — ' + groups : '');
      });
      copyText(lines.join('\n'), 'Match list copied.');
    });

    $('copyReplaceBtn').addEventListener('click', function () {
      if (!replaceOutput.textContent) { showToast('Nothing to copy yet.'); return; }
      copyText(replaceOutput.textContent, 'Replaced text copied.');
    });

    $('clearAllBtn').addEventListener('click', function () {
      patternInput.value = '';
      testInput.value = '';
      replaceInput.value = '';
      renderMatches();
      hideNotice();
      showToast('Cleared.');
    });

    $('addTestCaseBtn').addEventListener('click', function () {
      var name = $('tcName').value.trim();
      var pattern = $('tcPattern').value;
      var flags = $('tcFlags').value.trim();
      var text = $('tcText').value;
      var expected = parseInt($('tcExpected').value, 10);
      if (!name) { showToast('Give the test case a name.'); return; }
      if (!pattern) { showToast('Enter a pattern for the test case.'); return; }
      if (isNaN(expected) || expected < 0) { showToast('Expected matches must be a whole number, 0 or more.'); return; }
      if (/[^gimsu]/.test(flags)) { showToast('Flags can only be g, i, m, s or u.'); return; }
      var tests = loadTests();
      tests.push({ id: 'tc-' + Date.now().toString(36), name: name, pattern: pattern, flags: flags, text: text, expected: expected });
      saveTests(tests);
      $('tcName').value = '';
      $('tcPattern').value = '';
      $('tcFlags').value = '';
      $('tcText').value = '';
      $('tcExpected').value = '';
      renderTestCases();
      showToast('Test case saved in this browser.');
    });

    $('runTestsBtn').addEventListener('click', function () { runAndShow(loadTests()); });
    $('clearTestsBtn').addEventListener('click', function () {
      saveTests([]);
      renderTestCases();
      testResults.innerHTML = '<li class="muted">Test results will appear here.</li>';
      hideNotice();
      showToast('All test cases cleared.');
    });

    renderLibrary();
    renderTestCases();
    renderMatches();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
