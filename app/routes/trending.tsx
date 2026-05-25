import { useLoaderData } from 'react-router';
import { DiscoverNovelBrowser } from '~/components/discover-novel-browser/discover-novel-browser';
import { parsePage, sortToOrder } from '~/lib/novel-listing';
import { getNovelsPageData } from '~/models/novelya.server';

export function meta() {
  return [{ title: 'Trending - Novelya' }];
}

export async function loader({ request }: { request: Request }) {
  const url = new URL(request.url);
  const search = url.searchParams.get('q') ?? '';
  const order = sortToOrder(url.searchParams.get('sort'), 'trending');

  return {
    ...(await getNovelsPageData({
      search,
      order,
      page: parsePage(url.searchParams.get('page')),
      limit: 20,
    })),
    filters: { search, order },
  };
}

export default function TrendingPage() {
  const data = useLoaderData<typeof loader>();

  return (
    <DiscoverNovelBrowser
      title="Trending"
      subtitle="Ranked from real imported novels and activity signals."
      routePath="/trending"
      searchPlaceholder="Search trending novels, genres, tags..."
      defaultOrder="trending"
      search={data.filters.search}
      order={data.filters.order}
      novels={data.novels}
      genres={data.genres}
      pagination={data.pagination}
    />
  );
}
