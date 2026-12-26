"""小班：田纳西 STAR 实验 11,598 个孩子的记录 → assets/d-ban.js
用法：python3 tools/ban.py STAR.csv
数据：R 包 AER 的 STAR（Stock & Watson 整理自 Project STAR），经 https://github.com/vincentarelbundock/Rdatasets"""
import sys, json, numpy as np, pandas as pd
d = pd.read_csv(sys.argv[1]); G = ['k','1','2','3']; T = {'small':0,'regular':1,'regular+aide':2}
out = {'g': [], 'n': len(d)}
def fe(y, x, g):   # 学校内比较：同一所学校里小班减普通班
    f = pd.DataFrame({'y':y,'x':x,'g':g}).dropna(); f = f[f.groupby('g').x.transform('nunique')==2]
    yy = f.y-f.groupby('g').y.transform('mean'); xx = f.x-f.groupby('g').x.transform('mean')
    b = (xx*yy).sum()/(xx**2).sum(); e = yy-b*xx; k = f.g.nunique(); se = np.sqrt((e**2).sum()/(len(f)-k-1)/(xx**2).sum()); return b, se, len(f)
for g in G:
    t = d[['gender','ethnicity','star'+g,'read'+g,'math'+g,'lunch'+g,'schoolid'+g,'experience'+g]].copy()
    t.columns = ['sex','eth','c','r','m','l','s','x']; t = t.dropna(subset=['c','r','m']); t['y'] = t.r+t.m; t['t'] = t.c.map(T)
    sd = t.y[t.t>0].std()
    rec = {'g': g, 'n': int(len(t)), 'sd': round(sd,1), 'mean': [round(t.y[t.t==k].mean(),1) for k in range(3)], 'cnt': [int((t.t==k).sum()) for k in range(3)], 'cls': []}
    a = t[t.t<2]; b, se, n = fe(a.y, (a.t==0).astype(float), a.s); rec['fe'] = [round(b,2), round(se,2), n]
    a2 = t[t.t>0]; b, se, n = fe(a2.y, (a2.t==2).astype(float), a2.s); rec['aide'] = [round(b,2), round(se,2), n]
    rec['sub'] = {}
    for nm, q in {'黑人孩子':a.eth=='afam','白人孩子':a.eth=='cauc','领免费午餐':a.l=='free','不领免费午餐':a.l=='non-free','女孩':a.sex=='female','男孩':a.sex=='male'}.items():
        u = a[q]; b, se, n = fe(u.y, (u.t==0).astype(float), u.s); rec['sub'][nm] = [round(b/sd,3), round(se/sd,3), n]
    lu = t[t.t>0]; rec['lunchgap'] = round((lu.y[lu.l=='non-free'].mean()-lu.y[lu.l=='free'].mean())/sd,3)
    ex = t[t.t>0].dropna(subset=['x']); b, se, n = fe(ex.y, None if False else (ex.x>=3).astype(float), ex.s); rec['exp'] = [round(b/sd,3), round(se/sd,3), n]
    # 每个孩子：分数、班型、学校（重新抽签时只在同一所学校里换）
    t = t.sort_values('s'); sid = {v:i for i,v in enumerate(sorted(t.s.unique()))}
    rec['y'] = t.y.astype(int).tolist(); rec['t'] = ''.join(map(str,t.t)); rec['s'] = t.s.map(sid).tolist(); rec['l'] = ''.join('1' if v=='free' else '0' for v in t.l)
    out['g'].append(rec)
    print(g, {k:v for k,v in rec.items() if k not in 'ytsl'}, 'es', round(rec['fe'][0]/sd,3))
f = d.dropna(subset=['stark']); print('流动', {g: int(d['star'+g].notna().sum()) for g in G})
allfour = d.dropna(subset=['stark','star1','star2','star3']); print('四年都在', len(allfour))
sm = d[d.stark=='small']; out['stay'] = {g: d['star'+g].value_counts().to_dict() for g in G}
moved = ((d.stark=='regular')&(d.star1=='small')).sum(), ((d.stark=='small')&(d.star1.isin(['regular','regular+aide']))).sum(); print('换班', moved, 'K→1 留下', d[d.stark.notna()].star1.notna().mean())
json.dump(out, open('/tmp/b.json','w'), ensure_ascii=False, separators=(',',':')); open('assets/d-ban.js','w',encoding='utf8').write('window.BAN='+open('/tmp/b.json').read()+';')
