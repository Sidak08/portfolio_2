import { Gallery } from "../sections";
export const metadata = {
  title: "Projects",
  alternates: { canonical: "/projects" },
};
export default function Page() {
  return (
    <div className="solo">
      <h1 className="hidden">Project directory</h1>
      <Gallery />
    </div>
  );
}
