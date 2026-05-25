import { useLoaderData } from 'react-router';
import { DiscoverNovelBrowser } from '~/components/discover-novel-browser/discover-novel-browser';
import { parsePage, sortToOrder } from '~/lib/novel-listing';
import { getNovelsPageData } from '~/models/novelya.server';

export function meta() {
  return [{ title: 'Completed Novels - Novelya' }];
}

export async function loader({ request }: { request: Request }) {
  const url = new URL(request.url);
  const search = url.searchParams.get('q') ?? '';
  const order = sortToOrder(url.searchParams.get('sort'), 'rating');

  return {
    ...(await getNovelsPageData({
      search,
      order,
      status: 'completed',
      page: parsePage(url.searchParams.get('page')),
      limit: 20,
    })),
    filters: { search, order },
  };
}

export default function CompletedPage() {
  const data = useLoaderData<typeof loader>();

  return (
    <DiscoverNovelBrowser
      title="Completed Novels"
      subtitle="Fully finished novels ready to read from start to end."
      routePath="/completed"
      searchPlaceholder="Search completed novels, genres, tags..."
      defaultOrder="rating"
      search={data.filters.search}
      order={data.filters.order}
      novels={data.novels}
      genres={data.genres}
      pagination={data.pagination}
    />
  );
}
