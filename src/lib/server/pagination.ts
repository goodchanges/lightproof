import "server-only";

const PAGE_SIZE = 1_000;

export async function allPages<T>(fetchPage: (from: number, to: number) => Promise<T[]>): Promise<T[]> {
  const results: T[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const page = await fetchPage(from, from + PAGE_SIZE - 1);
    results.push(...page);
    if (page.length < PAGE_SIZE) return results;
  }
}
