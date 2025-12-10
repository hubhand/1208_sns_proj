import { SignedOut, SignInButton, SignedIn, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import React from "react";
import { Button } from "@/components/ui/button";

/**
 * Navbar - 애플리케이션의 네비게이션 바
 *
 * Clerk 인증 컴포넌트를 포함합니다.
 * - SignInButton: 모달 모드로 로그인 UI 표시
 * - UserButton: 로그인한 사용자의 프로필 메뉴
 * - 모든 Clerk 컴포넌트는 ClerkProvider에서 설정한 한국어 로컬라이제이션을 자동으로 상속받습니다.
 */
const Navbar = () => {
  return (
    <header className="flex justify-between items-center p-4 gap-4 h-16 max-w-7xl mx-auto">
      <Link href="/" className="text-2xl font-bold">
        SaaS Template
      </Link>
      <div className="flex gap-4 items-center">
        <SignedOut>
          <SignInButton mode="modal">
            <Button>로그인</Button>
          </SignInButton>
        </SignedOut>
        <SignedIn>
          <UserButton
            appearance={{
              // ClerkProvider의 전역 설정을 상속받지만,
              // 필요시 여기서 추가 커스터마이징 가능
              elements: {
                avatarBox: "w-10 h-10",
              },
            }}
          />
        </SignedIn>
      </div>
    </header>
  );
};

export default Navbar;
