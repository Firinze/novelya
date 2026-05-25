import { useLoaderData } from 'react-router';
import { DiscoverNovelBrowser } from '~/components/discover-novel-browser/discover-novel-browser';
import { parsePage, sortToOrder } from '~/lib/novel-listing';
import { getNovelsPageData } from '~/models/novelya.server';

export function meta() {
  return [{ title: 'Latest Updates - Novelya' }];
}

export async function loader({ request }: { request: Request }) {
  const url = new URL(request.url);
  const search = url.searchParams.get('q') ?? '';
  const order = sortToOrder(url.searchParams.get('sort'), 'latest');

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

export default function LatestPage() {
  const data = useLoaderData<typeof loader>();

  return (
    <DiscoverNovelBrowser
      title="Latest Updates"
      subtitle="Fresh chapters and updated novels from the database."
      routePath="/latest"
      searchPlaceholder="Search latest updates, genres, tags..."
      defaultOrder="latest"
      search={data.filters.search}
      order={data.filters.order}
      novels={data.novels}
      genres={data.genres}
      pagination={data.pagination}
    />
  );
}
