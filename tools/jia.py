"""家境：PISA 八轮学生原始记录 → assets/d-jia.js、data/jiajing.csv
用法：python3 tools/jia.py <放 student_*.rds 的目录>
数据：https://github.com/kevinwang09/learningtower 的 student_full_data/（OECD PISA 公开微观数据的整理版）
每个学生用第一个可能值（PV1）；所有平均都按学生权重加权。"""
import sys, json, numpy as np, pandas as pd, pyreadr
S = sys.argv[1]
ZH = dict(l.split('|') for l in open('data/guojia.txt', encoding='utf8').read().split('\n') if '|' in l)
SKIP = {'QES','QRS','QSC','QUK','QUC','QUE','QUD','BFL','BFR','ZZZ','QAR','QAZ','QMC','QMR','QRT','QHP','QTN','QVE','YUG','QUR'}
def wm(x, w): return float((x*w).sum()/w.sum()) if len(x) else float('nan')
def wls(x, y, w):
    mx, my = wm(x, w), wm(y, w); sxy = wm((x-mx)*(y-my), w); sxx = wm((x-mx)**2, w); syy = wm((y-my)**2, w)
    return sxy/sxx, sxy*sxy/sxx/syy, np.sqrt(syy), np.sqrt(sxx)
def icc(y, g, w):
    d = pd.DataFrame({'y': y, 'g': g, 'w': w}); d['w'] = d.w/d.w.mean()
    G = d.groupby('g'); n = G.w.sum(); m = G.apply(lambda t: np.average(t.y, weights=t.w))
    ok = G.size() > 4; n, m = n[ok], m[ok]; d = d[d.g.isin(n.index)]
    k, N = len(n), n.sum(); gm = np.average(m, weights=n)
    ssb = (n*(m-gm)**2).sum(); ssw = (d.w*(d.y-d.g.map(m))**2).sum()
    msb, msw = ssb/(k-1), ssw/(N-k); n0 = (N-(n**2).sum()/N)/(k-1)
    vb = max(0, (msb-msw)/n0); return vb/(vb+msw)
def wq(x, w, q):
    o = np.argsort(x); c = np.cumsum(w[o]); return x[o][np.searchsorted(c, q*c[-1]).clip(0, len(x)-1)]
BK = {'0-10':0,'0':0,'1-10':0,'11-25':1,'11-50':1.5,'26-100':2,'51-100':2,'101-200':3,'101-250':3,'201-500':4,'251-500':4,'more than 500':5}
out, rows, sample, world, books = {}, [], [], {}, {}
keep = {}
rng = np.random.default_rng(2026)
for y in [2000,2003,2006,2009,2012,2015,2018,2022]:
    d = pyreadr.read_r(f'{S}/{y}.rds')[None]; d['country'] = d.country.astype(str).replace('ROM','ROU')
    d = d[~d.country.isin(SKIP)]
    a = d.dropna(subset=['math','escs']).copy()
    # 全体参测学生：每个国家和地区权重相同
    a['ew'] = a.stu_wgt/a.groupby('country').stu_wgt.transform('sum')
    world[y] = [round(float(v),1) for v in wq(a.math.values, a.ew.values, np.arange(1,100)/100)]
    out[y] = {}
    for c, t in a.groupby('country'):
        x, m, w = t.escs.values, t.math.values, t.stu_wgt.values
        b, r2, sd, sx = wls(x, m, w)
        o = np.argsort(x, kind='stable'); cw = np.cumsum(w[o])/w.sum(); dec = np.minimum((cw*10).astype(int), 9)
        dx = [wm(x[o][dec==i], w[o][dec==i]) for i in range(10)]; dy = [wm(m[o][dec==i], w[o][dec==i]) for i in range(10)]
        q25, q75 = wq(x, w, .25), wq(m, w, .75); poor = x <= q25
        res = float(w[poor & (m >= q75)].sum()/w[poor].sum())
        ic = icc(m, t.school_id.values, w)
        full = d[d.country == c]
        mt = full.dropna(subset=['math']); rd = full.dropna(subset=['read']); sc = full.dropna(subset=['science'])
        rec = dict(n=int(len(full)), m=round(wm(mt.math.values, mt.stu_wgt.values),1), r=round(wm(rd.read.values, rd.stu_wgt.values),1), s=round(wm(sc.science.values, sc.stu_wgt.values),1),
                   b=round(b,1), r2=round(r2,3), sd=round(sd,1), icc=round(ic,3), res=round(res,3), e=round(wm(x,w),2),
                   x=[round(v,2) for v in dx], y=[round(v,1) for v in dy])
        out[y][c] = rec
        rows.append([y, c, ZH.get(c, c), rec['n'], rec['m'], rec['r'], rec['s'], rec['b'], rec['r2'], rec['icc'], rec['res'], rec['y'][0], rec['y'][9]])
    if y >= 2003: keep[y] = a.dropna(subset=['book'])[['country','book','math','stu_wgt']].copy()
    print(y, len(d), len(out[y]), sorted(set(out[y])-set(ZH)))
    if y == 2022:
        e = a.dropna(subset=['book','gender'])
        for c, t in e.groupby('country'):
            t = t.sample(min(70, len(t)), random_state=int(rng.integers(1e9)), weights='stu_wgt')
            xs = a[a.country == c]
            o = np.argsort(xs.escs.values); cw = np.cumsum(xs.stu_wgt.values[o])/xs.stu_wgt.sum()
            for _, r in t.iterrows():
                p = cw[np.searchsorted(xs.escs.values[o], r.escs).clip(0, len(cw)-1)]
                sample.append([c, 0 if r.gender=='female' else 1, int(BK[str(r.book).lower()]*2), round(r.escs,2), int(round(p*100)), int(round(r.math))])
# 书：只用 2003 到 2022 每一轮都参加的国家和地区，免得名单变了造成假象
common = set.intersection(*[set(k.country) for k in keep.values()]); print('七轮都在', len(common))
for y, k in keep.items():
    k = k[k.country.isin(common)].copy(); k['ew'] = k.stu_wgt/k.groupby('country').stu_wgt.transform('sum'); k['b'] = k.book.astype(str).str.lower().map(BK).astype(int)
    books[y] = [[round(wm(g.math.values, g.ew.values),1), round(float(g.ew.sum()/k.ew.sum()),4)] for _, g in k.groupby('b')]; print(y, books[y])
rng.shuffle(sample)
sample = [[s[0]]+[float(v) if i==2 else int(v) for i, v in enumerate(s[1:])] for s in sample]
pd.DataFrame(rows, columns='年份,代码,参测国家或地区,学生数,数学,阅读,科学,家境每高一格多几分,家境解释的比例,校际差异占比,寒门出秀,最穷一成数学,最富一成数学'.split(',')).to_csv('data/jiajing.csv', index=False, encoding='utf-8-sig')
total = sum(v['n'] for y in out.values() for v in y.values()); print('total', total, len(sample))
J=lambda v: None if isinstance(v,float) and v!=v else v
for Y in out.values():
    for v in Y.values(): v['r']=J(v['r']); v['s']=J(v['s'])
json.dump({'zh': {k:v for k,v in ZH.items() if any(k in o for o in out.values())}, 'y': out, 'w': world, 'bk': books, 'sm': sample, 'n': total, 'nb': len(common)}, open('/tmp/jia.json','w'), ensure_ascii=False, separators=(',',':'))
open('assets/d-jia.js','w',encoding='utf8').write('window.JIA='+open('/tmp/jia.json').read()+';')
