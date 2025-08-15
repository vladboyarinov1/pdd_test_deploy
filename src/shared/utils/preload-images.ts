export const preloadImages = (sources: readonly string[]) =>
  Promise.all(
    sources.map(
      (src) =>
        new Promise<void>((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve();
          img.onerror = () => reject(src);
          img.src = src;
        })
    )
  );
