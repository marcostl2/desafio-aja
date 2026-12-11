import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type MetricCardProps = {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone: "violet" | "amber" | "mint" | "rose";
  primary?: boolean;
  children?: ReactNode;
};

export function MetricCard({ label, value, icon: Icon, tone, primary, children }: MetricCardProps) {
  return (
    <Card className={cn("panel metric-card", primary && "primary-card")}>
      <CardHeader className="metric-header">
        <CardTitle>{label}</CardTitle>
        <span className="tile-icon" data-tone={tone}><Icon aria-hidden="true" /></span>
      </CardHeader>
      <CardContent>
        <p className="metric-value">{value}</p>
        {children != null && <p className="metric-context">{children}</p>}
      </CardContent>
    </Card>
  );
}
