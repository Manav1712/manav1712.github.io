import Image from "next/image";
import Link from "next/link";
import { SearchTriggerButton } from "@/components/shell/SearchTriggerButton";
import { dockApps } from "@/content/apps";
import { DesktopStatusBar } from "./DesktopStatusBar";
import { HomePageControls, HomePager } from "./HomePager";
import { HomePageOne, HomePageTwo } from "./HomePages";

export function HomeScreen() {
  return (
    <div className="home-stage">
      <div className="home-wallpaper" aria-hidden="true" />
      <div className="home-wallpaper-scrim" aria-hidden="true" />

      <DesktopStatusBar />
      <h1 className="home-sr-only">Manav Jairam</h1>

      <main className="home-canvas" data-home-canvas>
        <HomePager pageOne={<HomePageOne />} pageTwo={<HomePageTwo />} />
      </main>

      <footer className="home-bottom-chrome">
        <HomePageControls />
        <div className="home-pill-row">
          <SearchTriggerButton variant="home-pill" />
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
                    draggable={false}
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
                  draggable={false}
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
                draggable={false}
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
