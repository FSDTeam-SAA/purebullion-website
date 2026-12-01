"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { newsService, type NewsQuery } from "@/services/news.service";

export const useNewsList = (params: NewsQuery) =>
  useQuery({
    queryKey: ["news", "list", params],
    queryFn: () => newsService.list(params),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });
