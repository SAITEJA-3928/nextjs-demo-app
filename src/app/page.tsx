import { listMovies } from "@/lib/store";
import { HomeBrowser } from "@/components/HomeBrowser";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { movies, dbStatus } = await listMovies();
  return <HomeBrowser initialMovies={movies} initialDbStatus={dbStatus} />;
}
