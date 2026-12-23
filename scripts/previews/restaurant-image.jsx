// The pinned site uses next/image only for the restaurant's own logo.
export default function Logo({ alt, width, height }) {
  return (
    <img
      src="./heart-of-india-logo.png"
      alt={alt}
      width={width}
      height={height}
    />
  );
}
