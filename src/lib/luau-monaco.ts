import type * as Monaco from "monaco-editor";

const KEYWORDS = "and break do else elseif end false for function if in local nil not or repeat return then true until while continue export type".split(" ");
const GLOBALS: [string, string][] = [
  ["print", "print(...)"], ["warn", "warn(...)"], ["error", "error(message, level?)"], ["assert", "assert(value, message?)"], ["pcall", "pcall(f, ...) -> (boolean, ...any)"], ["xpcall", "xpcall(f, handler, ...)"],
  ["pairs", "pairs(t)"], ["ipairs", "ipairs(array)"], ["next", "next(t, key?)"], ["select", "select(index | '#', ...)"], ["tostring", "tostring(value) -> string"], ["tonumber", "tonumber(value, base?) -> number?"],
  ["type", "type(value) -> string"], ["typeof", "typeof(value) -> string"], ["setmetatable", "setmetatable(t, mt) -> table"], ["getmetatable", "getmetatable(t)"], ["rawget", "rawget(t, k)"], ["rawset", "rawset(t, k, v)"],
  ["unpack", "unpack(t, i?, j?)"], ["require", "require(module)"], ["game", "DataModel"], ["workspace", "Workspace"], ["script", "Script"],
  ["Instance.new", 'Instance.new("ClassName", parent?)'], ["Vector3.new", "Vector3.new(x, y, z)"], ["Color3.fromRGB", "Color3.fromRGB(r, g, b)"], ["UDim2.new", "UDim2.new(xs, xo, ys, yo)"], ["CFrame.new", "CFrame.new(x, y, z)"], ["TweenInfo.new", "TweenInfo.new(time, style?, direction?)"],
  ["task.wait", "task.wait(seconds?) -> number"], ["task.spawn", "task.spawn(f, ...) -> thread"], ["task.defer", "task.defer(f, ...) -> thread"], ["task.delay", "task.delay(seconds, f, ...) -> thread"], ["task.cancel", "task.cancel(thread)"],
  ["math.floor", "math.floor(x)"], ["math.ceil", "math.ceil(x)"], ["math.round", "math.round(x)"], ["math.max", "math.max(...)"], ["math.min", "math.min(...)"], ["math.abs", "math.abs(x)"], ["math.sqrt", "math.sqrt(x)"], ["math.random", "math.random(m?, n?)"], ["math.clamp", "math.clamp(x, min, max)"], ["math.huge", "inf"], ["math.pi", "π"], ["math.sin", "math.sin(x)"], ["math.cos", "math.cos(x)"], ["math.rad", "math.rad(deg)"], ["math.deg", "math.deg(rad)"], ["math.sign", "math.sign(x)"], ["math.lerp", "math.lerp(a, b, t)"],
  ["string.format", "string.format(fmt, ...)"], ["string.sub", "string.sub(s, i, j?)"], ["string.find", "string.find(s, pattern, init?, plain?)"], ["string.match", "string.match(s, pattern, init?)"], ["string.gmatch", "string.gmatch(s, pattern)"], ["string.gsub", "string.gsub(s, pattern, repl, n?)"], ["string.rep", "string.rep(s, n, sep?)"], ["string.upper", "string.upper(s)"], ["string.lower", "string.lower(s)"], ["string.len", "string.len(s)"], ["string.byte", "string.byte(s, i?, j?)"], ["string.char", "string.char(...)"], ["string.reverse", "string.reverse(s)"], ["string.split", "string.split(s, sep?)"],
  ["table.insert", "table.insert(t, [pos,] value)"], ["table.remove", "table.remove(t, pos?)"], ["table.concat", "table.concat(t, sep?, i?, j?)"], ["table.sort", "table.sort(t, comp?)"], ["table.find", "table.find(t, value, init?)"], ["table.clone", "table.clone(t)"], ["table.freeze", "table.freeze(t)"], ["table.unpack", "table.unpack(t, i?, j?)"], ["table.pack", "table.pack(...)"], ["table.create", "table.create(n, value?)"], ["table.clear", "table.clear(t)"], ["table.move", "table.move(a1, f, e, t, a2?)"],
  ["coroutine.create", "coroutine.create(f)"], ["coroutine.resume", "coroutine.resume(co, ...)"], ["coroutine.yield", "coroutine.yield(...)"], ["coroutine.status", "coroutine.status(co)"], ["coroutine.wrap", "coroutine.wrap(f)"], ["coroutine.close", "coroutine.close(co)"],
  ["utf8.len", "utf8.len(s, i?, j?)"], ["utf8.char", "utf8.char(...)"], ["utf8.codepoint", "utf8.codepoint(s, i?, j?)"], ["utf8.codes", "utf8.codes(s)"], ["bit32.band", "bit32.band(...)"], ["bit32.bor", "bit32.bor(...)"], ["bit32.bxor", "bit32.bxor(...)"], ["bit32.lshift", "bit32.lshift(n, disp)"], ["os.time", "os.time(t?)"], ["os.clock", "os.clock()"], ["os.date", "os.date(fmt?, time?)"],
];
const SNIPPETS: [string, string, string][] = [
  ["function", "local function ${1:name}(${2:params})\n\t$0\nend", "Локальная функция"], ["if", "if ${1:condition} then\n\t$0\nend", "if … then … end"], ["ifelse", "if ${1:condition} then\n\t$2\nelse\n\t$0\nend", "if … else"],
  ["for", "for ${1:i} = ${2:1}, ${3:10} do\n\t$0\nend", "Числовой for"], ["forin", "for ${1:_}, ${2:value} in ${3:ipairs(t)} do\n\t$0\nend", "for … in"], ["while", "while ${1:condition} do\n\t$0\nend", "while"], ["repeat", "repeat\n\t$0\nuntil ${1:condition}", "repeat … until"],
  ["class", "local ${1:Class} = {}\n${1:Class}.__index = ${1:Class}\n\nfunction ${1:Class}.new()\n\treturn setmetatable({}, ${1:Class})\nend\n\n$0", "Класс через метатаблицу"], ["connect", "${1:signal}:Connect(function(${2:arg})\n\t$0\nend)", "Подписка на событие"], ["service", 'local ${1:Players} = game:GetService("${1:Players}")', "GetService"], ["strict", "--!strict\n", "Строгая типизация"],
];

