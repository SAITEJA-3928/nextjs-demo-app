import { notFound } from "next/navigation";
import { getMovieDetails } from "@/lib/store";
import { MovieShowtimesClient } from "@/components/MovieShowtimesClient";

export const dynamic = "force-dynamic";

export default async function MoviePage(props: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await props.params;
  const { movie } = await getMovieDetails(slug);

  if (!movie) {
    notFound();
  }

  return <MovieShowtimesClient movie={movie} />;
}
