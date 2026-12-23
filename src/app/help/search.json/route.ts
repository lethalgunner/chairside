import { searchIndex } from '@/lib/help/content';

/** The search index, built with the release and fetched when someone first uses the search box. */
export const dynamic = 'force-static';

export function GET() {
  return Response.json(searchIndex());
}
