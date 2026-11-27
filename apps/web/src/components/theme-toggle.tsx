"use client";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
export function ThemeToggle() {
  const { setTheme } = useTheme();
  return (
    <div className="theme-switch">
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="theme-to-dark"
        onClick={() => setTheme("dark")}
        aria-label="Chuyển sang chế độ tối"
        title="Chuyển sang chế độ tối"
      >
        <Moon size={17} />
      </Button>
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="theme-to-light"
        onClick={() => setTheme("light")}
        aria-label="Chuyển sang chế độ sáng"
        title="Chuyển sang chế độ sáng"
      >
        <Sun size={17} />
      </Button>
    </div>
  );
}
