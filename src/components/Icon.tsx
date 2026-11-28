import { ArrowLeftRight, Backpack, Bot, Boxes, Circle, Code2, Crown, Database, DoorOpen, Factory, FileCode2, FunctionSquare, Gamepad2, Gauge, GitBranch, Gift, LayoutDashboard, Layers, Library, Link2, ListOrdered, MessageSquare, MousePointerClick, Network, Orbit, Package, PawPrint, Puzzle, Repeat, Rocket, Save, ScrollText, Server, Shield, ShieldCheck, ShoppingCart, Sparkles, Sprout, Swords, Table2, Timer, TrendingUp, Trophy, Type, User, Workflow, Wrench, Zap, type LucideProps } from "lucide-react";

const map: Record<string, React.ComponentType<LucideProps>> = { ArrowLeftRight, Backpack, Bot, Boxes, Code2, Crown, Database, DoorOpen, Factory, FileCode2, FunctionSquare, Gamepad2, Gauge, GitBranch, Gift, LayoutDashboard, Layers, Library, Link2, ListOrdered, MessageSquare, MousePointerClick, Network, Orbit, Package, PawPrint, Puzzle, Repeat, Rocket, Save, ScrollText, Server, Shield, ShieldCheck, ShoppingCart, Sparkles, Sprout, Swords, Table2, Timer, TrendingUp, Trophy, Type, User, Workflow, Wrench, Zap };

export default function Icon({ name, ...props }: { name: string } & LucideProps) {
  const C = map[name] ?? Circle;
  return <C {...props} />;
}
