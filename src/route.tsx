import {
  Outlet,
  RootRoute,
  Route,
  Router,
  RouterProvider,
} from "@tanstack/react-router";
import { ControlScreen } from "./pages/control-screen";
import { MainScreen } from "./pages/main-screen";
import { StudyScreen } from "./pages/study-screen";
import { StudyScreenTest } from "./pages/study-screen-test";

// Các component

// Route gốc
const rootRoute = new RootRoute({
  component: () => (
    <div>
      <Outlet />
    </div>
  ),
});

// Các route con
const indexRoute = new Route({
  getParentRoute: () => rootRoute,
  path: "/main",
  component: MainScreen,
});

const controlRoute = new Route({
  getParentRoute: () => rootRoute,
  path: "/",
  component: ControlScreen,
});

const studyRoute = new Route({
  getParentRoute: () => rootRoute,
  path: "/study",
  component: StudyScreen,
});

const studyTestRoute = new Route({
  getParentRoute: () => rootRoute,
  path: "/study-test",
  component: StudyScreenTest,
});

// Khai báo router
const routeTree = rootRoute.addChildren([
  indexRoute,
  controlRoute,
  studyRoute,
  studyTestRoute,
]);

const router = new Router({ routeTree });

// Xuất RouterProvider để dùng trong App
export const AppRouter = () => <RouterProvider router={router} />;
