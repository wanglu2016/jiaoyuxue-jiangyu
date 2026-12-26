"""字体：按全站用到的字裁剪
用法：python3 tools/fonts.py <LXGWWenKai TTF 目录> <NotoSansSC OTF 目录>"""
import sys, glob, subprocess, os
WK, NS = sys.argv[1:3]
T = set(chr(i) for i in range(32,127)) | set('·—“”‘’…×÷−≈≤≥±·、。，；：？！（）《》〈〉【】％°→←↑↓○◎●①②③④⑤⑥⑦⑧⑨⑩āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüńňǹḿ')
for f in glob.glob('*.html')+glob.glob('assets/*.js')+glob.glob('data/*.txt')+glob.glob('data/zi/*.txt'):
    if 'bihua' in f: continue
    T |= set(open(f, encoding='utf8').read())
T = {c for c in T if ord(c) >= 32}
open('/tmp/yongzi.txt','w',encoding='utf8').write(''.join(sorted(T)))
for src, out in [(f'{WK}/wk-Regular.ttf','kai'),(f'{WK}/wk-Medium.ttf','kai5'),(f'{NS}/NotoSansSC-Regular.otf','hei'),(f'{NS}/NotoSansSC-Medium.otf','hei5')]:
    subprocess.run(['pyftsubset', src, '--text-file=/tmp/yongzi.txt', '--flavor=woff2', '--layout-features=*', f'--output-file=assets/fonts/{out}.woff2'], check=True)
    print(out, os.path.getsize(f'assets/fonts/{out}.woff2')//1024, 'KB')
print(len(T), '字')
