import dynamic from "next/dynamic";

export const LazyLocationPicker = dynamic(() => import("./LocationPicker").then((module) => module.LocationPicker), {
  ssr: false,
  loading: () => <div className="h-64 w-full animate-pulse rounded-lg bg-muted" />,
});
