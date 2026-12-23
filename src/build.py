# Builds the site. Run from the repo root: python3 src/build.py
# Scripts get a fingerprint in their file name, so a page can never be paired with a script from another version.
# The previous two versions stay online for anyone whose browser still holds an older page.
import hashlib,os,re,shutil,subprocess,glob
THREE=os.environ.get('THREE','/home/claude/w/npm/x/t180/package/build');ES=os.environ.get('ESBUILD','/home/claude/w/eb/package/bin/esbuild')
h=lambda b:hashlib.sha256(b).hexdigest()[:10]
os.makedirs('js',exist_ok=True)
for f in('three.module.min.js','three.core.min.js'):shutil.copy(f'{THREE}/{f}','src/')
subprocess.run([ES,'src/rocket.js','--bundle','--minify','--format=esm','--target=es2020','--outfile=js/_r.js','--log-level=error'],check=True)
for f in glob.glob('src/three.*'):os.remove(f)
b=open('js/_r.js','rb').read();rocket=f'rocket.{h(b)}.js';os.replace('js/_r.js','js/'+rocket)
s=open('src/site.js').read().replace('./rocket.min.js','./'+rocket);open('js/_s.js','w').write(s)
m=subprocess.run([ES,'js/_s.js','--minify','--target=es2020','--log-level=error'],check=True,capture_output=True).stdout;os.remove('js/_s.js');site=f'site.{h(m)}.js';open('js/'+site,'wb').write(m)
t=open('src/index.html').read().replace('<script src="site.js"></script>',f'<script src="js/{site}" defer></script>')
def v(x):
    p=x.group(2)
    return x.group(0) if not os.path.exists(p) else f'{x.group(1)}{p}?v={h(open(p,"rb").read())[:8]}{x.group(3)}'
t=re.sub(r'((?:src|poster|data-src|data-small|srcset)=")([^"?:]+\.(?:jpg|webp|mp4))(")',v,t)
t=re.sub(r'(url\()([^)"?:]+\.(?:jpg|woff2))(\))',v,t)
t=re.sub(r'(<link rel="preload" href=")([^"?]+\.woff2)(")',v,t)
assert 'site.js"' not in t.replace(site,'');open('index.html','w').write(t)
for k in('site','rocket'):
    for old in sorted(glob.glob(f'js/{k}.*.js'),key=os.path.getmtime)[:-3]:os.remove(old)
print(site,rocket,len(t))
