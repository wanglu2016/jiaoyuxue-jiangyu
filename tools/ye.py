"""分页的外壳：python3 tools/ye.py 把 tools/ye/*.html 里的正文套上共用的头尾，写到根目录"""
import glob, os, re
T = '''<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{t} · 教育学与学习科学疆域图</title>
<meta name="description" content="{d}">
<meta property="og:title" content="{t} · 教育学与学习科学疆域图">
<meta property="og:description" content="{d}">
<meta property="og:image" content="https://wanglu2016.github.io/jiaoyuxue-jiangyu/assets/{img}">
<meta name="theme-color" content="#fdfefc">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="assets/fonts/fonts.css">
<link rel="stylesheet" href="assets/base.css">
{css}</head>
<body class="ye">
<header class="tou"><div><a class="ming" href="index.html">教育学与学习科学疆域图</a><nav class="dao"></nav></div></header>
<main>
{body}
</main>
<footer class="jiao"><div>
{foot}
<p><a href="https://github.com/wanglu2016/jiaoyuxue-jiangyu">源码、数据与说明</a> · 同一系列：<a href="https://wanglu2016.github.io/xinlixue-jiangyu/">心理学</a>、<a href="https://wanglu2016.github.io/shenjingkexue-jiangyu/">神经科学</a>、<a href="https://wanglu2016.github.io/shehuixue-jiangyu/">社会学</a>、<a href="https://wanglu2016.github.io/zhishi-jiangyu/">人类知识</a></p>
</div></footer>
<script src="assets/nav.js"></script>
<script src="assets/ye.js"></script>
{js}
</body>
</html>
'''
for f in sorted(glob.glob('tools/ye/*.html')):
    s = open(f, encoding='utf8').read(); h, rest = s.split('\n---\n', 1); m = dict(l.split(': ', 1) for l in h.split('\n')); body, foot = rest.split('\n---foot---\n')
    n = os.path.basename(f); css = ''.join(f'<link rel="stylesheet" href="assets/{c}">\n' for c in m.get('css','').split())
    js = '\n'.join(f'<script src="assets/{j}"></script>' for j in m['js'].split())
    open(n,'w',encoding='utf8').write(T.format(t=m['t'], d=m['d'], img=m.get('img','preview.jpg'), css=css, js=js, body=body, foot=foot.strip()))
    print(n)
