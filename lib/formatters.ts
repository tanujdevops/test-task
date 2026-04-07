const currencyFormatter = new Intl.NumberFormat("en-US", {
  currency: "USD",
  style: "currency",
});

const travelDateFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
});

export function formatCurrency(amount: number) {
  return currencyFormatter.format(amount);
}

export function formatTravelDate(value: string) {
  return travelDateFormatter.format(new Date(`${value}T00:00:00`));
}
