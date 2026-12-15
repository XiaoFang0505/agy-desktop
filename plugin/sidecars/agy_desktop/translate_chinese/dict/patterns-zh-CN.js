// Dynamic Simplified Chinese pattern rules for agy-desktop translate_chinese (GPL-3.0-only)
// Pure zero-dependency factory usable in both Node.js and Chromium renderer contexts.
'use strict';

(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.__agTranslateChinesePatterns = api;
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  const UNIT_MAP = Object.freeze({
    s: '秒',
    sec: '秒',
    secs: '秒',
    second: '秒',
    seconds: '秒',
    m: '分钟',
    min: '分钟',
    mins: '分钟',
    minute: '分钟',
    minutes: '分钟',
    h: '小时',
    hr: '小时',
    hrs: '小时',
    hour: '小时',
    hours: '小时',
    d: '天',
    day: '天',
    days: '天',
    w: '周',
    wk: '周',
    wks: '周',
    week: '周',
    weeks: '周',
    mo: '个月',
    month: '个月',
    months: '个月',
    y: '年',
    yr: '年',
    yrs: '年',
    year: '年',
    years: '年',
  });

  const DURATION_TOKEN_RE = /(\d+(?:\.\d+)?)\s*(years?|yrs?|y|months?|mo|weeks?|wks?|w|days?|d|hours?|hrs?|h|minutes?|mins?|m|seconds?|secs?|s)\b/gi;

  function translateDuration(raw) {
    if (!raw) return null;
    const text = String(raw).trim();
    if (!text) return null;
    DURATION_TOKEN_RE.lastIndex = 0;
    const matches = [...text.matchAll(DURATION_TOKEN_RE)];
    if (!matches.length) return null;
    const leftover = text
      .replace(DURATION_TOKEN_RE, '')
      .replace(/[,&]|\band\b/gi, '')
      .trim();
    if (leftover) return null;
    return matches
      .map((m) => {
        const unit = UNIT_MAP[m[2].toLowerCase()] || m[2];
        return `${m[1]} ${unit}`;
      })
      .join(' ');
  }

  const RULES = [
    [
      /^Thought for\s+(.+)$/i,
      (_full, dur) => {
        const zh = translateDuration(dur);
        return zh ? `思考了 ${zh}` : null;
      },
    ],
    [
      /^Worked for\s+(.+)$/i,
      (_full, dur) => {
        const zh = translateDuration(dur);
        return zh ? `已运行 ${zh}` : null;
      },
    ],
    [
      /^Resets in\s+(.+)$/i,
      (_full, dur) => {
        const zh = translateDuration(dur);
        return zh ? `${zh}后重置` : null;
      },
    ],
    [
      /^(\d+)\s+(seconds?|secs?|minutes?|mins?|hours?|hrs?|days?|weeks?|months?|years?)\s+ago$/i,
      (_full, n, unit) => {
        const zh = UNIT_MAP[unit.toLowerCase()];
        return zh ? `${n} ${zh}前` : null;
      },
    ],
    [
      /^in\s+(\d+)\s+(seconds?|secs?|minutes?|mins?|hours?|hrs?|days?|weeks?|months?|years?)$/i,
      (_full, n, unit) => {
        const zh = UNIT_MAP[unit.toLowerCase()];
        return zh ? `${n} ${zh}后` : null;
      },
    ],
    [/^(\d+)\s+files?\s+changed$/i, (_full, n) => `${n} 个文件已更改`],
    [/^(\d+)\s+changes?$/i, (_full, n) => `${n} 处更改`],
    [/^(\d+)\s+conversations?$/i, (_full, n) => `${n} 个对话`],
    [/^(\d+)\s+messages?$/i, (_full, n) => `${n} 条消息`],
    [/^(\d+)\s+steps?$/i, (_full, n) => `${n} 个步骤`],
    [/^(\d+)\s+tools?$/i, (_full, n) => `${n} 个工具`],
    [/^(\d+)\s+tool calls?$/i, (_full, n) => `${n} 次工具调用`],
    [/^(\d+)\s+results?$/i, (_full, n) => `${n} 条结果`],
    [/^(\d+)\s+matches?$/i, (_full, n) => `${n} 处匹配`],
    [/^(\d+)\s+items?$/i, (_full, n) => `${n} 项`],
    [/^(\d+)\s+errors?$/i, (_full, n) => `${n} 个错误`],
    [/^(\d+)\s+warnings?$/i, (_full, n) => `${n} 个警告`],
    [/^(\d+)\s+selected$/i, (_full, n) => `已选择 ${n} 项`],
    [/^(\d+)\s+running$/i, (_full, n) => `${n} 个运行中`],
    [/^(\d+)\s+active$/i, (_full, n) => `${n} 个活跃`],
    [/^(\d+)\s+queued$/i, (_full, n) => `${n} 条排队中`],
    [/^Step\s+(\d+)\s+of\s+(\d+)$/i, (_full, a, b) => `第 ${a} / ${b} 步`],
    [/^Show\s+(\d+)\s+more$/i, (_full, n) => `再显示 ${n} 项`],
    [/^View all\s+(\d+)$/i, (_full, n) => `查看全部 ${n} 项`],
    [/^(\d+)\s+lines?\s+added$/i, (_full, n) => `新增 ${n} 行`],
    [/^(\d+)\s+lines?\s+removed$/i, (_full, n) => `删除 ${n} 行`],
  ];

  function applyPatterns(text) {
    if (!text || typeof text !== 'string') return null;
    for (let i = 0; i < RULES.length; i++) {
      const [re, replacer] = RULES[i];
      const match = re.exec(text);
      if (match) {
        const out = replacer(...match);
        if (typeof out === 'string' && out) return out;
      }
    }
    return null;
  }

  return {
    UNIT_MAP,
    translateDuration,
    applyPatterns,
  };
});
