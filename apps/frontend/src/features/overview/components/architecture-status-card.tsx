import React from "react";
import { Activity } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card";

const TIERS = [
  {
    tier: "Frontend Tier",
    stack: "Next.js App Router",
    detail: "Tailwind CSS + Lucide Icons",
  },
  {
    tier: "Backend Tier",
    stack: "Modular Monolith Express",
    detail: "Clean Architecture + Zod Validation",
  },
  {
    tier: "Security Gate",
    stack: "Shift-Left Hardening",
    detail: "Helmet + CORS + Least Privilege",
  },
];

export function ArchitectureStatusCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          <Activity className="h-5 w-5 text-sky-600" />
          DevSecOps Architecture Baseplate Status
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-4 text-sm md:grid-cols-3">
          {TIERS.map((item) => (
            <div
              key={item.tier}
              className="rounded-lg border border-slate-100 bg-slate-50 p-4"
            >
              <span className="mb-1 block text-xs font-semibold text-slate-500">
                {item.tier}
              </span>
              <p className="font-semibold text-slate-900">{item.stack}</p>
              <p className="mt-0.5 text-xs text-slate-500">{item.detail}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
