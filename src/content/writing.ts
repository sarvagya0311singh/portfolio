/**
 * Writing / posts. Optional — currently empty. The home page and nav hide the
 * section entirely when this array is empty, so nothing renders an orphaned heading.
 */
export interface Post {
  slug: string;
  title: string;
  date: string;
  href: string;
  summary: string;
}

export const writing: Post[] = [];
