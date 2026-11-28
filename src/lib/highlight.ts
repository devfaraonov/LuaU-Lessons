export type TokKind = "kw" | "str" | "num" | "com" | "fn" | "bi" | "const" | "op" | "pr" | "ty" | "id" | "ws";
export type Tok = { t: TokKind; v: string };

const KW = new Set("and break do else elseif end for function if in local not or repeat return then until while".split(" "));
const CONST = new Set(["nil", "true", "false"]);
const BUILTIN = new Set(
  "print warn error assert pcall xpcall pairs ipairs next select tostring tonumber typeof setmetatable getmetatable rawget rawset rawequal rawlen require unpack task game workspace script shared math string table coroutine utf8 bit32 os buffer debug Instance Vector3 Vector2 Color3 CFrame UDim2 UDim Enum TweenInfo BrickColor Random Ray Region3 NumberRange NumberSequence ColorSequence OverlapParams RaycastParams wait spawn delay tick time".split(" "),
);
const TYPES = new Set("number string boolean nil any unknown never thread userdata table buffer vector".split(" "));

const RE = {
  longComment: /^--\[(=*)\[[\s\S]*?\]\1\]/,
  comment: /^--[^\n]*/,
  longStr: /^\[(=*)\[[\s\S]*?\]\1\]/,
  dq: /^"(?:\\[\s\S]|[^"\\\n])*"?/,
  sq: /^'(?:\\[\s\S]|[^'\\\n])*'?/,
  bt: /^`(?:\\[\s\S]|[^`\\])*`?/,
  num: /^(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|(?:\d[\d_]*)(?:\.\d+)?(?:[eE][+-]?\d+)?|\.\d+)/,
  id: /^[A-Za-z_][A-Za-z0-9_]*/,
  ws: /^\s+/,
};

export function tokenize(src: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  let prevSig = "";
  let typeCtx = false;
  while (i < src.length) {
    const rest = src.slice(i);
    let m: RegExpMatchArray | null;
    if ((m = rest.match(RE.ws))) {
      out.push({ t: "ws", v: m[0] });
      i += m[0].length;
      if (m[0].includes("\n")) typeCtx = false;
      continue;
    }
    if ((m = rest.match(RE.longComment) || rest.match(RE.comment))) {
      out.push({ t: "com", v: m[0] });
      i += m[0].length;
      continue;
    }
    if ((m = rest.match(RE.longStr) || rest.match(RE.dq) || rest.match(RE.sq) || rest.match(RE.bt))) {
      out.push({ t: "str", v: m[0] });
      i += m[0].length;
      prevSig = "str";
      continue;
    }
    if ((m = rest.match(RE.num))) {
      out.push({ t: "num", v: m[0] });
      i += m[0].length;
      prevSig = "num";
      continue;
    }
    if ((m = rest.match(RE.id))) {
      const w = m[0];
      const after = rest.slice(w.length).match(/^\s*(\()/);
      let t: TokKind = "id";
      if (prevSig === ":" && !after && (TYPES.has(w) || /^[A-Z]/.test(w))) t = "ty";
      else if (prevSig === "." || prevSig === ":") t = after ? "fn" : "pr";
      else if (KW.has(w)) t = "kw";
      else if (w === "continue" && !after && !/^\s*[=.:]/.test(rest.slice(w.length))) t = "kw";
      else if ((w === "type" || w === "export") && /^(?:export\s+)?type\s+[A-Za-z_]\w*\s*(<|=)/.test(rest)) t = "kw";
      else if (w === "export" && /^export\s+type\b/.test(rest)) t = "kw";
      else if (CONST.has(w)) t = "const";
      else if (typeCtx && (TYPES.has(w) || /^[A-Z]/.test(w))) t = "ty";
      else if (BUILTIN.has(w)) t = "bi";
      else if (after) t = "fn";
      out.push({ t, v: w });
      i += w.length;
      prevSig = t === "kw" ? "kw" : "id";
      if (w === "type" && t === "kw") typeCtx = true;
      continue;
    }
    const ch = src[i];
    out.push({ t: "op", v: ch });
    prevSig = ch;
    i++;
  }
  return out;
}

export const LUAU_KEYWORDS = Array.from(KW);
