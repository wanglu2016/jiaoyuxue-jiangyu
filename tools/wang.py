"""遗忘：一万名 Anki 用户各自拟合出的 FSRS-6 参数 → assets/d-wang.js
用法：python3 tools/wang.py FSRS-6-recency.jsonl
数据：https://github.com/open-spaced-repetition/srs-benchmark 的 result/ 目录。只取汇总后的参数，不含任何复习记录。"""
import sys, json, numpy as np, base64
R = [json.loads(l) for l in open(sys.argv[1])]
W = np.array([list(r['parameters'].values())[0] for r in R]); n = np.array([r['size'] for r in R])
print(W.shape, '复习条数中位', np.median(n), '合计', n.sum())
print('中位参数', np.round(np.median(W,0),4).tolist())
S0, dec = W[:,2], W[:,20]
def ret(t, S, d): f = 0.9**(-1/d)-1; return (1+f*t/S)**(-d)
for t in [1,2,6,7,30,31,365]:
    q = np.percentile(ret(t,S0,dec),[5,10,25,50,75,90,95]); print(t, np.round(q,3))
r30 = ret(30,S0,dec); o = np.argsort(r30)
# 按“三十天后还剩多少”排成一万人的队，每人存 S0（对数）与衰减指数
a = np.clip(np.round((np.log10(S0[o])+3)/6*65535),0,65535).astype('<u2'); b = np.clip(np.round(dec[o]*65535),0,65535).astype('<u2')
# 代表性的几个人：分位附近各取一整套参数的中位数
rep = {}
for nm, (lo, hi) in {'慢':(.80,.90),'中':(.45,.55),'快':(.10,.20)}.items():
    k = o[int(lo*len(o)):int(hi*len(o))]; rep[nm] = np.round(np.median(W[k],0),4).tolist()
json.dump({'n':len(R),'rev':int(n.sum()),'S':base64.b64encode(a.tobytes()).decode(),'d':base64.b64encode(b.tobytes()).decode(),'med':np.round(np.median(W,0),4).tolist(),'rep':rep}, open('/tmp/w.json','w'), ensure_ascii=False, separators=(',',':'))
open('assets/d-wang.js','w',encoding='utf8').write('window.WANG='+open('/tmp/w.json').read()+';')
print(rep)
