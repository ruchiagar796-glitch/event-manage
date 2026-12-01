import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { EventImage } from "@/components/eventease/event-image";
import { BUNDLED_IMAGE_OPTIONS, DEFAULT_EVENT_IMAGE, EVENT_CATEGORIES, type EventDraft, type EventItem } from "@/lib/event-data";
import { uploadEventImage } from "@/lib/event-images";
import { useEventStore } from "@/lib/event-store";

type EventFormProps = {
  initialEvent?: EventItem;
  onSave: (draft: EventDraft) => Promise<void>;
  saveLabel: string;
};

function makeDraft(event?: EventItem): EventDraft {
  return {
    title: event?.title ?? "",
    category: event?.category ?? "Technology",
    description: event?.description ?? "",
    date: event?.date ?? "",
    time: event?.time ?? "",
    location: event?.location ?? "",
    venue: event?.venue ?? "",
    price: event?.price ?? 0,
    capacity: event?.capacity ?? 100,
    image: event?.image ?? DEFAULT_EVENT_IMAGE,
    featured: event?.featured ?? false,
  };
}

export function EventForm({ initialEvent, onSave, saveLabel }: EventFormProps) {
  const [draft, setDraft] = useState<EventDraft>(() => makeDraft(initialEvent));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);
  const { currentUser } = useEventStore();

  async function handleFile(file: File | undefined) {
    if (!file || !currentUser) return;
    setImageError(null);
    setUploading(true);
    try {
      const url = await uploadEventImage(file, currentUser.id);
      update("image", url);
    } catch (reason) {
      setImageError(reason instanceof Error ? reason.message : "The image could not be uploaded.");
    } finally {
      setUploading(false);
    }
  }

  function update<K extends keyof EventDraft>(key: K, value: EventDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await onSave(draft);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The event could not be saved.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-5">
      <div className="grid gap-5 md:grid-cols-2">
        <label className="grid gap-2 text-sm font-semibold text-foreground md:col-span-2" htmlFor="event-title">
          Event title
          <Input id="event-title" value={draft.title} onChange={(event) => update("title", event.target.value)} required maxLength={120} />
        </label>
        <label className="grid gap-2 text-sm font-semibold text-foreground" htmlFor="event-category">
          Category
          <Select
            value={draft.category}
            onValueChange={(value) => {
              const category = EVENT_CATEGORIES.find((item) => item === value);
              if (category) update("category", category);
            }}
          >
            <SelectTrigger id="event-category"><SelectValue placeholder="Choose a category" /></SelectTrigger>
            <SelectContent>
              {EVENT_CATEGORIES.map((category) => <SelectItem key={category} value={category}>{category}</SelectItem>)}
            </SelectContent>
          </Select>
        </label>
        <label className="grid gap-2 text-sm font-semibold text-foreground" htmlFor="event-date">
          Date
          <Input id="event-date" type="date" value={draft.date} onChange={(event) => update("date", event.target.value)} required />
        </label>
        <label className="grid gap-2 text-sm font-semibold text-foreground" htmlFor="event-time">
          Start time
          <Input id="event-time" value={draft.time} onChange={(event) => update("time", event.target.value)} placeholder="6:30 PM" required maxLength={40} />
        </label>
        <label className="grid gap-2 text-sm font-semibold text-foreground" htmlFor="event-location">
          City and region
          <Input id="event-location" value={draft.location} onChange={(event) => update("location", event.target.value)} placeholder="Austin, TX" required maxLength={120} />
        </label>
        <label className="grid gap-2 text-sm font-semibold text-foreground md:col-span-2" htmlFor="event-venue">
          Venue
          <Input id="event-venue" value={draft.venue} onChange={(event) => update("venue", event.target.value)} required maxLength={160} />
        </label>
        <label className="grid gap-2 text-sm font-semibold text-foreground" htmlFor="event-price">
          Ticket price
          <Input id="event-price" type="number" min="0" step="0.01" value={draft.price} onChange={(event) => update("price", Number(event.target.value))} required />
        </label>
        <label className="grid gap-2 text-sm font-semibold text-foreground" htmlFor="event-capacity">
          Ticket capacity
          <Input id="event-capacity" type="number" min="1" step="1" value={draft.capacity} onChange={(event) => update("capacity", Number(event.target.value))} required />
        </label>
        <fieldset className="grid gap-3 md:col-span-2">
          <legend className="text-sm font-semibold text-foreground">Event image</legend>
          <div className="grid gap-4 sm:grid-cols-[220px_1fr]">
            <EventImage src={draft.image} alt="Selected event image preview" className="aspect-[1.6/1] w-full rounded-md border object-cover" />
            <div className="grid content-start gap-3">
              <div className="flex flex-wrap gap-2" role="group" aria-label="Choose a bundled image">
                {BUNDLED_IMAGE_OPTIONS.map((option) => (
                  <Button key={option.value} type="button" size="sm" variant={draft.image === option.value ? "default" : "outline"} aria-pressed={draft.image === option.value} onClick={() => update("image", option.value)}>
                    {option.label}
                  </Button>
                ))}
              </div>
              <label className="grid gap-2 text-sm font-semibold text-foreground" htmlFor="event-image-upload">
                Or upload your own (JPG, PNG or WebP, up to 5 MB)
                <Input id="event-image-upload" type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading} onChange={(event) => { void handleFile(event.target.files?.[0]); event.target.value = ""; }} />
              </label>
              {uploading && <p className="text-sm text-muted-foreground" role="status">Uploading image…</p>}
              {imageError && <p role="alert" className="text-sm font-medium text-destructive">{imageError}</p>}
            </div>
          </div>
        </fieldset>
        <label className="grid gap-2 text-sm font-semibold text-foreground md:col-span-2" htmlFor="event-description">
          About this event
          <Textarea id="event-description" value={draft.description} onChange={(event) => update("description", event.target.value)} required maxLength={3000} rows={5} />
        </label>
      </div>
      {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={saving || uploading}>{saving ? "Saving…" : saveLabel}</Button>
        <Button asChild type="button" variant="outline"><Link to="/admin">Cancel</Link></Button>
      </div>
    </form>
  );
}