"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { FilterSelect } from "@/components/ui/filter-select";
import { artifactsApi } from "@/lib/api/artifacts";
import { getErrorMessage } from "@/lib/api/errors";
import { useApiMutation } from "@/hooks/use-api-mutation";
import { ARTIFACT_TYPE_META } from "@/lib/meta";
import type { ArtifactType } from "@/lib/types";

const ARTIFACT_TYPES = Object.keys(ARTIFACT_TYPE_META) as ArtifactType[];

export interface CreateArtifactDialogProps {
  /** Business objects to link the new artifact to (id + display name). */
  businessObjectOptions: { id: string; title: string }[];
}

export function CreateArtifactDialog({ businessObjectOptions }: CreateArtifactDialogProps) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [title, setTitle] = React.useState("");
  const [type, setType] = React.useState<ArtifactType>("DOCUMENT");
  const [source, setSource] = React.useState("manual");
  const [businessObjectId, setBusinessObjectId] = React.useState(businessObjectOptions[0]?.id ?? "");

  const { mutate, isLoading, error, reset } = useApiMutation(artifactsApi.create);

  const noBusinessObjects = businessObjectOptions.length === 0;

  const close = () => {
    setOpen(false);
    reset();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length === 0 || !businessObjectId) return;
    try {
      await mutate({
        businessObjectId,
        title: title.trim(),
        type,
        source: source.trim() || "manual",
      });
      setTitle("");
      setOpen(false);
      router.refresh();
    } catch {
      // Error state is already captured by useApiMutation; surfaced below.
    }
  };

  return (
    <>
      <Button
        size="sm"
        onClick={() => setOpen(true)}
        disabled={noBusinessObjects}
        title={noBusinessObjects ? "Create a business object first" : undefined}
      >
        <Plus className="size-4" strokeWidth={2} />
        Add artifact
      </Button>

      <Dialog open={open} onClose={close} title="Add artifact" description="Metadata only for now — file upload is planned (API.md §17).">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="artifact-bo" className="text-label">
              Business object
            </label>
            <FilterSelect
              id="artifact-bo"
              label="Business object"
              value={businessObjectId}
              onChange={(e) => setBusinessObjectId(e.target.value)}
              className="w-full"
              required
            >
              {businessObjectOptions.map((bo) => (
                <option key={bo.id} value={bo.id}>
                  {bo.title}
                </option>
              ))}
            </FilterSelect>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="artifact-title" className="text-label">
              Title
            </label>
            <Input
              id="artifact-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Vendor contract v3"
              maxLength={200}
              required
              autoFocus
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="artifact-type" className="text-label">
              Type
            </label>
            <FilterSelect
              id="artifact-type"
              label="Type"
              value={type}
              onChange={(e) => setType(e.target.value as ArtifactType)}
              className="w-full"
            >
              {ARTIFACT_TYPES.map((value) => (
                <option key={value} value={value}>
                  {ARTIFACT_TYPE_META[value].label}
                </option>
              ))}
            </FilterSelect>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="artifact-source" className="text-label">
              Source
            </label>
            <Input
              id="artifact-source"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              placeholder="e.g. manual, slack-import, api"
              maxLength={100}
              required
            />
          </div>

          {error !== null && <p className="text-body-sm text-danger">{getErrorMessage(error)}</p>}

          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="ghost" size="sm" onClick={close}>
              Cancel
            </Button>
            <Button type="submit" size="sm" loading={isLoading} disabled={title.trim().length === 0 || !businessObjectId}>
              Create
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
