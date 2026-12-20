import "@fontsource/jersey-10/latin-400.css";
import "@fontsource-variable/geist/index.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "./globals.css";
import "./projects.css";
import Header from "./header";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Header>
          <main id="main">{children}</main>
        </Header>
        <Footer />
      </body>
    </html>
  );
}
export const metadata = {
  metadataBase: new URL("https://sidak.dev"),
  title: {
    default: "Sidak Singh · Full-Stack Software Engineer",
    template: "%s · Sidak Singh",
  },
  description:
    "University of Toronto Computer Science student building web applications, evaluating AI systems and teaching robotics in the Greater Toronto Area.",
  openGraph: {
    images: [
      {
        url: "/art/share.png",
        alt: "Cyberpunk Street by Luis Zuno (CC BY 3.0)",
      },
    ],
  },
};
function Footer() {
  return (
    <footer>
      Street artwork adapted from{" "}
      <a href="https://opengameart.org/content/cyberpunk-street-environment">
        Cyberpunk Street by Luis Zuno (@ansimuz)
      </a>{" "}
      · <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a> ·{" "}
      <a href="/credits.txt">Asset credits</a>
    </footer>
  );
}
