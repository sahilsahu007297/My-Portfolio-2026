import { createBrowserRouter, Navigate, Outlet, useLocation } from "react-router";
import App from "./OrbitalPortfolio";
import { BeyondMark } from "./Beyond";
const loadGallery = async () => ({ Component: (await import("./components/GraphicsGallery")).default });
import ImageTrail from "./components/ImageTrail";
import NavigationScroll from "./components/NavigationScroll";
import DistortionPointer from "./components/DistortionPointer";
import ThemeSwitch from "./components/ThemeSwitch";


function PortfolioLayout() {
  const { pathname } = useLocation();
  const graphicGallery = /^\/(graphic-design|graphics)\/?$/i.test(pathname);

  return (
    <>
      <Outlet />
      {pathname !== "/" && <ThemeSwitch />}
      {pathname !== "/" && <BeyondMark />}
      <NavigationScroll />
      {graphicGallery ? <ImageTrail /> : <DistortionPointer />}
    </>
  );
}

export const router = createBrowserRouter([
  {
    Component: PortfolioLayout,
    children: [
      { index: true, Component: App },
      { path: "graphic-design", lazy: loadGallery },
      { path: "graphics", lazy: loadGallery },
      { path: "case-studies/:studyId", lazy: async () => ({ Component: (await import("./components/StudyReader")).default }) },
      { path: "projects", element: <Navigate to="/#featured" replace /> },
      { path: "projects/:projectId", element: <Navigate to="/#featured" replace /> },
      { path: "contact", element: <Navigate to="/#contact" replace /> },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);
