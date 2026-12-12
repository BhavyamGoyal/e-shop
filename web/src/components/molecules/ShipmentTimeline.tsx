import { LocalTime } from "@/components/atoms/LocalTime";
import { cn } from "@/lib/cn";
import type { ShipmentEvent } from "@/server/types/shipment.types";

export function ShipmentTimeline({ events }: { events: ShipmentEvent[] }) {
  return (
    <ol className="flex flex-col">
      {events.map((event: ShipmentEvent, index: number) => (
        <li key={`${event.at}-${index}`} className="flex gap-3">
          <div className="flex flex-col items-center">
            <span className={cn("mt-1.5 size-2.5 shrink-0 rounded-full", index === 0 ? "bg-primary ring-4 ring-primary/20" : "bg-border")} />
            {index < events.length - 1 ? <span className="w-px flex-1 bg-border" /> : null}
          </div>
          <div className="min-w-0 flex-1 pb-5">
            <p className={cn("text-sm", index === 0 ? "font-semibold" : "font-medium")}>{event.note || event.status}</p>
            <p className="text-xs text-muted-foreground">
              <LocalTime iso={event.at} short />
              {event.location ? ` · ${event.location}` : null}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
