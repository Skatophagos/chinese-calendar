#!/usr/bin/env python3
"""Put the whole page into one file: python3 tools/build_single.py [output]
Reads index.html, engine.js, app.js and data.json; writes chinese-calendar.html."""
import pathlib, sys
root = pathlib.Path(__file__).resolve().parent.parent
read = lambda n: (root / n).read_text(encoding='utf8')
page = read('index.html')
data = read('data.json').strip().replace('<', '\\u003c')      # nothing in the data can close the script
parts = {'<script src="engine.js"></script>': '<script>\n' + read('engine.js') + '</script>',
         '<script src="app.js"></script>': '<script>window.CAL_DATA=' + data + '</script>\n<script>\n' + read('app.js') + '</script>'}
for tag, text in parts.items():
    assert page.count(tag) == 1, tag
    assert text.lower().count('</script') == text.count('<script'), 'a script contains its own closing tag'
    page = page.replace(tag, text)
out = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else root / 'chinese-calendar.html'
out.write_text(page, encoding='utf8')
print(out.name, len(page.encode()) // 1024, 'KB')
