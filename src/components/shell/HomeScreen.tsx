import Image from "next/image";
import Link from "next/link";
import { SearchTriggerButton } from "@/components/shell/SearchTriggerButton";
import { dockApps } from "@/content/apps";
import { DesktopStatusBar } from "./DesktopStatusBar";
import { HomePageControls, HomePager } from "./HomePager";
import { DeskPage, PlayPage } from "./HomePages";

export function HomeScreen() {
  return (
    <div className="home-stage">
      <div className="home-wallpaper" aria-hidden="true" />
      <div className="home-wallpaper-scrim" aria-hidden="true" />

      <DesktopStatusBar />

      <main className="home-canvas" data-home-canvas>
        <HomePager desk={<DeskPage />} play={<PlayPage />} />
      </main>

      <footer className="home-bottom-chrome">
        <HomePageControls />
        <div className="home-pill-row">
          <SearchTriggerButton variant="home-pill" />
          <Link className="home-directory-link" href="/overview/">
            Directory
          </Link>
        </div>

        <nav className="home-dock" aria-label="Core apps">
          {dockApps.map((app) => {
            const icon = (
              <>
                <span className="dock-tooltip" aria-hidden="true">
                  {app.label}
                </span>
                <span className="app-icon-frame app-icon-frame--dock">
                  <Image
                    src={app.iconSrc}
                    alt=""
                    width={256}
                    height={256}
                    className="app-icon-img"
                    priority
                  />
                </span>
              </>
            );

            if (app.external) {
              return (
                <a
                  key={app.id}
                  className="dock-item"
                  href={app.route}
                  aria-label={app.label}
                  rel="noopener noreferrer"
                  data-launch-id={`dock-${app.id}`}
                >
                  {icon}
                </a>
              );
            }

            return (
              <Link
                key={app.id}
                className="dock-item"
                href={app.route}
                aria-label={app.label}
                data-launch-id={`dock-${app.id}`}
              >
                {icon}
              </Link>
            );
          })}
        </nav>
      </footer>
    </div>
  );
}
