"""读图：从别的数据里算出来的几件事 → assets/d-dutu.js
用法：python3 tools/dutu.py <zhishi-jiangyu 目录> <放 yos.csv、gedu.csv 的目录>
zhishi-jiangyu：https://github.com/wanglu2016/zhishi-jiangyu（OpenAlex 全库普查）
yos.csv、gedu.csv：https://github.com/owid/owid-datasets 里的 Years of Schooling、Global education"""
import sys, json, csv, numpy as np, pandas as pd
K, O = sys.argv[1:3]
Z = json.loads(open('assets/d-zi.js', encoding='utf8').read()[10:-1]); F = {}
last = lambda z: z['m'][-1][0] if z.get('m') else '空'
F['pi'] = [[n['n'], *[sum(1 for z in Z['zi'] if z['p']==i and last(z)==m) for m in '双圈点问叉空']] for i,n in enumerate(Z['nat'])]
X = [[z['c'], z['n'], z['y'], z['m'][-1][1]] for z in Z['zi'] if last(z)=='叉']; lag = sorted(b-a for _,_,a,b in X if b>a)
F['cha'] = sorted(X, key=lambda r: r[3]-r[2]); print('叉', len(X), '有先后', len(lag), '中位', np.median(lag), lag)
d = pd.read_csv(f'{O}/gedu.csv'); F['shang'] = [[int(a), float(b)] for a,b in zip(d.iloc[:,1], d.iloc[:,2])]
y = pd.read_csv(f'{O}/yos.csv'); y.columns = ['c','y','v']; y.loc[y.c=='Korea','c'] = 'South Korea'; P = y.pivot_table(index='y', columns='c', values='v'); F['nian'] = {}
for en,zh in {'China':'中国','Japan':'日本','South Korea':'韩国','India':'印度','United Kingdom':'英国','United States':'美国','Brazil':'巴西','Finland':'芬兰'}.items():
    s = P[en].dropna(); c = s.cummax().drop_duplicates(); f = lambda k: float(np.interp(k, c.values, c.index)) if c.iloc[0] < k else None
    F['nian'][zh] = {'s': [[int(a), round(float(b),2)] for a,b in s.items()], 'y1': f(1), 'y6': f(6)}; print(zh, f(1), f(6), (f(6)-f(1)) if f(1) else None, s.iloc[-1])
z = np.load(f'{K}/data/census/census.npz'); T = pd.read_csv(f'{K}/data/topics.csv'); v = z['vol'].astype(float); e = (T.nation=='edu').values; i = lambda a: a-1980
a = v[:, i(2014):i(2016)+1].sum(1); b = v[:, i(2024):i(2025)+1].sum(1); R = T[e].copy(); R['a'] = a[e]/a[e].sum()*100; R['b'] = b[e]/b[e].sum()*100; R['n'] = b[e]
R['ra'] = R.a.rank(ascending=False).astype(int); R['rb'] = R.b.rank(ascending=False).astype(int)
top = R[(R.rb <= 14)|(R.ra <= 14)].sort_values('b', ascending=False); F['ti'] = [[r.zh, r.en, round(r.a,3), round(r.b,3), int(r.ra), int(r.rb), int(r.n)] for r in top.itertuples()]; print(top[['zh','a','b','ra','rb','n']].to_string())
F['fen'] = [[y0, round(float(v[e][:, i(y0)].sum()/v[:, i(y0)].sum()*100),2)] for y0 in range(1980,2027)]
NM = {'edu':'教育','ai':'人工智能','cs':'计算机','med':'医学','econ':'经济','law':'法律','psych':'心理','soc':'社会','math':'数学','lit':'文学','biz':'管理','pub':'公共卫生','elec':'电子','hist':'历史','phil':'哲学'}
F['ai'] = {}; inc = []
for n in T.nation.unique():
    m = (T.nation==n).values; q = z['men'][m].sum(0)/z['absn'][m].sum(0)*100; inc.append((n, round(q[-1]-q[i(2022)],1), round(q[i(2022)],2), round(q[-1],2)))
    if n in NM and n!='ai': F['ai'][NM[n]] = [round(float(x),2) for x in q[i(2015):]]
print(sorted(inc, key=lambda r:-r[1])[:8]); print('教育份额', F['fen'][0], F['fen'][-2:], 'AI', F['ai']['教育'])
json.dump(F, open('/tmp/du.json','w'), ensure_ascii=False, separators=(',',':')); open('assets/d-dutu.js','w',encoding='utf8').write('window.DUTU='+open('/tmp/du.json').read()+';')
