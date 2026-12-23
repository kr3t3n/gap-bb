import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import {
  automationTaggedThreadIdsQueryKey,
  refreshAutomationTaggedThreadIds,
} from "@/hooks/cache-owners/home-recents-cache-owner";
import { callPluginRpc } from "@/lib/plugin-sdk-hooks";
import { wsManager } from "@/lib/ws";

const LABELS_PLUGIN_ID = "labels-pro";
const assignmentsSchema = z.object({ threadIds: z.array(z.string()) });
const NO_THREAD_IDS: readonly string[] = [];

export function useAutomationTaggedThreadIds(
  enabled: boolean,
): readonly string[] {
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: automationTaggedThreadIdsQueryKey,
    enabled,
    retry: false,
    queryFn: async ({ signal }) => {
      const result = await callPluginRpc(
        fetch,
        LABELS_PLUGIN_ID,
        "listThreadsByLabel",
        { labelName: "automation" },
        signal,
      );
      return assignmentsSchema.parse(result).threadIds;
    },
  });

  useEffect(() => {
    if (!enabled) return;
    return wsManager.onPluginSignal((signal) => {
      if (signal.pluginId !== LABELS_PLUGIN_ID || signal.channel !== "labels") {
        return;
      }
      void refreshAutomationTaggedThreadIds({ queryClient });
    });
  }, [enabled, queryClient]);

  return data ?? NO_THREAD_IDS;
}
