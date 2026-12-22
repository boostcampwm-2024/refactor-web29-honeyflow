import { CheckIcon, ClipboardCopyIcon } from "lucide-react";
import { useRef, useState } from "react";

import { cn, copyToClipboard } from "@/lib/utils";

import { Button } from "./ui/button";

export default function SpaceShareAlertContent() {
  const [hasCopied, setHasCopied] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  const handleClickCopy = () => {
    async function copy() {
      await copyToClipboard(window.location.href);
      setHasCopied(true);

      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = window.setTimeout(() => {
        setHasCopied(false);
      }, 2000);
    }

    copy();
  };

  return (
    <div>
      <div>아래 주소를 공유해주세요</div>
      <pre className="mt-4 select-all text-wrap break-all rounded-lg border bg-muted p-3 text-xs text-muted-foreground">
        {window.location.href}
      </pre>
      <div className="mt-4 text-right">
        <Button
          variant={hasCopied ? "ghost" : "default"}
          className={cn("transition")}
          onClick={handleClickCopy}
        >
          {hasCopied ? (
            <>
              <CheckIcon />
              복사 완료
            </>
          ) : (
            <>
              <ClipboardCopyIcon />
              복사하기
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
