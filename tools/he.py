"""合算：六组可以重算的元分析数据 → assets/d-he.js
用法：python3 tools/he.py <metadat/data-raw 目录>
数据：https://github.com/wviechtb/metadat"""
import sys, json, shlex, math
R = sys.argv[1]
def rd(n):
    L = [l for l in open(f'{R}/dat.{n}.txt', encoding='utf8').read().split('\n') if l.strip()]
    h = shlex.split(L[0]); return [dict(zip(h, shlex.split(l.replace("'", "’")))) for l in L[1:]]
f = lambda v: None if v in ('NA','') else float(v)
z = lambda r, n: (math.atanh(r), 1/(n-3))
S = {}
S['raudenbush1985'] = [[d['author'], int(d['year']), f(d['yi']), f(d['vi']), f(d['weeks']), ''] for d in rd('raudenbush1985')]
S['kalaian1996'] = [[d['study'], int(d['year']), f(d['yi']), f(d['vi']), f(d['hrs']), '语文' if d['outcome']=='verbal' else '数学'] for d in rd('kalaian1996')]
B = rd('bangertdrowns2004')
for d in B: n = f(d['ni']); d['y'] = round((1-3/(4*n-9))*f(d['di']),2); d['v'] = (8+d['y']**2)/(2*n)   # 小样本校正，与 metadat 的做法一致
S['bangertdrowns2004'] = [[d['author'], int(d['year']), d['y'], d['v'], f(d['length']), ''] for d in B]
S['konstantopoulos2011'] = [['第 '+d['district']+' 学区，第 '+d['study']+' 校', int(d['year']), f(d['yi']), f(d['vi']), None, ''] for d in rd('konstantopoulos2011')]
S['crede2010'] = [['研究 '+d['studyid'], int(d['year']), *z(f(d['ri']), f(d['ni'])), None, '理科' if d['class']=='science' else ''] for d in rd('crede2010') if d['criterion']=='grade']
S['cohen1981'] = [[d['study'].rsplit(' ',1)[0], int(d['study'].rsplit(' ',1)[1][:4]), *z(f(d['ri']), f(d['ni'])), f(d['ni']), ''] for d in rd('cohen1981')]
def dl(k):
    w = [1/a[3] for a in k]; m = sum(x*a[2] for x,a in zip(w,k))/sum(w); q = sum(x*(a[2]-m)**2 for x,a in zip(w,k)); c = sum(w)-sum(x*x for x in w)/sum(w); t = max(0,(q-len(k)+1)/c)
    w = [1/(a[3]+t) for a in k]; m = sum(x*a[2] for x,a in zip(w,k))/sum(w); return round(m,3), round(math.sqrt(1/sum(w)),3), round(t,3)
for k,v in S.items(): print(k, len(v), dl(v), '' if k not in('crede2010','cohen1981') else 'r=%.3f'%math.tanh(dl(v)[0]))
for k in S: S[k] = [[a[0],a[1],round(a[2],4),round(a[3],5),a[4],a[5]] for a in S[k]]
open('assets/d-he.js','w',encoding='utf8').write('window.HE='+json.dumps(S, ensure_ascii=False, separators=(',',':'))+';')
