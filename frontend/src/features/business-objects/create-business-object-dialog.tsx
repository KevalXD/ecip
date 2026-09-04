"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FilterSelect } from "@/components/ui/filter-select";
import { businessObjectsApi } from "@/lib/api/business-objects";
import { getErrorMessage } from "@/lib/api/errors";
import { useApiMutation } from "@/hooks/use-api-mutation";
import { KNOWN_BUSINESS_OBJECT_TYPES, getBusinessObjectTypeMeta } from "@/lib/meta";

/**
 * Renders its own trigger button so call sites just drop
 * `<CreateBusinessObjectDialog />` in place of the old static button.
 * On success, refreshes the route so the self-fetching
 * `BusinessObjectExplorer` (via `useBusinessObjects`) picks up the new
 * record on its next render.
 */
export function CreateBusinessObjectDialog() {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [title, setTitle] = React.useState("");
  const [type, setType] = React.useState<string>(KNOWN_BUSINESS_OBJECT_TYPES[0]);
  const [description, setDescription] = React.useState("");

  const { mutate, isLoading, error, reset } = useApiMutation(businessObjectsApi.create);

  const close = () => {
    setOpen(false);
    reset();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3) return;
    try {
      await mutate({
        title: title.trim(),
        type,
        description: description.trim() || undefined,
      });
      setTitle("");
      setDescription("");
      setOpen(false);
      router.refresh();
    } catch {
      // Error state is already captured by useApiMutation; surfaced below.
    }
  };

  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}>
        <Plus className="size-4" strokeWidth={2} />
        New business object
      </Button>

      <Dialog
        open={open}
        onClose={close}
        title="New business object"
        description="Projects, clients, vendors, employees, products, or contracts."
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="bo-title" className="text-label">
              Name
            </label>
            <Input
              id="bo-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Apollo Project"
              minLength={3}
              maxLength={200}
              required
              autoFocus
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="bo-type" className="text-label">
              Type
            </label>
            <FilterSelect id="bo-type" label="Type" value={type} onChange={(e) => setType(e.target.value)} className="w-full">
              {KNOWN_BUSINESS_OBJECT_TYPES.map((value) => (
                <option key={value} value={value}>
                  {getBusinessObjectTypeMeta(value).label}
                </option>
              ))}
            </FilterSelect>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="bo-description" className="text-label">
              Description <span className="text-fg-tertiary normal-case">(optional)</span>
            </label>
            <Textarea
              id="bo-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is this business object about?"
              rows={3}
              maxLength={1000}
            />
          </div>

          {error !== null && <p className="text-body-sm text-danger">{getErrorMessage(error)}</p>}

          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="ghost" size="sm" onClick={close}>
              Cancel
            </Button>
            <Button type="submit" size="sm" loading={isLoading} disabled={title.trim().length < 3}>
              Create
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
