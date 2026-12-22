import { HouseIcon, Share2Icon } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import type { BreadcrumbItem } from "shared/types";

import { getBreadcrumbOfSpace } from "@/api/space";
import { prompt } from "@/lib/prompt-dialog";
import { cn } from "@/lib/utils";

import SpaceBreadcrumb from "../SpaceBreadcrumb";
import SpaceShareAlertContent from "../SpaceShareAlertContent";
import SpaceUsersIndicator from "../SpaceUsersIndicator";
import { Button } from "../ui/button";
import InteractionGuide from "./InteractionGuide";

const PANEL_CLASS =
  "pointer-events-auto flex h-12 items-center gap-1 rounded-xl border bg-background/85 p-1.5 shadow-lg shadow-stone-900/5 backdrop-blur-lg";

type SpacePageHeaderProps = {
  spaceId: string;
};

export default function SpacePageHeader({ spaceId }: SpacePageHeaderProps) {
  const [spacePaths, setSpacePaths] = useState<BreadcrumbItem[] | null>(null);

  useEffect(() => {
    async function fetchSpacePaths() {
      const data = await getBreadcrumbOfSpace(spaceId);
      setSpacePaths(data);
    }

    fetchSpacePaths();
  }, [spaceId]);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-start justify-between gap-3 p-3 sm:p-4">
      <div className={cn(PANEL_CLASS, "min-w-0 pr-4")}>
        <Button variant="ghost" size="icon" asChild>
          <Link to="/" aria-label="홈으로">
            <HouseIcon />
          </Link>
        </Button>
        {spacePaths && <SpaceBreadcrumb spacePaths={spacePaths} />}
      </div>
      <div className={cn(PANEL_CLASS, "shrink-0 pl-3")}>
        <SpaceUsersIndicator />
        <InteractionGuide />
        <Button
          size="sm"
          onClick={() => {
            prompt("공유", <SpaceShareAlertContent />).catch(() => {});
          }}
        >
          <Share2Icon />
          공유
        </Button>
      </div>
    </header>
  );
}
