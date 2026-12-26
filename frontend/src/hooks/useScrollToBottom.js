import { useEffect, useRef } from "react";

function useScrollToBottom(threadKey, lastItemId) {
  const scrollRef = useRef(null);

  useEffect(() => {
    if (threadKey == null || threadKey === "") return;
    const el = scrollRef.current;

    if (!el) return;
    const scrollToBottom = () => {
      el.scrollToTop = el.scrollHeight;
    };
    scrollToBottom();
    requestAnimationFrame(scrollToBottom);
  }, [threadKey, lastItemId]);
}

export default useScrollToBottom;
