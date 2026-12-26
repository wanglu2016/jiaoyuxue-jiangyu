"""疆域图的底本与版面：data/zi/*.txt → assets/d-zi.js（条目与格子）、assets/d-bihua.js（笔画）、data/zi.csv
用法：python3 tools/jiangyu.py <hanzi-writer-data 目录>
笔画数据：npm pack hanzi-writer-data@2.0.1（取自 Make Me a Hanzi，字形出自文鼎公众楷体，Arphic Public License）
版面：每个国分到恰好够用的格子（最小代价分配），国与国之间按大陆留出海峡；国内按年代从国都往外排，大字占四格。"""
import sys, glob, json, re, csv, numpy as np
from scipy.optimize import linear_sum_assignment
from pypinyin import pinyin, Style
HZ = sys.argv[1]; W, H = 49, 27
SEED = {'脑':(7,9.6),'理解':(14,8.2),'记忆':(5.2,15),'成长':(12,14),'自学':(9.4,19.8),'动机':(15.4,20),'同伴':(17.8,15),
 '读写':(20.8,3.6),'课程':(27.6,3.6),'评价':(33.2,6.6),'教师':(40.2,6.8),'教法':(22.6,9.8),'数理':(28.4,10.4),'思想':(24.8,17),
 '学校':(35.6,12.8),'公平':(44.6,11.4),'大学':(33,19),'制度':(41.6,18.2),'差异':(39.6,24.4),'终身':(32,24.8),'机器':(24.4,24),'方法':(17,25),'外语':(10,25.2)}
LAND = {'学':'脑 理解 记忆 成长 自学 动机 同伴','教':'读写 课程 评价 教师 教法 数理 思想','校':'学校 公平 大学 制度 差异 终身','机':'机器','法':'方法','外':'外语'}
GRP = {p:g for g,ps in LAND.items() for p in ps.split()}
OK = {frozenset(x) for x in [('同伴','思想'),('数理','学校'),('思想','大学'),('评价','学校'),('教师','公平')]}
PY = {'诘':'jié','卷':'juàn','荷':'hè','缝':'féng','省':'xǐng','长':'zhǎng','行':'xíng','觉':'jué','难':'nán','乐':'lè','差':'chā','教':'jiāo','假':'jià','分':'fēn','相':'xiāng','似':'sì','号':'hào','强':'qiáng','重':'chóng','给':'gěi','系':'xì','匹':'pǐ','馈':'kuì','校':'xiào','盲':'máng','数':'shù','背':'bèi','泥':'ní','了':'liǎo','量':'liàng','散':'sǎn','会':'huì','种':'zhǒng','都':'dū','藏':'cáng','间':'jiàn','期':'qī','车':'chē','抓':'zhuā','汗':'hán','降':'jiàng','露':'lù','划':'huà','宿':'sù','稷':'jì','聘':'pìn','释':'shì'}
nat, Z = [], []
for f in sorted(glob.glob('data/zi/[0-9]*.txt'))[1:]:
    for l in open(f, encoding='utf8').read().strip().split('\n'):
        a = l.split('|')
        if l[0] == '#': nat.append(dict(n=a[0][1:], en=a[1], t=a[2])); continue
        a += ['']*(11-len(a)); c, name, en, who, y, pl, mk, big, frm, txt, note = a[:11]; y = int(y)
        ms = [[m[0], int(m[1:]) if len(m) > 1 else y] for m in mk.split(',')] if mk else []
        Z.append(dict(c=c, p=len(nat)-1, n=name, en=en, w=who, y=y, l=pl, m=ms, b=1 if big else 0, f=frm, t=txt, k=note,
                      py=PY.get(c) or pinyin(c, style=Style.TONE)[0][0]))
rng = np.random.default_rng(7)
def smooth(a, k):
    for _ in range(k): a = (np.roll(a,1,0)+np.roll(a,-1,0)+np.roll(a,1,1)+np.roll(a,-1,1)+a)/5
    return a
noise = smooth(rng.normal(size=(H,W)), 3); noise = noise/noise.std()
need = [sum(4 if z['b'] else 1 for z in Z if z['p']==i) + len(nat[i]['n']) for i in range(len(nat))]
yy, xx = np.mgrid[0:H,0:W]; cy, cx = yy+.5, xx+.5
blocked = ((cx < 14) & (cy < 5.4)) | ((cx > 34.6) & (cy < 3.8)) | ((cx < 6.6) & (cy > 18.8))   # 给书名、导航、图例留海
edge = (xx < 1)|(xx >= W-1)|(yy < 1)|(yy >= H-1)
pen = np.zeros((len(nat),H,W))
slots = np.concatenate([[i]*n for i,n in enumerate(need)])
for it in range(90):
    cost = np.empty((len(nat),H,W))
    for i,n in enumerate(nat):
        sx, sy = SEED[n['n']]; r = np.sqrt(need[i]/np.pi)
        cost[i] = ((cx-sx)**2+(cy-sy)**2)/r**1.2 + noise*.9 + pen[i] + blocked*60 + edge*14
    r_, c_ = linear_sum_assignment(cost[slots].reshape(len(slots),-1))
    own = -np.ones((H,W), int); own.reshape(-1)[c_] = slots
    bad = 0
    for y in range(H):
        for x in range(W):
            a = own[y,x]
            if a < 0: continue
            for dy,dx in ((0,1),(1,0),(1,1),(1,-1)):
                v, u = y+dy, x+dx
                if 0<=v<H and 0<=u<W and own[v,u]>=0 and own[v,u]!=a:
                    b = own[v,u]; A, B = nat[a]['n'], nat[b]['n']
                    if GRP[A]!=GRP[B] and frozenset((A,B)) not in OK: bad += 1; pen[a,y,x] += .7; pen[b,v,u] += .7; pen[b,y,x] += .7; pen[a,v,u] += .7
    if not bad: break
