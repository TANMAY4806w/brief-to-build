"""
Lightweight in-memory sliding-window rate limiter.
"""

import time
from typing import Dict, List


class SlidingWindowRateLimiter:
    def __init__(self, max_requests: int = 30, window_seconds: int = 60) -> None:
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self._hits: Dict[str, List[float]] = {}

    def is_limited(self, key: str) -> bool:
        now = time.monotonic()
        cutoff = now - self.window_seconds
        timestamps = [t for t in self._hits.get(key, []) if t > cutoff]
        if len(timestamps) >= self.max_requests:
            self._hits[key] = timestamps
            return True
        timestamps.append(now)
        self._hits[key] = timestamps
        return False
