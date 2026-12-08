import { notFound } from "next/navigation";
import { getShowtimeBundle } from "@/lib/store";
import { SeatBookingClient } from "@/components/SeatBookingClient";

export const dynamic = "force-dynamic";

export default async function BookShowPage(props: {
  params: Promise<{ showId: string }>;
}) {
  const { showId } = await props.params;
  const decodedShowId = decodeURIComponent(showId);
  const bundle = await getShowtimeBundle(decodedShowId);

  if (!bundle.showtime || !bundle.movie || !bundle.theatre) {
    notFound();
  }

  return (
    <SeatBookingClient
      initialShowtime={bundle.showtime}
      movie={bundle.movie}
      theatre={bundle.theatre}
    />
  );
}
