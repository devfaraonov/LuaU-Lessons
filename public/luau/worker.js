// LuauLab sandbox worker.
// Запускает НАСТОЯЩИЙ Luau (WASM, пакет luau-web) в изолированном Web Worker.
// Roblox Engine отсутствует: для заданий с API Roblox подключается учебная симуляция (SIM), написанная на Luau.
import { LuauState } from "./index.js";

const PRELUDE = String.raw`
local queue, now, seq = {}, 0, 0
local function fmt(...)
  local n = select("#", ...)
  local t = {}
  for i = 1, n do t[i] = tostring((select(i, ...))) end
  return table.concat(t, " ")
end
print = function(...) __out("print", fmt(...)) end
warn = function(...) __out("warn", fmt(...)) end
function __mark() __out("mark", "") end
local function push(t, co, args) seq += 1; table.insert(queue, { t = t, s = seq, co = co, args = args }) end
local function resume(co, ...)
  local ok, err = coroutine.resume(co, ...)
  if not ok then __out("error", tostring(err)) end
end
local function mk(f) if type(f) == "thread" then return f end return coroutine.create(f) end
task = {}
function task.spawn(f, ...) local co = mk(f); resume(co, ...); return co end
function task.defer(f, ...) local co = mk(f); push(now, co, table.pack(...)); return co end
function task.delay(t, f, ...) local co = mk(f); push(now + (t or 0), co, table.pack(...)); return co end
function task.wait(t) t = t or 0.03; push(now + t, coroutine.running(), { n = 1, t }); return coroutine.yield() end
function task.cancel(co)
  for i = #queue, 1, -1 do if queue[i].co == co then table.remove(queue, i) end end
  if coroutine.status(co) == "suspended" then pcall(coroutine.close, co) end
end
wait = function(t) return task.wait(t) end
spawn = task.spawn
delay = task.delay
function tick() return 1700000000 + now end
function time() return now end
__afterMain = nil
function __run(fn)
  local main = coroutine.create(fn)
  resume(main)
  if __afterMain then __afterMain() end
  local steps = 0
  while #queue > 0 do
    steps += 1
    if steps > 20000 or now > 3600 then
      __out("warn", "Симуляция остановлена: превышен лимит виртуального времени или числа шагов (возможен бесконечный цикл с task.wait).")
      break
    end
    local bi = 1
    for i = 2, #queue do
      local a, b = queue[i], queue[bi]
      if a.t < b.t or (a.t == b.t and a.s < b.s) then bi = i end
    end
    local item = table.remove(queue, bi)
    if item.t > now then now = item.t end
    if coroutine.status(item.co) == "suspended" then resume(item.co, table.unpack(item.args, 1, item.args.n)) end
  end
end
`;

