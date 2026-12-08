export const reportCartAdd = (handle: string): void => {
  void fetch("/api/cart/added", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ handle }),
    keepalive: true,
  }).catch((): void => undefined);
};
