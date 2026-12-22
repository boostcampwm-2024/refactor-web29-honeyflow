import { overlay } from "overlay-kit";
import { type FormEventHandler, isValidElement, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type PromptField<N extends string> = {
  label: string;
  name: N;
  type?: string;
  placeholder?: string;
  defaultValue?: string;
};

type PromptFormProps = {
  fields: PromptField<string>[];
  onSubmit: (data: Record<string, string>) => void;
  onCancel: () => void;
};

function PromptForm({ fields, onSubmit, onCancel }: PromptFormProps) {
  const handleSubmit: FormEventHandler<HTMLFormElement> = (e) => {
    e.preventDefault();
    const data: Record<string, string> = {};
    new FormData(e.currentTarget).forEach((value, key) => {
      data[key] = value.toString();
    });
    onSubmit(data);
  };

  return (
    <form className="grid gap-5" onSubmit={handleSubmit}>
      {fields.map(({ label, name, ...inputProps }) => (
        <div key={name} className="grid gap-2">
          <Label htmlFor={name}>{label}</Label>
          <Input id={name} name={name} autoComplete="off" {...inputProps} />
        </div>
      ))}
      <DialogFooter>
        <Button type="button" variant="ghost" onClick={onCancel}>
          취소
        </Button>
        <Button type="submit">확인</Button>
      </DialogFooter>
    </form>
  );
}

/** 사용자가 확인하면 입력값으로 이행하고, 닫으면 거부한다. */
export function prompt<NS extends string>(
  title: ReactNode | undefined,
  description: ReactNode | undefined,
  ...fields: PromptField<NS>[]
) {
  return new Promise<Record<NS, string>>((resolve, reject) => {
    overlay.open(({ isOpen, close, unmount }) => {
      const handleCancel = () => {
        reject();
        close();
      };

      return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && handleCancel()}>
          <DialogContent
            aria-describedby={undefined}
            onCloseAutoFocus={unmount}
          >
            <DialogHeader>
              {title && <DialogTitle>{title}</DialogTitle>}
              {description && (
                <DialogDescription asChild={isValidElement(description)}>
                  {description}
                </DialogDescription>
              )}
            </DialogHeader>
            {fields.length > 0 && (
              <PromptForm
                fields={fields}
                onSubmit={(data) => {
                  resolve(data as Record<NS, string>);
                  close();
                }}
                onCancel={handleCancel}
              />
            )}
          </DialogContent>
        </Dialog>
      );
    });
  });
}