const SIM = String.raw`
-- ====== Учебная симуляция Roblox (НЕ настоящий движок) ======
local Signal = {}
Signal.__index = Signal
function Signal.new() return setmetatable({ _h = {} }, Signal) end
function Signal:Connect(f)
  local h = { f = f }
  local c = { Connected = true }
  c.Disconnect = function() c.Connected = false; local i = table.find(self._h, h); if i then table.remove(self._h, i) end end
  table.insert(self._h, h)
  return c
end
Signal.ConnectParallel = Signal.Connect
function Signal:Once(f)
  local c
  c = self:Connect(function(...) c.Disconnect(); f(...) end)
  return c
end
function Signal:Wait()
  local co = coroutine.running()
  local c
  c = self:Connect(function(...) c.Disconnect(); task.spawn(co, ...) end)
  return coroutine.yield()
end
function Signal:Fire(...)
  local copy = table.clone(self._h)
  for _, h in ipairs(copy) do task.spawn(h.f, ...) end
end
Signal.__tostring = function() return "Signal" end

local ANC = {
  Part = { "BasePart", "PVInstance" }, MeshPart = { "BasePart", "PVInstance" }, SpawnLocation = { "BasePart", "PVInstance" }, Model = { "PVInstance" },
  IntValue = { "ValueBase" }, NumberValue = { "ValueBase" }, StringValue = { "ValueBase" }, BoolValue = { "ValueBase" }, ObjectValue = { "ValueBase" },
  Script = { "BaseScript", "LuaSourceContainer" }, LocalScript = { "BaseScript", "LuaSourceContainer" }, ModuleScript = { "LuaSourceContainer" },
  TextLabel = { "GuiLabel", "GuiObject", "GuiBase2d" }, TextButton = { "GuiButton", "GuiObject", "GuiBase2d" }, Frame = { "GuiObject", "GuiBase2d" },
  ScreenGui = { "LayerCollector", "GuiBase2d" }, Humanoid = {}, Tool = { "BackpackItem" },
}
local DEFAULTS = {
  Part = function() return { Size = Vector3.new(4, 1, 2), Position = Vector3.new(0, 0, 0), Anchored = false, CanCollide = true, Transparency = 0, Color = Color3.new(0.64, 0.64, 0.64) } end,
  Humanoid = function() return { Health = 100, MaxHealth = 100, WalkSpeed = 16, JumpPower = 50 } end,
  IntValue = function() return { Value = 0 } end, NumberValue = function() return { Value = 0 } end,
  StringValue = function() return { Value = "" } end, BoolValue = function() return { Value = false } end,
  TextLabel = function() return { Text = "Label", Visible = true } end, TextButton = function() return { Text = "Button", Visible = true } end,
  Frame = function() return { Visible = true } end,
}
DEFAULTS.MeshPart = DEFAULTS.Part
DEFAULTS.SpawnLocation = DEFAULTS.Part

local Inst = {}
local methods = {}
local function newInstance(class, name)
  local self = { _class = class, _name = name or class, _parent = nil, _children = {}, _props = {}, _attrs = {}, _sig = {}, _destroyed = false }
  local d = DEFAULTS[class]
  if d then for k, v in pairs(d()) do self._props[k] = v end end
  return setmetatable(self, Inst)
end
local function sig(self, name) if not self._sig[name] then self._sig[name] = Signal.new() end return self._sig[name] end
local EVENTS = { ChildAdded = true, ChildRemoved = true, Changed = true, Destroying = true, AttributeChanged = true, DescendantAdded = true, DescendantRemoving = true,
  Touched = true, TouchEnded = true, Died = true, Triggered = true, MouseButton1Click = true, Activated = true, Event = true, OnServerEvent = true, OnClientEvent = true, HealthChanged = true, Completed = true }
local function setParent(self, p)
  if self._parent then
    local i = table.find(self._parent._children, self)
    if i then table.remove(self._parent._children, i) end
    sig(self._parent, "ChildRemoved"):Fire(self)
  end
  self._parent = p
  if p then
    table.insert(p._children, self)
    sig(p, "ChildAdded"):Fire(self)
    local a = p
    while a do sig(a, "DescendantAdded"):Fire(self); a = a._parent end
  end
end
local function fireChanged(self, k, v)
  sig(self, "Changed"):Fire(k)
  if self._sig["prop:" .. k] then self._sig["prop:" .. k]:Fire(v) end
end
Inst.__index = function(self, k)
  local m = methods[k]
  if m then return m end
  if k == "Name" then return self._name end
  if k == "ClassName" then return self._class end
  if k == "Parent" then return self._parent end
  local props = rawget(self, "_props")
  if props[k] ~= nil then return props[k] end
  if EVENTS[k] then return sig(self, k) end
  if self._class == "BindableEvent" and k == "Fire" then return function(_, ...) sig(self, "Event"):Fire(...) end end
  local ch = nil
  for _, c in ipairs(self._children) do if c._name == k then ch = c; break end end
  if ch then return ch end
  return nil
end
Inst.__newindex = function(self, k, v)
  if k == "Name" then self._name = v; fireChanged(self, k, v)
  elseif k == "Parent" then setParent(self, v); fireChanged(self, k, v)
  elseif k == "ClassName" then error("ClassName is read-only")
  else
    if self._class == "Humanoid" and k == "Health" then
      v = math.clamp(v, 0, self._props.MaxHealth)
      local old = self._props.Health
      self._props.Health = v
      if v ~= old then sig(self, "HealthChanged"):Fire(v); fireChanged(self, k, v) end
      if v <= 0 and old > 0 then sig(self, "Died"):Fire() end
      return
    end
    self._props[k] = v
    fireChanged(self, k, v)
  end
end
Inst.__tostring = function(self) return self._name end
function methods.IsA(self, c)
  if c == "Instance" or c == self._class then return true end
  for _, a in ipairs(ANC[self._class] or {}) do if a == c then return true end end
  return false
end
function methods.GetChildren(self) return table.clone(self._children) end
function methods.GetDescendants(self)
  local out = {}
  local function walk(n) for _, c in ipairs(n._children) do table.insert(out, c); walk(c) end end
  walk(self)
  return out
end
function methods.FindFirstChild(self, name, rec)
  for _, c in ipairs(self._children) do if c._name == name then return c end end
  if rec then for _, c in ipairs(self._children) do local r = methods.FindFirstChild(c, name, true); if r then return r end end end
  return nil
end
function methods.FindFirstChildOfClass(self, cls)
  for _, c in ipairs(self._children) do if c._class == cls then return c end end
  return nil
end
function methods.FindFirstChildWhichIsA(self, cls)
  for _, c in ipairs(self._children) do if methods.IsA(c, cls) then return c end end
  return nil
end
function methods.WaitForChild(self, name, timeout)
  local f = methods.FindFirstChild(self, name)
  if f then return f end
  local co = coroutine.running()
  local done = false
  local c
  c = sig(self, "ChildAdded"):Connect(function(ch) if ch._name == name and not done then done = true; c.Disconnect(); task.spawn(co, ch) end end)
  task.delay(timeout or 5, function()
    if not done then done = true; c.Disconnect(); warn("Infinite yield possible on '" .. methods.GetFullName(self) .. ":WaitForChild(\"" .. name .. "\")'"); task.spawn(co, nil) end
  end)
  return coroutine.yield()
end
function methods.GetFullName(self)
  if self._class == "DataModel" then return "Game" end
  local parts, n = {}, self
  while n and n._class ~= "DataModel" do table.insert(parts, 1, n._name); n = n._parent end
  return table.concat(parts, ".")
end
function methods.Clone(self)
  local c = newInstance(self._class, self._name)
  for k, v in pairs(self._props) do c._props[k] = v end
  for k, v in pairs(self._attrs) do c._attrs[k] = v end
  for _, ch in ipairs(self._children) do local cc = methods.Clone(ch); setParent(cc, c) end
  return c
end
function methods.Destroy(self)
  if self._destroyed then return end
  sig(self, "Destroying"):Fire()
  self._destroyed = true
  for _, ch in ipairs(table.clone(self._children)) do methods.Destroy(ch) end
  setParent(self, nil)
end
function methods.ClearAllChildren(self) for _, ch in ipairs(table.clone(self._children)) do methods.Destroy(ch) end end
function methods.IsDescendantOf(self, a) local n = self._parent; while n do if n == a then return true end n = n._parent end return false end
function methods.IsAncestorOf(self, d) return methods.IsDescendantOf(d, self) end
function methods.FindFirstAncestor(self, name) local n = self._parent; while n do if n._name == name then return n end n = n._parent end return nil end
function methods.SetAttribute(self, k, v) self._attrs[k] = v; sig(self, "AttributeChanged"):Fire(k); if self._sig["attr:" .. k] then self._sig["attr:" .. k]:Fire() end end
function methods.GetAttribute(self, k) return self._attrs[k] end
function methods.GetAttributes(self) return table.clone(self._attrs) end
function methods.GetPropertyChangedSignal(self, p) return sig(self, "prop:" .. p) end
function methods.GetAttributeChangedSignal(self, a) return sig(self, "attr:" .. a) end
function methods.TakeDamage(self, n) self.Health = self._props.Health - n end
function methods.FireServer(self, ...) sig(self, "OnServerEvent"):Fire(game:GetService("Players").LocalPlayer or { Name = "Player1", UserId = 1 }, ...) end
function methods.FireClient(self, plr, ...) sig(self, "OnClientEvent"):Fire(...) end
function methods.FireAllClients(self, ...) sig(self, "OnClientEvent"):Fire(...) end
function methods.Play(self) if self._class == "Tween" then local info = self._info; local goal = self._goal; local target = self._target
  task.delay(info.Time, function() for k, v in pairs(goal) do target[k] = v end; self._props.PlaybackState = "Completed"; sig(self, "Completed"):Fire("Completed") end) end end
function methods.Cancel(self) end
function methods.Raycast() return nil end

Instance = { new = function(class, parent)
  if type(class) ~= "string" then error("invalid argument #1 to 'new' (string expected, got " .. typeof(class) .. ")") end
  local i = newInstance(class)
  if parent then i.Parent = parent end
  return i
end }

-- Vector3 / Color3 / TweenInfo / Enum
local V3 = {}
V3.__index = function(self, k)
  if k == "Magnitude" then return math.sqrt(self.X ^ 2 + self.Y ^ 2 + self.Z ^ 2) end
  if k == "Unit" then local m = self.Magnitude; return Vector3.new(self.X / m, self.Y / m, self.Z / m) end
  if k == "Dot" then return function(_, o) return self.X * o.X + self.Y * o.Y + self.Z * o.Z end end
  if k == "Cross" then return function(_, o) return Vector3.new(self.Y * o.Z - self.Z * o.Y, self.Z * o.X - self.X * o.Z, self.X * o.Y - self.Y * o.X) end end
  if k == "Lerp" then return function(_, o, t) return Vector3.new(self.X + (o.X - self.X) * t, self.Y + (o.Y - self.Y) * t, self.Z + (o.Z - self.Z) * t) end end
  return nil
end
local function v3op(f) return function(a, b)
  if type(a) == "number" then a = Vector3.new(a, a, a) end
  if type(b) == "number" then b = Vector3.new(b, b, b) end
  return Vector3.new(f(a.X, b.X), f(a.Y, b.Y), f(a.Z, b.Z)) end end
V3.__add = v3op(function(a, b) return a + b end)
V3.__sub = v3op(function(a, b) return a - b end)
V3.__mul = v3op(function(a, b) return a * b end)
V3.__div = v3op(function(a, b) return a / b end)
V3.__unm = function(a) return Vector3.new(-a.X, -a.Y, -a.Z) end
V3.__eq = function(a, b) return a.X == b.X and a.Y == b.Y and a.Z == b.Z end
V3.__tostring = function(v) return v.X .. ", " .. v.Y .. ", " .. v.Z end
Vector3 = { new = function(x, y, z) return setmetatable({ X = x or 0, Y = y or 0, Z = z or 0 }, V3) end }
Vector3.zero = Vector3.new(0, 0, 0)
Vector3.one = Vector3.new(1, 1, 1)
local C3 = { __tostring = function(c) return c.R .. ", " .. c.G .. ", " .. c.B end }
Color3 = { new = function(r, g, b) return setmetatable({ R = r or 0, G = g or 0, B = b or 0 }, C3) end,
  fromRGB = function(r, g, b) return setmetatable({ R = (r or 0) / 255, G = (g or 0) / 255, B = (b or 0) / 255 }, C3) end }
Vector2 = { new = function(x, y) return { X = x or 0, Y = y or 0 } end }
UDim = { new = function(s, o) return { Scale = s or 0, Offset = o or 0 } end }
UDim2 = { new = function(xs, xo, ys, yo) return { X = UDim.new(xs, xo), Y = UDim.new(ys, yo) } end,
  fromScale = function(x, y) return UDim2.new(x, 0, y, 0) end, fromOffset = function(x, y) return UDim2.new(0, x, 0, y) end }
RaycastParams = { new = function() return { FilterType = nil, FilterDescendantsInstances = {}, IgnoreWater = false } end }
TweenInfo = { new = function(t, style, dir) return { Time = t or 1, EasingStyle = style, EasingDirection = dir } end }
local function enumType(name)
  local items = {}
  return setmetatable({}, { __index = function(_, k)
    if not items[k] then items[k] = setmetatable({ Name = k, EnumType = name }, { __tostring = function() return "Enum." .. name .. "." .. k end }) end
    return items[k]
  end, __tostring = function() return "Enum." .. name end })
end
Enum = setmetatable({}, { __index = function(t, k) local e = enumType(k); rawset(t, k, e); return e end })

-- DataModel и сервисы
local gameObj = newInstance("DataModel", "Game")
game = gameObj
local services = {}
local function getService(_, name)
  if services[name] then return services[name] end
  local s = newInstance(name, name)
  s._parent = gameObj
  table.insert(gameObj._children, s)
  services[name] = s
  if name == "Players" then
    s._props.LocalPlayer = nil
    s._props.MaxPlayers = 50
  end
  if name == "RunService" then
    s._props.Heartbeat = Signal.new(); s._props.RenderStepped = Signal.new(); s._props.Stepped = Signal.new()
    s._props.IsServer = function() return true end
    s._props.IsClient = function() return false end
  end
  if name == "TweenService" then
    s._props.Create = function(_, target, info, goal)
      local t = newInstance("Tween", "Tween"); t._target = target; t._info = info; t._goal = goal; t._props.PlaybackState = "Begin"; return t
    end
  end
  if name == "Debris" then
    s._props.AddItem = function(_, item, life) task.delay(life or 10, function() item:Destroy() end) end
  end
  if name == "CollectionService" then
    local tags = {}
    s._props.AddTag = function(_, inst, tag) tags[tag] = tags[tag] or {}; tags[tag][inst] = true end
    s._props.HasTag = function(_, inst, tag) return tags[tag] ~= nil and tags[tag][inst] == true end
    s._props.RemoveTag = function(_, inst, tag) if tags[tag] then tags[tag][inst] = nil end end
    s._props.GetTagged = function(_, tag) local out = {}; for i in pairs(tags[tag] or {}) do table.insert(out, i) end; return out end
  end
  if name == "DataStoreService" then
    local stores = {}
    s._props.GetDataStore = function(_, n)
      stores[n] = stores[n] or {}
      local d = stores[n]
      return { GetAsync = function(_, k) return d[k] end, SetAsync = function(_, k, v) d[k] = v end,
        UpdateAsync = function(_, k, f) local r = f(d[k]); if r ~= nil then d[k] = r end; return d[k] end,
        IncrementAsync = function(_, k, n) d[k] = (d[k] or 0) + (n or 1); return d[k] end, RemoveAsync = function(_, k) local o = d[k]; d[k] = nil; return o end }
    end
  end
  return s
end
rawset(Inst, "__gs", getService)
methods.GetService = getService
local players = getService(nil, "Players")
methods.GetPlayers = function() local out = {}; for _, c in ipairs(players._children) do if c._class == "Player" then table.insert(out, c) end end; return out end
local ws = getService(nil, "Workspace")
workspace = ws
gameObj._props.Workspace = ws
script = newInstance("Script", "Script")
script.Parent = getService(nil, "ServerScriptService")
shared = {}
getService(nil, "ReplicatedStorage"); getService(nil, "ServerStorage")

-- Симуляция входа игроков после основного кода
local function joinPlayer(name, uid)
  local p = newInstance("Player", name)
  p._props.UserId = uid
  p._props.DisplayName = name
  p.Parent = players
  local function spawnChar()
    local ch = newInstance("Model", name)
    local hum = newInstance("Humanoid", "Humanoid"); hum.Parent = ch
    local hrp = newInstance("Part", "HumanoidRootPart"); hrp.Parent = ch
    p._props.Character = ch
    ch.Parent = ws
    sig(p, "CharacterAdded"):Fire(ch)
    hum.Died:Connect(function() task.delay(1, function() ch:Destroy(); spawnChar() end) end)
  end
  p._props.LoadCharacter = function() spawnChar() end
  players._props.LocalPlayer = players._props.LocalPlayer or p
  sig(players, "PlayerAdded"):Fire(p)
  task.defer(spawnChar)
  return p
end
players.PlayerAdded = nil
EVENTS.PlayerAdded = true; EVENTS.PlayerRemoving = true; EVENTS.CharacterAdded = true
__afterMain = function()
  for _, p in ipairs(players._children) do
    if p._class == "Player" then
      -- уже существующие игроки получают событие, как в Studio при запуске
    end
  end
  joinPlayer("Alex", 1001)
  task.delay(0.5, function() joinPlayer("Maria", 1002) end)
end
`;

