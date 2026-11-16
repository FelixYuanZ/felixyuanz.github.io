---
layout: page
nav: cv
title: "联系"
permalink: /contact/
description: "怎么找到我：邮箱、GitHub，以及在什么情况下我会回信。"
sitemap: false
---

最靠谱的方式是发邮件：**[2387242844@sjtu.edu.cn](mailto:2387242844@sjtu.edu.cn)**

我一般一周内回信。几种情况可以直接说结论，不用铺垫：

- 我某篇笔记写错了 —— 我会很乐意改，并且会在文末感谢你。
- 课程、组队、竞赛的事。
- 你在找进实验室的机会 —— 我自己也还在找，可以互通有无。

{% if site.data.settings.social %}
## 其它地方

{% for item in site.data.settings.social %}
- [{{ item.label }}]({{ item.url }})
{% endfor %}
{% endif %}
