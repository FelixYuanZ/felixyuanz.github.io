---
layout: page
nav: cv
title: "联系"
permalink: /contact/
description: "怎么找到我：邮箱、GitHub，以及在什么情况下我会回信。"
sitemap: false
---

最靠谱的方式是发邮件：{% include em.html %}

我一般一周内回信。几种情况可以直接说结论，不用铺垫：

- 我某篇笔记写错了 —— 我会很乐意改，并且会在文末感谢你。
- 课程、组队、竞赛的事。
- 你在找进实验室的机会 —— 我自己也还在找，可以互通有无。

{% if site.data.settings.social %}
## 其它地方

<ul>
{% for item in site.data.settings.social %}
<li>{% if item.url contains "mailto:" %}{% assign addr = item.url | remove: "mailto:" %}{% include em.html email=addr text=item.label %}{% else %}<a href="{{ item.url }}" target="_blank" rel="noopener">{{ item.label }}</a>{% endif %}</li>
{% endfor %}
</ul>
{% endif %}
