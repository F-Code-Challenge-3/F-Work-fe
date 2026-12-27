import { useEffect, useState } from "react";
import { getJobs } from "../services";

/** Lấy danh sách tin mỗi khi query đổi. data và error cùng null nghĩa là đang tải. */
export function useJobs(query) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({});
  const requestKey = `${attempt}:${query}`;

  useEffect(() => {
    let isCurrent = true;

    getJobs(query)
      .then((data) => isCurrent && setResult({ requestKey, data }))
      .catch((error) => isCurrent && setResult({ requestKey, error }));

    // Bỏ qua kết quả cũ khi người dùng đã đổi bộ lọc.
    return () => {
      isCurrent = false;
    };
  }, [query, requestKey]);

  const isFresh = result.requestKey === requestKey;
  return {
    data: (isFresh && result.data) || null,
    error: (isFresh && result.error) || null,
    retry: () => setAttempt(attempt + 1),
  };
}
