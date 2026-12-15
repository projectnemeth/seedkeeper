#!/usr/bin/env python3
"""Build Seedkeeper: concatenate JS, transpile for old Safari (iOS 12/13), inline into index.html."""
import subprocess, os, json, hashlib, sys
ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, 'src')
OUT = os.path.join(ROOT, 'dist')
os.makedirs(OUT, exist_ok=True)
order = ['core.js', 'art.js', 'art2.js', 'world.js', 'valley.js', 'learn.js', 'learn2.js', 'ui.js', 'story.js', 'chapter2.js', 'chapter3.js', 'main.js']
order = [f for f in order if os.path.exists(os.path.join(SRC, f))]
js = '(function () {\n' + '\n'.join(open(os.path.join(SRC, f)).read() for f in order) + '\n})();\n'
open(os.path.join(ROOT, 'bundle.raw.js'), 'w').write(js)
r = subprocess.run(['npx', '--yes', 'esbuild', os.path.join(ROOT, 'bundle.raw.js'), '--target=safari10', '--log-level=warning'], capture_output=True, text=True)
if r.returncode != 0:
    print(r.stderr); sys.exit(1)
if r.stderr.strip(): print(r.stderr)
code = r.stdout
css = open(os.path.join(SRC, 'style.css')).read()
html = open(os.path.join(SRC, 'index.template.html')).read().replace('/*CSS*/', css).replace('/*JS*/', code.replace('</script', '<\\/script'))
open(os.path.join(OUT, 'index.html'), 'w').write(html)
ver = hashlib.md5(html.encode()).hexdigest()[:8]
sw = open(os.path.join(SRC, 'sw.js')).read().replace('__VERSION__', ver)
open(os.path.join(OUT, 'sw.js'), 'w').write(sw)
manifest = {
    "name": "Seedkeeper", "short_name": "Seedkeeper", "start_url": "./index.html", "scope": "./",
    "display": "standalone", "orientation": "any", "background_color": "#2f7a2e", "theme_color": "#2f7a2e",
    "icons": [{"src": "icon-192.png", "sizes": "192x192", "type": "image/png"}, {"src": "icon-512.png", "sizes": "512x512", "type": "image/png"}]
}
json.dump(manifest, open(os.path.join(OUT, 'manifest.json'), 'w'), indent=2)
print('built', len(html), 'bytes, version', ver)
