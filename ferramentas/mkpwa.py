import os, json, time, hashlib
root = 'app'
skip_dirs = {'ferramentas', 'prints', '.git'}
files = []
for d, ds, fs in os.walk(root):
    ds[:] = [x for x in ds if x not in skip_dirs]
    for f in fs:
        p = os.path.relpath(os.path.join(d, f), root).replace(os.sep, '/')
        if p in ('sw.js', 't3d.html', 'body.bin', 'body.json') or p.endswith('.md'): continue
        files.append('./' + p)
files = sorted(files)
files.insert(0, './')
h = hashlib.sha1()
for f in files[1:]: h.update(open(os.path.join(root, f[2:]), 'rb').read())
ver = h.hexdigest()[:10]
open(os.path.join(root, 'sw.js'), 'w').write(open('sw.template.js').read().replace('__VERSION__', ver).replace('__FILES__', json.dumps(files)))
print(len(files), 'arquivos, versão', ver)
