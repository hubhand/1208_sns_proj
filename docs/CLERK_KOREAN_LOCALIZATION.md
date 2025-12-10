# Clerk 한국어 로컬라이제이션 가이드

이 문서는 Clerk 컴포넌트를 한국어로 설정하는 방법을 안내합니다.

## 개요

Clerk는 `@clerk/localizations` 패키지를 통해 다양한 언어를 지원합니다. 한국어(ko-KR)도 포함되어 있어 간단하게 적용할 수 있습니다.

**중요**: 로컬라이제이션은 Clerk 컴포넌트의 텍스트만 변경합니다. Clerk Account Portal은 여전히 영어로 표시됩니다.

## 설정 방법

### 1. 패키지 확인

`@clerk/localizations` 패키지가 설치되어 있는지 확인하세요:

```bash
pnpm list @clerk/localizations
```

설치되어 있지 않다면:

```bash
pnpm add @clerk/localizations
```

### 2. ClerkProvider에 한국어 로컬라이제이션 적용

`app/layout.tsx`에서 `ClerkProvider`에 한국어 로컬라이제이션을 설정합니다:

```tsx
import { ClerkProvider } from "@clerk/nextjs";
import { koKR } from "@clerk/localizations";

export default function RootLayout({ children }) {
  return (
    <ClerkProvider
      localization={koKR}
      appearance={{
        // Tailwind CSS 4 호환성을 위한 필수 설정
        cssLayerName: "clerk",
      }}
    >
      <html lang="ko">
        <body>{children}</body>
      </html>
    </ClerkProvider>
  );
}
```

### 3. HTML lang 속성 설정

`<html>` 태그의 `lang` 속성을 `"ko"`로 설정하는 것을 권장합니다:

```tsx
<html lang="ko">
```

## 적용 범위

ClerkProvider에서 `localization={koKR}`을 설정하면, 모든 하위 Clerk 컴포넌트에 자동으로 한국어가 적용됩니다:

- ✅ `SignIn` 컴포넌트
- ✅ `SignUp` 컴포넌트
- ✅ `SignInButton` (모달 내부)
- ✅ `SignUpButton` (모달 내부)
- ✅ `UserButton` (프로필 메뉴)
- ✅ 모든 에러 메시지
- ✅ 모든 폼 레이블 및 플레이스홀더

## 예시

### SignInButton 사용

```tsx
import { SignInButton } from "@clerk/nextjs";

export default function MyComponent() {
  return (
    <SignInButton mode="modal">
      <button>로그인</button>
    </SignInButton>
  );
}
```

모달이 열리면 모든 텍스트가 한국어로 표시됩니다.

### UserButton 사용

```tsx
import { UserButton } from "@clerk/nextjs";

export default function MyComponent() {
  return <UserButton />;
}
```

프로필 메뉴의 모든 항목이 한국어로 표시됩니다.

### 커스텀 SignIn/SignUp 페이지

```tsx
// app/sign-in/[[...sign-in]]/page.tsx
import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <SignIn
        routing="path"
        path="/sign-in"
        redirectUrl="/dashboard"
        signUpUrl="/sign-up"
      />
    </div>
  );
}
```

## 에러 메시지 커스터마이징

특정 에러 메시지를 커스터마이징하려면 `unstable__errors` 키를 사용할 수 있습니다:

```tsx
import { ClerkProvider } from "@clerk/nextjs";
import { koKR } from "@clerk/localizations";

const customLocalization = {
  ...koKR,
  unstable__errors: {
    ...koKR.unstable__errors,
    not_allowed_access:
      "접근이 허용되지 않은 이메일 도메인입니다. 접근을 원하시면 관리자에게 문의해주세요.",
  },
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider localization={customLocalization}>
      {children}
    </ClerkProvider>
  );
}
```

전체 에러 키 목록은 [영어 로컬라이제이션 파일](https://github.com/clerk/javascript/blob/main/packages/localizations/src/en-US.ts)의 `unstable__errors` 객체를 참고하세요.

## 지원되는 언어

Clerk는 다음 언어를 지원합니다:

- 한국어 (ko-KR) - `koKR`
- 영어 (en-US) - `enUS`
- 일본어 (ja-JP) - `jaJP`
- 중국어 간체 (zh-CN) - `zhCN`
- 중국어 번체 (zh-TW) - `zhTW`
- 프랑스어 (fr-FR) - `frFR`
- 독일어 (de-DE) - `deDE`
- 스페인어 (es-ES) - `esES`
- 기타 40개 이상의 언어

전체 목록은 [Clerk 공식 문서](https://clerk.com/docs/guides/customizing-clerk/localization)를 참고하세요.

## 문제 해결

### 한국어가 적용되지 않는 경우

1. **패키지 설치 확인**
   ```bash
   pnpm list @clerk/localizations
   ```

2. **import 확인**
   ```tsx
   import { koKR } from "@clerk/localizations";
   ```

3. **ClerkProvider 설정 확인**
   ```tsx
   <ClerkProvider localization={koKR}>
   ```

4. **브라우저 캐시 삭제**
   - 개발 서버 재시작
   - 브라우저 하드 리프레시 (Ctrl+Shift+R 또는 Cmd+Shift+R)

### 일부 텍스트가 여전히 영어로 표시되는 경우

- Clerk Account Portal은 항상 영어로 표시됩니다 (의도된 동작)
- 커스텀 에러 메시지는 `unstable__errors`로 커스터마이징 가능

## 참고 자료

- [Clerk 공식 문서: Localization](https://clerk.com/docs/guides/customizing-clerk/localization)
- [@clerk/localizations 패키지](https://www.npmjs.com/package/@clerk/localizations)
- [한국어 로컬라이제이션 소스 코드](https://github.com/clerk/javascript/blob/main/packages/localizations/src/ko-KR.ts)

## 현재 프로젝트 설정

이 프로젝트는 이미 한국어 로컬라이제이션이 설정되어 있습니다:

- ✅ `app/layout.tsx`에서 `localization={koKR}` 설정
- ✅ `<html lang="ko">` 설정
- ✅ Tailwind CSS 4 호환성을 위한 `appearance.cssLayerName` 설정

추가 설정 없이 모든 Clerk 컴포넌트가 한국어로 표시됩니다.

