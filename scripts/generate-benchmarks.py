#!/usr/bin/env python3
"""Build a source-pinned archive from an upstream Strata-HotRod checkout.
Usage: python scripts/generate-benchmarks.py /path/to/upstream [commit]
Only extract Markdown tables; all other files remain linked in the original repository.
"""
import json, re, sys, subprocess
from pathlib import Path

root = Path(sys.argv[1])
revision = sys.argv[2] if len(sys.argv) > 2 else subprocess.check_output(
    ['git', '-C', str(root), 'rev-parse', 'HEAD'], text=True).strip()
if not re.fullmatch(r'[a-f0-9]{40}', revision):
    raise ValueError('Expected a full upstream commit SHA')
out = Path('docs/generated/benchmarks')
out.mkdir(parents=True, exist_ok=True)
base = f'https://github.com/sangharshadhyeta/Strata-HotRod/blob/{revision}/'
# Connector exports may optionally supply the complete tracked file manifest.
manifests = sorted(root.glob('tree-*.json'))
if manifests:
    tracked = sorted(set(x['path'] for p in manifests for x in json.loads(p.read_text()) if x['type']=='blob'))
else:
    tracked = subprocess.check_output(['git','-C',str(root),'ls-files'],text=True).splitlines()

def clean(s):
    s = re.sub(r'\[([^\]]+)\]\([^)]*\)', r'\1', s)
    return s.replace('**','').replace('`','').strip()

def tables(path):
    if not path.is_file():
        return []
    lines = path.read_text(encoding='utf-8',errors='replace').splitlines()
    def cells(line): return [clean(c) for c in re.split(r'(?<!\\)\|', line.strip().strip('|'))]
    heading, result, i = '', [], 0
    while i < len(lines):
        line=lines[i].strip()
        if line.startswith('#'): heading = clean(line.lstrip('#').strip())
        if '|' in line and i+1<len(lines) and re.fullmatch(r'[\s|:\-]+',lines[i+1]) and '-' in lines[i+1]:
            headers=cells(line)
            i+=2
            rows=[]
            while i<len(lines) and '|' in lines[i] and lines[i].strip():
                row=cells(lines[i]); i+=1
                if len(row)==len(headers): rows.append(row)
            if rows and any(re.search(r'\d', v) for row in rows for v in row):
                result.append({'heading':heading,'columns':headers,'rows':rows})
        else: i+=1
    return result

groups={}
for p in tracked:
    m=re.match(r'bench/results/([^/]+)/',p)
    if m: groups.setdefault(m[1],[]).append(p)
extra=['README.md','docs/RESULTS-rco-35b-15dec.md','docs/AMD_HIP_PERFORMANCE.md','docs/A770_SPEED_SPEC.md','docs/SPEC-loop-speed.md','docs/benchmarks/windows-zen2-gfx1030-workers.md','docs/benchmarks/2026-09-29-gfx1100.json','docs/benchmarks/2026-10-01-gfx1100-0.1.31.json']
for p in extra:
    if (root/p).exists() or p in tracked: groups['reference-'+Path(p).stem]=[p]
records=[]
for name,paths in sorted(groups.items(),reverse=True):
    docs=[]
    for p in paths:
        # All top-level Markdown reports: nested raw artifacts are linked rather than reinterpreted.
        if p.lower().endswith('.md') and (p.count('/')<=3):
            f=root/p
            if f.is_file():
                title=next((clean(l.lstrip('#').strip()) for l in f.read_text(errors='replace').splitlines() if l.startswith('# ')),Path(p).name)
                docs.append({'path':p,'title':title,'tables':tables(f)})
    readme=next((d for d in docs if d['path'].endswith('/README.md')),None)
    title=(readme or (docs[0] if docs else {})).get('title',name.replace('-',' '))
    date=re.match(r'\d{4}-\d{2}-\d{2}',name)
    records.append({'id':name,'title':title,'date':date[0] if date else '', 'kind':'Community' if 'community' in name else 'Upstream / technical', 'documents':docs,'files':paths})
for old in out.glob('part-*.json'): old.unlink()
for i in range(0,len(records),10):
    (out/f'part-{i//10:02}.json').write_text(json.dumps(records[i:i+10],ensure_ascii=False,separators=(',',':'))+'\n')
(out/'meta.json').write_text(json.dumps({'revision':revision,'sourceBase':base,'groups':len(records),'resultFolders':len([x for x in groups if not x.startswith('reference-')]),'files':sum(len(x['files']) for x in records),'tables':sum(len(d['tables']) for r in records for d in r['documents'])},indent=2)+'\n')
print((out/'meta.json').read_text())