print('need', sum(need), '迭代', it, '海峡冲突', bad)
def comps(mask):
    seen = set(); out = []
    for s in zip(*np.nonzero(mask)):
        if s in seen: continue
        q = [s]; seen.add(s); k = []
        while q:
            y,x = q.pop(); k.append((y,x))
            for dy,dx in ((0,1),(1,0),(0,-1),(-1,0)):
                t = (y+dy,x+dx)
                if 0<=t[0]<H and 0<=t[1]<W and mask[t] and t not in seen: seen.add(t); q.append(t)
        out.append(k)
    return sorted(out, key=len, reverse=True)
for i in range(len(nat)):      # 零散的飞地并回去
    C = comps(own==i)
    for k in C[1:]:
        for c in k:
            own[c] = -1; best = None
            for v in range(H):
                for u in range(W):
                    if own[v,u] < 0 and not blocked[v,u] and any(0<=v+a<H and 0<=u+b<W and own[v+a,u+b]==i for a,b in ((0,1),(1,0),(0,-1),(-1,0))) \
                       and all(not(0<=v+a<H and 0<=u+b<W and own[v+a,u+b]>=0 and GRP[nat[own[v+a,u+b]]['n']]!=GRP[nat[i]['n']]) for a in (-1,0,1) for b in (-1,0,1)):
                        d = cost[i,v,u]
                        if best is None or d < best[0]: best = (d,v,u)
            own[best[1],best[2]] = i
print('连成一片', all(len(comps(own==i))==1 for i in range(len(nat))))
CAP = []
for i,n in enumerate(nat):
    cells = [(int(y),int(x)) for y,x in zip(*np.nonzero(own==i))]; L = len(n['n'])
    my, mx = np.mean([c[0] for c in cells]), np.mean([c[1] for c in cells]); items = sorted([z for z in Z if z['p']==i], key=lambda z: z['y'])
    big = [z for z in items if z['b']]; small = [z for z in items if not z['b']]
    best = None
    for trial in range(6000):
        free = set(cells); caps = [c for c in cells if all((c[0]+k,c[1]) in free for k in range(L))]
        w = np.array([np.exp(-((c[0]+L/2-.5-my)**2+(c[1]-mx)**2)/2.2) for c in caps]); c0 = caps[rng.choice(len(caps), p=w/w.sum())]
        for k in range(L): free.discard((c0[0]+k,c0[1]))
        oy, ox = c0[0]+L/2, c0[1]+.5; pl = []; ok = True; s = 0
        for z in big:
            cand = [c for c in free if (c[0]+1,c[1]) in free and (c[0],c[1]+1) in free and (c[0]+1,c[1]+1) in free]
            if not cand: ok = False; break
            d = np.array([np.hypot(c[0]+1-oy, c[1]+1-ox) for c in cand]); p = np.exp(-(d-d.min())/.5); c = cand[rng.choice(len(cand), p=p/p.sum())]
            for a in (0,1):
                for b in (0,1): free.discard((c[0]+a,c[1]+b))
            pl.append(c); s += np.hypot(c[0]+1-oy, c[1]+1-ox)
        if not ok: continue
        s += .6*np.hypot(oy-my-.5, ox-mx-.5)*len(big)**.5
        if best is None or s < best[0]: best = (s, c0, pl, free, oy, ox)
    assert best, n['n']
    _, c0, pl, free, oy, ox = best; CAP.append([c0[1], c0[0]])
    for z,c in zip(big, pl): z['x'], z['g'] = c[1], c[0]
    # 小字：越老离国都越近；同时让有来历关系的挨近一点
    fr = sorted(free, key=lambda c: np.hypot(c[0]+.5-oy, c[1]+.5-ox))
    dr = np.array([np.hypot(c[0]+.5-oy, c[1]+.5-ox) for c in fr]); rk = np.sort(dr)
    n['_fr'] = fr; n['_dr'] = dr
    for z,c in zip(small, fr): z['x'], z['g'] = c[1], c[0]