let done = false;
export function registerLuau(monaco: typeof Monaco) {
  if (done) return;
  done = true;
  monaco.languages.register({ id: "luau" });
  monaco.languages.setLanguageConfiguration("luau", {
    comments: { lineComment: "--", blockComment: ["--[[", "]]"] },
    brackets: [["{", "}"], ["[", "]"], ["(", ")"]],
    autoClosingPairs: [{ open: "{", close: "}" }, { open: "[", close: "]" }, { open: "(", close: ")" }, { open: '"', close: '"', notIn: ["string"] }, { open: "'", close: "'", notIn: ["string", "comment"] }, { open: "`", close: "`" }],
    surroundingPairs: [{ open: "{", close: "}" }, { open: "[", close: "]" }, { open: "(", close: ")" }, { open: '"', close: '"' }, { open: "'", close: "'" }],
    indentationRules: { increaseIndentPattern: /^\s*(function\b.*|.*\bthen|.*\bdo|repeat|else|elseif\b.*then|.*\{|.*\bfunction\s*\(.*\))\s*$/, decreaseIndentPattern: /^\s*(end|else|elseif|until)\b.*$|^\s*[})\]]/ },
    onEnterRules: [{ beforeText: /^\s*(?:.*\b(?:then|do|repeat|else)|.*function\b.*\))\s*$/, action: { indentAction: monaco.languages.IndentAction.Indent } }],
  });
  monaco.languages.setMonarchTokensProvider("luau", {
    keywords: KEYWORDS,
    builtins: ["print", "warn", "error", "assert", "pcall", "xpcall", "pairs", "ipairs", "next", "select", "tostring", "tonumber", "type", "typeof", "setmetatable", "getmetatable", "require", "task", "game", "workspace", "script", "math", "string", "table", "coroutine", "utf8", "bit32", "os", "buffer", "Instance", "Vector3", "Vector2", "Color3", "CFrame", "UDim2", "Enum", "TweenInfo"],
    tokenizer: {
      root: [
        [/--\[(=*)\[/, { token: "comment", next: "@longcomment.$1" }],
        [/--.*$/, "comment"],
        [/\[(=*)\[/, { token: "string", next: "@longstring.$1" }],
        [/"([^"\\]|\\.)*"/, "string"], [/'([^'\\]|\\.)*'/, "string"], [/`([^`\\]|\\.)*`/, "string"],
        [/0[xX][0-9a-fA-F_]+|\d[\d_]*(\.\d+)?([eE][+-]?\d+)?/, "number"],
        [/[a-zA-Z_]\w*(?=\s*\()/, { cases: { "@keywords": "keyword", "@builtins": "type.identifier", "@default": "function" } }],
        [/[a-zA-Z_]\w*/, { cases: { "@keywords": "keyword", "@builtins": "type.identifier", "@default": "identifier" } }],
        [/[{}()[\]]/, "@brackets"], [/[=+\-*/%^#<>~.:]+/, "operator"],
      ],
      longcomment: [[/\](=*)\]/, { cases: { "$1==$S2": { token: "comment", next: "@pop" }, "@default": "comment" } }], [/./, "comment"]],
      longstring: [[/\](=*)\]/, { cases: { "$1==$S2": { token: "string", next: "@pop" }, "@default": "string" } }], [/./, "string"]],
    },
  } as Monaco.languages.IMonarchLanguage);
  monaco.editor.defineTheme("luaulab", {
    base: "vs-dark", inherit: true,
    rules: [{ token: "keyword", foreground: "c084fc" }, { token: "string", foreground: "86efac" }, { token: "number", foreground: "fdba74" }, { token: "comment", foreground: "64748b", fontStyle: "italic" }, { token: "function", foreground: "7dd3fc" }, { token: "type.identifier", foreground: "22d3ee" }, { token: "operator", foreground: "94a3b8" }],
    colors: { "editor.background": "#060a15", "editor.lineHighlightBackground": "#0d1428", "editorLineNumber.foreground": "#475569", "editorCursor.foreground": "#22d3ee", "editor.selectionBackground": "#6d28d955" },
  });
  monaco.languages.registerCompletionItemProvider("luau", {
    triggerCharacters: [".", ":"],
    provideCompletionItems(model, position) {
      const w = model.getWordUntilPosition(position);
      const range = { startLineNumber: position.lineNumber, endLineNumber: position.lineNumber, startColumn: w.startColumn, endColumn: w.endColumn };
      const K = monaco.languages.CompletionItemKind;
      const pre = model.getValueInRange({ startLineNumber: position.lineNumber, startColumn: 1, endLineNumber: position.lineNumber, endColumn: position.column });
      const lib = pre.match(/(\w+)\.\w*$/)?.[1];
      const items: Monaco.languages.CompletionItem[] = [];
      for (const [name, doc] of GLOBALS) {
        if (lib) { if (!name.startsWith(lib + ".")) continue; const short = name.slice(lib.length + 1); items.push({ label: short, kind: K.Function, insertText: short, detail: doc, range }); }
        else items.push({ label: name, kind: name.includes(".") ? K.Method : K.Function, insertText: name, detail: doc, range });
      }
      if (!lib) {
        for (const k of KEYWORDS) items.push({ label: k, kind: K.Keyword, insertText: k, range });
        for (const [label, body, doc] of SNIPPETS) items.push({ label, kind: K.Snippet, insertText: body, insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: doc, detail: "сниппет", range });
      }
      return { suggestions: items };
    },
  });
  monaco.languages.registerHoverProvider("luau", {
    provideHover(model, position) {
      const w = model.getWordAtPosition(position);
      if (!w) return null;
      const line = model.getLineContent(position.lineNumber);
      const before = line.slice(0, w.startColumn - 1);
      const lib = before.match(/(\w+)[.:]$/)?.[1];
      const full = lib ? `${lib}.${w.word}` : w.word;
      const g = GLOBALS.find(([n]) => n === full);
      return g ? { contents: [{ value: "```luau\n" + g[1] + "\n```" }, { value: `[Открыть в документации](/docs?q=${encodeURIComponent(full)})` }] } : null;
    },
  });
}
