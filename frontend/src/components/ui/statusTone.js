// Maps a reservation/payment status string to a Badge tone.
export function statusTone(status) {
  switch (status) {
    case "completed":
    case "checked-in":
    case "succeeded":
      return "success";
    case "reserved":
    case "pending":
      return "warning";
    case "cancelled":
    case "canceled":
    case "failed":
    case "expired":
      return "danger";
    default:
      return "neutral";
  }
}
