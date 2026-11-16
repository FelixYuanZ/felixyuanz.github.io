---
title: "minishell"
subtitle: "一个能跑管道、重定向和后台任务的 Unix shell"
summary: "约 1200 行 C，实现 fork/exec/pipe/wait 的组合，外加一个自己写的词法分析器。做完之后我终于明白 shell 不是魔法。"
role: "课程延伸"
period: "2026.11"
date: 2026-11-08
tags: ["C", "操作系统", "Unix"]
tech: ["C11", "POSIX", "无依赖", "valgrind 干净"]
image: "/assets/images/covers/minishell.svg"
image_alt: "minishell 的终端运行截图"
links:
  - label: "源码仓库"
    url: "https://github.com/FelixYuanZ/minishell"
---

> **这是示例条目。** 系统方向的大一学生最容易做出"看起来像真的"的项目就是这个。数字请按你自己的实现改，或者整篇删掉。

## 目标

写一个 shell，能处理这四类命令：

```sh
ls -l /proc/self              # 普通命令 + 参数
cat a.txt | grep err | wc -l  # 多级管道
echo hi > out.txt             # 重定向
sleep 5 &                     # 后台任务
```

不做变量展开、不做通配符、不做脚本内建 —— 这四条已经足够把我按在地上摩擦了。

## 结构

只有三件事：读一行、切分tokens、交给执行器。

```
main loop ──> lexer（把一行切成 token 数组，记录 | > < & 的位置）
         ──> planner（按 | 切成若干段，每段是一个命令）
         ──> runner（为每段建 pipe，fork，dup2，execve，waitpid）
```

真正让我学到东西的是 runner：N 段命令需要 N-1 个管道，每段的 stdin 指向上一个管道的读端、stdout 指向下一个管道的写端，然后**必须把用不到的 fd 关掉**——不然 `grep` 会一直等不到 EOF。

```c
/* 段 i：接上 stdin */
if (i > 0) { dup2(pipes[i - 1][0], STDIN_FILENO); }
/* 段 i：接上 stdout（最后一段除外，它直接打到终端） */
if (i < n - 1) { dup2(pipes[i][1], STDOUT_FILENO); }
for (int j = 0; j < n - 1; ++j) {
  close(pipes[j][0]);
  close(pipes[j][1]);   // 这一行漏掉的话，管道永远不关闭
}
execve(cmd->argv[0], cmd->argv, environ);
perror(cmd->argv[0]);    // execve 只有失败才会返回
_exit(127);
```

## 踩到的四个坑

1. **`fork` 之后父子都能 printf，输出重复了两遍。** 因为 stdout 是行缓冲还是全缓冲的区别，重定向到文件时变成全缓冲，父进程缓冲区里的内容被 `fork` 复制到子进程，各自 flush 一次。解决：`fork` 前 `fflush(stdout)`。
2. **子进程 exec 失败后不能 `return`。** 一旦 return 它会继续跑外层 main loop，凭空多出一个 shell。必须 `_exit()`。
3. **后台任务不该被 wait。** `sleep 5 &` 后面紧跟提示符返回，需要 `WNOHANG`，并且要在合适时机回收僵尸进程。
4. **Ctrl-C 会杀掉我的 shell 而不是当前命令。** 加 `signal(SIGINT, SIG_IGN)` 之后子进程会继承忽略设置……最后用 `tcsetpgrp` / 把自己放进独立进程组才彻底搞对。这一条我承认最后是抄了思路，但直到抄之前我才真正理解什么叫进程组。

## 测过的东西

写了一个 `tests/` 目录，用 shell 脚本喂命令、diff 输出。17 个用例，其中 3 个专门测"管道里有一个进程 exec 失败"。`valgrind --leak-check=full` 在退出时无泄漏（终端还在的时候不算，因为 readline 是我自己写的循环，退出前会 free）。

## 下一步

内建命令（`cd`、`export`、`jobs`）、变量展开、`&&` 和 `||`。然后就是给 shell 加历史补全——纯属想练手 ncurses。
