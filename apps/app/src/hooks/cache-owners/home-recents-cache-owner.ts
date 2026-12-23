import type { QueryClient } from "@tanstack/react-query";

export const automationTaggedThreadIdsQueryKey = [
  "home-recents",
  "automation-tagged-thread-ids",
] as const;

export async function refreshAutomationTaggedThreadIds(args: {
  queryClient: QueryClient;
}): Promise<void> {
  await args.queryClient.cancelQueries({
    queryKey: automationTaggedThreadIdsQueryKey,
  });
  await args.queryClient.invalidateQueries({
    queryKey: automationTaggedThreadIdsQueryKey,
  });
}