function fixErr(s) {
  return String(s).replace(/\[string "Script"\]/g, "Script");
}

async function runJob(job) {
  const out = [];
  const started = Date.now();
  let L;
  try {
    L = await LuauState.createAsync({
      __out: (kind, text) => {
        if (out.length < 500) out.push({ k: kind, t: kind === "error" ? fixErr(text) : String(text) });
      },
    });
    const pre = L.loadstring(PRELUDE, "=prelude", false);
    if (typeof pre === "string") throw new Error("prelude: " + pre);
    await pre();
    if (job.sim) {
      const sim = L.loadstring(SIM, "=sim", false);
      if (typeof sim === "string") throw new Error("sim: " + sim);
      await sim();
    }
    const src = "return __run(function(...) " + job.code + "\nend)";
    const fn = L.loadstring(src, "=Script", false);
    if (typeof fn === "string") {
      return { out, err: fixErr(fn), compile: true, ms: Date.now() - started };
    }
    await fn();
    return { out, ms: Date.now() - started };
  } catch (e) {
    out.push({ k: "error", t: fixErr(e && e.message ? e.message : e) });
    return { out, err: fixErr(e && e.message ? e.message : e), ms: Date.now() - started };
  } finally {
    try { L && L.destroy(); } catch {}
  }
}

self.onmessage = async (e) => {
  const { id, jobs } = e.data;
  const results = [];
  for (const job of jobs) results.push(await runJob(job));
  self.postMessage({ id, results });
};
self.postMessage({ ready: true });
