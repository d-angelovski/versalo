"""Build static files with the real public deployment URL."""
import pathlib, shutil, sys
from urllib.parse import urlsplit
root = pathlib.Path(__file__).resolve().parent.parent
if len(sys.argv) != 2 or urlsplit(sys.argv[1]).scheme not in ('http', 'https') or not urlsplit(sys.argv[1]).netloc:
    raise SystemExit('Usage: python scripts/build.py https://your-public-site.example/')
base = sys.argv[1].rstrip('/') + '/'
output = root / 'dist'
output.mkdir(exist_ok=True)
for name in ('og-image.png','favicon.svg'):
    shutil.copyfile(root / name, output / name)
shutil.copytree(root / 'assets', output / 'assets', dirs_exist_ok=True)
(output / 'index.html').write_text((root / 'index.html').read_text().replace('https://d-angelovski.github.io/versalo/', base), encoding='utf-8')
(output / '.nojekyll').touch()
print(f'Built {output} for {base}')
