"""离线包：python3 tools/zip.py"""
import os, zipfile
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(H); os.makedirs('download', exist_ok=True); N = 'jiaoyuxue-jiangyu'; O = f'download/{N}-site.zip'
with zipfile.ZipFile(O, 'w', zipfile.ZIP_DEFLATED) as z:
    for f in sorted(os.listdir('.')):
        if f.endswith('.html') or f in ('README.md', 'LICENSE', '使用说明.txt'): z.write(f, f'{N}/{f}')
    for d in ('assets', 'data'):
        for r, _, fs in os.walk(d):
            for f in sorted(fs): z.write(os.path.join(r, f), f'{N}/{r}/{f}')
print(os.path.getsize(O)//1024, 'KB')
