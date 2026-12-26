# 怎样从头做一遍

外部数据都在公开仓库里：

```
npm pack hanzi-writer-data@2.0.1 && tar xzf hanzi-writer-data-2.0.1.tgz        # 笔画
git clone --depth 1 https://github.com/kevinwang09/learningtower               # PISA：student_full_data/，把 student_2000.rds 等改名为 2000.rds 等
curl -LO https://raw.githubusercontent.com/vincentarelbundock/Rdatasets/master/csv/AER/STAR.csv
curl -Lo fsrs6r.jsonl https://raw.githubusercontent.com/open-spaced-repetition/srs-benchmark/57c0b0700c8a63cc7b68ffb9c8270271db8fd021/result/FSRS-6-recency.jsonl
git clone --depth 1 https://github.com/wviechtb/metadat                        # 元分析
git clone --depth 1 https://github.com/wanglu2016/zhishi-jiangyu               # 论文数
git clone --depth 1 https://github.com/owid/owid-datasets                      # Global education → gedu.csv，Years of Schooling → yos.csv
pip install numpy scipy pandas pyreadr pypinyin fonttools brotli
```

在仓库根目录按顺序运行：

```
python3 tools/jiangyu.py <hanzi-writer-data 的 package 目录>   # data/zi/*.txt、data/ke.txt → 版面、笔画、data/zi.csv
python3 tools/wang.py fsrs6r.jsonl                            # 遗忘
python3 tools/ban.py STAR.csv                                 # 小班
python3 tools/jia.py <PISA 目录>                              # 家境，约半分钟
python3 tools/he.py metadat/data-raw                          # 合算
python3 tools/dutu.py zhishi-jiangyu <放 yos.csv、gedu.csv 的目录>
python3 tools/ye.py                                           # tools/ye/*.html 套上共用的头尾
python3 tools/fonts.py <霞鹜文楷 TTF 目录> <思源黑体 SubsetOTF/SC 目录>
python3 tools/zip.py                                          # 离线包
```

只改条目：编辑 `data/zi/` 里的文本，运行 `jiangyu.py`、`dutu.py`、`fonts.py`、`zip.py`。加字、减字、改大小，版面会重排。

`jiangyu.py` 的排版分两步。先用最小代价分配给每个国分到恰好够用的格子，再对靠得太近的两块大陆加罚，直到它们之间都留出一格海；然后在国内摆字，大字占四格，越老离国都越近，同时让有来历关系的字尽量挨着。
