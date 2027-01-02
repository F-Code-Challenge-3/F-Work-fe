import { createBrowserRouter, Navigate } from "react-router";
import { LoginPage } from "../features/auth/pages/LoginPage";
import { RegisterPage } from "../features/auth/pages/RegisterPage";
import { CreateJobPage } from "../features/jobs/pages/CreateJobPage";
import { JobListPage } from "../features/jobs/pages/JobListPage";
import { PageMessage } from "../shared/components/PageMessage";
import { ROLES } from "../shared/constants/roles";
import { AppLayout } from "../shared/layouts/AppLayout";
import { ComingSoonPage } from "./ComingSoonPage";
import { RequireRole } from "./RequireRole";
import { StyleGuidePage } from "./StyleGuidePage";

// Làm xong màn hình nào thì thay <ComingSoonPage /> ở dòng đó bằng trang thật.
export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: "/", element: <Navigate to="/jobs" replace /> },
      { path: "/login", element: <LoginPage /> },
      { path: "/register", element: <RegisterPage /> },
      { path: "/jobs", element: <JobListPage /> },
      { path: "/jobs/:jobId", element: <ComingSoonPage uc="UC-09" title="Chi tiết tin" /> },

      {
        element: <RequireRole role={ROLES.CANDIDATE} />,
        children: [
          { path: "/applications", element: <ComingSoonPage uc="UC-12" title="Hồ sơ ứng tuyển" /> },
          { path: "/cvs", element: <ComingSoonPage uc="UC-10" title="CV của tôi" /> },
          { path: "/profile", element: <ComingSoonPage uc="UC-03" title="Hồ sơ cá nhân" /> },
          { path: "/verification", element: <ComingSoonPage uc="UC-04" title="Xác thực danh tính" /> },
          { path: "/company/register", element: <ComingSoonPage uc="UC-05" title="Trở thành nhà tuyển dụng" /> },
        ],
      },
      {
        element: <RequireRole role={ROLES.RECRUITER} />,
        children: [
          { path: "/recruiter/jobs", element: <ComingSoonPage uc="UC-08" title="Tin của doanh nghiệp" /> },
          { path: "/recruiter/jobs/new", element: <CreateJobPage /> },
          { path: "/recruiter/jobs/:jobId/applications", element: <ComingSoonPage uc="UC-14" title="Sàng lọc hồ sơ" /> },
          { path: "/recruiter/company", element: <ComingSoonPage uc="UC-05" title="Doanh nghiệp" /> },
        ],
      },
      {
        element: <RequireRole role={ROLES.ADMIN} />,
        children: [
          { path: "/admin/verifications", element: <ComingSoonPage uc="UC-26" title="Duyệt xác minh" /> },
          { path: "/admin/jobs", element: <ComingSoonPage uc="UC-27" title="Kiểm duyệt tin" /> },
        ],
      },

      // Bảng component mẫu, chỉ có khi chạy trên máy.
      ...(import.meta.env.DEV ? [{ path: "/mau", element: <StyleGuidePage /> }] : []),
      {
        path: "*",
        element: <PageMessage title="Không tìm thấy trang">Kiểm tra lại đường dẫn hoặc quay về danh sách việc làm.</PageMessage>,
      },
    ],
  },
]);
