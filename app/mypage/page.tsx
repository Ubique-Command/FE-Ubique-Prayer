import type { Metadata } from "next";
import { MyPage } from "@/screens/mypage";

export const metadata: Metadata = { title: "마이페이지 | Ubique Prayer" };

export default function Page() {
  return <MyPage />;
}
