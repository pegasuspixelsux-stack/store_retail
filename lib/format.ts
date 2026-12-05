export const money = (n: number) =>
  new Intl.NumberFormat("es-UY", { style: "currency", currency: "USD" }).format(n);
