# 越来越溜

华语学习者的越南语自学站，默认北部（河内）口音。从字母和六声出发，再用十课生活情境和听力练习把话说出口。

线上地址（GitHub Pages）：https://yida138866.github.io/yueyueliu/

目前全部内容免费开放。进度、主题和自定义背景只保存在本机（`yll-` 开头的 localStorage / IndexedDB 键），与其他站点互不影响。

## 功能

- 字母、声母组合、韵尾、北部六声、互动音节表、听音辨调；可选本机录音跟读
- 十课原创情境课（词汇、对话、语法、练习）
- 每课 3 套听力（练习 / 考试模式，文本含中文对照）
- 五个主题 + 自定义背景、PWA、宠物「溜溜」与星星商店
- 学习卡（代码以 `YLLC1.` 开头）和老师查看页
- 简体默认，可切换繁體

## 本地构建

```bash
cd source
npm install
python3 build.py          # 生成 ../index.html 与 ../assets/
python3 audio_build.py    # 需要 ffmpeg 与 edge-tts，写出 ../audio/*.mp3
```

示范音频使用微软 `vi-VN-HoaiMyNeural`（女）与 `vi-VN-NamMinhNeural`（男）。官方未标注南北口音；这是边路 TTS 目前仅有的两个越南语神经音色，听感大致偏北，但未必完全等于地道河内音。课文规则仍以北部为准。

## 内容说明

课文、练习、听力和讲解均为原创，供学习使用。欢迎母语者帮忙审读越南语自然度与声调。