idx = {z['c']:z for z in Z}
E = [(f, z['c']) for z in Z for f in z['f']]
nb = {z['c']:[] for z in Z}
for a,b in E: nb[a].append(b); nb[b].append(a)
pos = lambda z: np.array([z['x']+(1 if z['b'] else .5), z['g']+(1 if z['b'] else .5)])
def c1(z, i, rank, n):
    q = np.array([z['x']+.5, z['g']+.5]); s = sum(min(9, np.hypot(*(q-pos(idx[o])))) for o in nb[z['c']])
    d = np.hypot(z['g']+.5-CAPC[i][0], z['x']+.5-CAPC[i][1]); return .55*s + 2.6*abs(d-target[i][rank])
CAPC = [(c[1]+len(n['n'])/2, c[0]+.5) for c,n in zip(CAP,nat)]; target = [np.sort(n['_dr']) for n in nat]
for sweep in range(40):       # 国内两两换位
    ch = 0
    for i,n in enumerate(nat):
        sm = sorted([z for z in Z if z['p']==i and not z['b']], key=lambda z: z['y'])
        for a in range(len(sm)):
            for b in range(a+1, len(sm)):
                A, B = sm[a], sm[b]; e0 = c1(A,i,a,n)+c1(B,i,b,n)
                A['x'],B['x'] = B['x'],A['x']; A['g'],B['g'] = B['g'],A['g']
                if c1(A,i,a,n)+c1(B,i,b,n) < e0-1e-9: ch += 1
                else: A['x'],B['x'] = B['x'],A['x']; A['g'],B['g'] = B['g'],A['g']
    if not ch: break
grid = [[' 　' for _ in range(W)] for _ in range(H)]
g2 = np.full((H,W), '·')
for i,n in enumerate(nat):
    for k,ch in enumerate(n['n']): g2[CAP[i][1]+k, CAP[i][0]] = '■'
for z in Z:
    for a in range(2 if z['b'] else 1):
        for b in range(2 if z['b'] else 1): g2[z['g']+a, z['x']+b] = z['c']
print('\n'.join(''.join(r).replace('·','　') for r in g2)); assert (g2!='·').sum()==sum(need)
for i,n in enumerate(nat): n['x'], n['y'] = CAP[i]; n['g'] = GRP[n['n']]; n.pop('_fr'); n.pop('_dr')
out = dict(W=W, H=H, nat=nat, zi=[{k:v for k,v in z.items() if v not in ('', []) or k in 'xg'} for z in Z])
ke = []
for l in open('data/ke.txt', encoding='utf8').read().strip().split('\n'):
    a = l.split('|')
    if l[0] == '#': ke.append(dict(t=a[0][1:], s=a[1], z=[]))
    else: ke[-1]['z'].append(a)
out['ke'] = ke
open('assets/d-zi.js','w',encoding='utf8').write('window.ZI='+json.dumps(out, ensure_ascii=False, separators=(',',':'))+';')
with open('data/zi.csv','w',encoding='utf-8-sig',newline='') as f:
    w = csv.writer(f); w.writerow('字,拼音,国,名称,英文,人,年,地,批,来自,说明,批语'.split(','))
    NM = {'双':'站得最稳','圈':'站得住','点':'看情形','问':'还在争','叉':'不成立'}
    for z in Z: w.writerow([z['c'],z['py'],nat[z['p']]['n'],z['n'],z['en'],z['w'],z['y'],z['l'],'；'.join(f'{y}年 {NM[m]}' for m,y in z['m']),z['f'],z['t'],z['k']])
# 笔画：坐标减半取整，y 轴翻正（0 在上），每个字 512×512
extra = '教育学与习科疆域图' + ''.join(n['n'] for n in nat)
try: extra += ''.join(l.split('|')[0] for l in open('data/shengzi.txt',encoding='utf8') if '|' in l)
except FileNotFoundError: pass
B = {}
for ch in dict.fromkeys(''.join(z['c'] for z in Z)+extra):
    d = json.load(open(f'{HZ}/{ch}.json', encoding='utf8')); S = []
    for s in d['strokes']:
        t = re.findall(r'[A-Z]|-?\d+(?:\.\d+)?', s); o = ''; k = 0
        for v in t:
            if v.isalpha(): o += v; k = 0
            else:
                q = round((float(v) if k%2==0 else 900-float(v))/2); o += (' ' if k and q >= 0 else '')+str(q); k += 1
        S.append(o)
    B[ch] = [S, [[c for p in m for c in (round(p[0]/2), round((900-p[1])/2))] for m in d['medians']]]
open('assets/d-bihua.js','w',encoding='utf8').write('window.BIHUA='+json.dumps(B, ensure_ascii=False, separators=(',',':'))+';')
print(len(Z), len(B))

open('assets/d-shengzi.js','w',encoding='utf8').write('window.SHENGZI='+json.dumps([l.strip().split('|') for l in open('data/shengzi.txt',encoding='utf8') if '|' in l], ensure_ascii=False)+';')
