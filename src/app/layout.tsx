import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import Providers from "@/components/Providers";
import { courseMeta } from "@/data/course";

export const metadata: Metadata = {
  title: { default: "LuauLab — академия программирования на Luau", template: "%s · LuauLab" },
  description: "Интерактивная академия Luau: уроки с нуля, редактор с настоящим Luau в браузере, справочник API Roblox, проекты и достижения.",
};
export const viewport: Viewport = { themeColor: "#04060d", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <body>
        <Providers course={courseMeta()}>{children}</Providers>
      </body>
    </html>
  );
}
