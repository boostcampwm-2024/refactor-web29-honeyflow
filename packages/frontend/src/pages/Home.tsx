import { ArrowRightIcon, LoaderCircleIcon } from "lucide-react";
import { type FormEvent, useState } from "react";
import { useNavigate } from "react-router";

import { createSpace } from "@/api/space";
import logo from "@/assets/logo.svg";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function FieldError({ id, children }: { id: string; children: string }) {
  if (!children) return null;
  return (
    <p id={id} role="alert" className="text-sm text-destructive">
      {children}
    </p>
  );
}

function CreateSpaceForm() {
  const navigate = useNavigate();
  const [spaceName, setSpaceName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const targetSpaceName = spaceName.trim();

    if (targetSpaceName === "") {
      setError("이름을 입력해주세요.");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const { urlPath } = await createSpace({
        userId: "honeyflow", // TODO: get user id from auth
        spaceName: targetSpaceName,
        parentContextNodeId: null,
      });
      navigate(`/space/${urlPath}`);
    } catch (error) {
      setError(`스페이스 생성에 실패했어요. (${error})`);
      setIsLoading(false);
    }
  };

  return (
    <form className="grid gap-2" onSubmit={handleSubmit}>
      <Label htmlFor="space-name">새 스페이스</Label>
      <div className="flex gap-2">
        <Input
          id="space-name"
          placeholder="스페이스 이름"
          autoComplete="off"
          aria-describedby="space-name-error"
          value={spaceName}
          onChange={(e) => setSpaceName(e.target.value)}
        />
        <Button type="submit" disabled={isLoading}>
          {isLoading && <LoaderCircleIcon className="animate-spin" />}
          만들기
        </Button>
      </div>
      <FieldError id="space-name-error">{error}</FieldError>
    </form>
  );
}

// 공유 창에서는 주소를 복사하므로 코드 대신 주소를 붙여 넣어도 받아준다.
function parseSpaceId(input: string) {
  return input.match(/\/space\/([^/?#\s]+)/)?.[1] ?? input.trim();
}

function JoinSpaceForm() {
  const navigate = useNavigate();
  const [spaceLink, setSpaceLink] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const spaceId = parseSpaceId(spaceLink);

    if (spaceId === "") {
      setError("코드나 주소를 입력해주세요.");
      return;
    }

    // TODO: 존재하는 스페이스인지 체크할 수 있음 좋을 듯
    navigate(`/space/${encodeURIComponent(spaceId)}`);
  };

  return (
    <form className="grid gap-2" onSubmit={handleSubmit}>
      <Label htmlFor="space-link">공유받은 스페이스</Label>
      <div className="flex gap-2">
        <Input
          id="space-link"
          placeholder="코드 또는 공유 주소"
          autoComplete="off"
          aria-describedby="space-link-error"
          value={spaceLink}
          onChange={(e) => setSpaceLink(e.target.value)}
        />
        <Button type="submit" variant="outline">
          입장
          <ArrowRightIcon />
        </Button>
      </div>
      <FieldError id="space-link-error">{error}</FieldError>
    </form>
  );
}

export default function Home() {
  return (
    <main className="flex min-h-full flex-col items-center justify-center gap-10 bg-home px-6 py-12">
      <div className="flex flex-col items-center gap-4 text-center">
        <img src={logo} alt="Honey Flow" className="h-24 sm:h-28" />
        <p className="text-balance text-muted-foreground">
          Think Linked, Map Together
        </p>
      </div>
      <div className="grid w-full max-w-md gap-6 rounded-2xl border bg-card p-6 shadow-xl shadow-stone-900/5">
        <CreateSpaceForm />
        <hr />
        <JoinSpaceForm />
      </div>
    </main>
  );
}
