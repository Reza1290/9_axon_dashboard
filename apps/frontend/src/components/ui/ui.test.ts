import { describe, expect, it } from "vitest";
import { buttonVariants } from "./button";
import { badgeVariants } from "./badge";
import { alertVariants } from "./alert";

describe("shadcn ui component variants", () => {
  describe("buttonVariants", () => {
    it("generates default button classes", () => {
      const classes = buttonVariants();
      expect(classes).toContain("bg-primary");
      expect(classes).toContain("text-primary-foreground");
      expect(classes).toContain("h-9");
    });

    it("supports destructive / danger variant", () => {
      const destructive = buttonVariants({ variant: "destructive" });
      const danger = buttonVariants({ variant: "danger" });
      expect(destructive).toContain("bg-destructive");
      expect(danger).toContain("bg-destructive");
    });

    it("supports outline and secondary variants", () => {
      const outline = buttonVariants({ variant: "outline" });
      const secondary = buttonVariants({ variant: "secondary" });
      expect(outline).toContain("border-input");
      expect(secondary).toContain("bg-secondary");
    });

    it("supports sm, lg, and icon sizes", () => {
      expect(buttonVariants({ size: "sm" })).toContain("h-8");
      expect(buttonVariants({ size: "lg" })).toContain("h-10");
      expect(buttonVariants({ size: "icon" })).toContain("h-9 w-9");
    });
  });

  describe("badgeVariants", () => {
    it("generates default and outline badge classes", () => {
      expect(badgeVariants({ variant: "default" })).toContain("bg-primary");
      expect(badgeVariants({ variant: "outline" })).toContain("text-foreground");
    });

    it("supports semantic aliases (neutral, info, success, warning, danger)", () => {
      expect(badgeVariants({ variant: "neutral" })).toContain("bg-slate-100");
      expect(badgeVariants({ variant: "info" })).toContain("bg-sky-50");
      expect(badgeVariants({ variant: "success" })).toContain("bg-emerald-50");
      expect(badgeVariants({ variant: "warning" })).toContain("bg-amber-50");
      expect(badgeVariants({ variant: "danger" })).toContain("bg-rose-50");
    });
  });

  describe("alertVariants", () => {
    it("generates default and destructive alert classes", () => {
      expect(alertVariants({ variant: "default" })).toContain("bg-background");
      expect(alertVariants({ variant: "destructive" })).toContain("text-destructive");
    });

    it("supports error, success, and info semantic variants", () => {
      expect(alertVariants({ variant: "error" })).toContain("bg-rose-50");
      expect(alertVariants({ variant: "success" })).toContain("bg-emerald-50");
      expect(alertVariants({ variant: "info" })).toContain("bg-sky-50");
    });
  });
});
