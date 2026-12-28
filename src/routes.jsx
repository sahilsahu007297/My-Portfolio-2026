import { createBrowserRouter, Navigate, Outlet, useLocation } from "react-router";
import NavigationCurtain from "./NavigationCurtain";
import App, { Project, SectionPage } from "./Still";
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
      <NavigationCurtain/>

      {(graphicGallery || pathname.startsWith("/case-studies/")) && <ThemeSwitch />}
      {(graphicGallery || pathname.startsWith("/case-studies/")) && <BeyondMark />}
      <NavigationScroll />
      {graphicGallery ? <ImageTrail /> : pathname.startsWith("/case-studies/") && <DistortionPointer />}
    </>
  );
}

export const router = createBrowserRouter([
  {
    Component: PortfolioLayout,
    children: [
      { index: true, Component: App },
      { path: "sections/:section", Component: SectionPage },
      { path: "graphic-design", lazy: loadGallery },
      { path: "graphics", lazy: loadGallery },
      { path: "case-studies/:studyId", lazy: async () => ({ Component: (await import("./components/StudyReader")).default }) },
      { path: "projects", element: <Navigate to="/#featured" replace /> },
      { path: "projects/:projectId", Component: Project },
      { path: "contact", element: <Navigate to="/#contact" replace /> },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);
