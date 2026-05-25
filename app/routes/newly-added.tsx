import { useLoaderData } from 'react-router';
import { DiscoverNovelBrowser } from '~/components/discover-novel-browser/discover-novel-browser';
import { parsePage, sortToOrder } from '~/lib/novel-listing';
import { getNovelsPageData } from '~/models/novelya.server';

export function meta() {
  return [{ title: 'Newly Added - Novelya' }];
}

export async function loader({ request }: { request: Request }) {
  const url = new URL(request.url);
  const search = url.searchParams.get('q') ?? '';
  const order = sortToOrder(url.searchParams.get('sort'), 'newest');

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

export default function NewlyAddedPage() {
  const data = useLoaderData<typeof loader>();

  return (
    <DiscoverNovelBrowser
      title="Newly Added"
      subtitle={`${data.pagination.total} novels recently discovered by the scraper.`}
      routePath="/newly-added"
      searchPlaceholder="Search newly added novels, genres, tags..."
      defaultOrder="newest"
      search={data.filters.search}
      order={data.filters.order}
      novels={data.novels}
      genres={data.genres}
      pagination={data.pagination}
    />
  );
}
