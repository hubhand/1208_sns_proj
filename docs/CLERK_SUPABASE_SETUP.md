# Clerk + Supabase 통합 설정 가이드

이 문서는 Clerk와 Supabase를 네이티브 통합 방식으로 설정하는 방법을 안내합니다.

## 개요

2025년 4월부터 Clerk는 Supabase와의 네이티브 통합을 권장합니다. 이 방식의 장점:

- ✅ JWT 템플릿 불필요
- ✅ 각 Supabase 요청마다 새 토큰을 가져올 필요 없음
- ✅ Supabase JWT secret key를 Clerk와 공유할 필요 없음

## 1단계: Clerk Dashboard에서 Supabase 통합 활성화

1. [Clerk Dashboard](https://dashboard.clerk.com)에 로그인합니다.
2. **Integrations** > **Supabase**로 이동합니다.
   - 또는 직접 링크: https://dashboard.clerk.com/setup/supabase
3. 설정 옵션을 선택하고 **Activate Supabase integration**을 클릭합니다.
4. 표시되는 **Clerk domain**을 복사합니다.
   - 예: `your-app.clerk.accounts.dev`

## 2단계: Supabase Dashboard에서 Clerk를 Third-Party Auth Provider로 추가

1. [Supabase Dashboard](https://supabase.com/dashboard)에 로그인합니다.
2. 프로젝트를 선택합니다.
3. **Authentication** > **Providers**로 이동합니다.
   - 또는 직접 링크: https://supabase.com/dashboard/project/_/auth/providers
4. **Add provider** 버튼을 클릭합니다.
5. **Clerk**를 선택합니다.
6. 1단계에서 복사한 **Clerk domain**을 붙여넣습니다.
7. **Save**를 클릭합니다.

## 3단계: 환경 변수 확인

`.env` 파일에 다음 환경 변수가 설정되어 있는지 확인하세요:

```bash
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**중요**: 
- `NEXT_PUBLIC_` 접두사는 클라이언트 사이드에서 사용되는 변수에 필수입니다.
- Supabase의 `anon` key는 공개되어도 안전하지만, `service_role` key는 절대 클라이언트에 노출되면 안 됩니다.

## 4단계: 코드에서 사용하기

### Client Component에서 사용

```tsx
'use client';

import { useClerkSupabaseClient } from '@/lib/supabase/clerk-client';

export default function MyComponent() {
  const supabase = useClerkSupabaseClient();

  async function fetchData() {
    const { data, error } = await supabase
      .from('tasks')
      .select('*');
    
    if (error) {
      console.error('Error:', error);
      return;
    }
    
    return data;
  }

  return <div>...</div>;
}
```

### Server Component에서 사용

```tsx
import { createClerkSupabaseClient } from '@/lib/supabase/server';

export default async function MyPage() {
  const supabase = createClerkSupabaseClient();
  
  const { data, error } = await supabase
    .from('tasks')
    .select('*');
  
  if (error) {
    throw error;
  }
  
  return (
    <div>
      {data?.map((task) => (
        <div key={task.id}>{task.name}</div>
      ))}
    </div>
  );
}
```

### Server Action에서 사용

```ts
'use server';

import { createClerkSupabaseClient } from '@/lib/supabase/server';

export async function addTask(name: string) {
  const supabase = createClerkSupabaseClient();
  
  const { data, error } = await supabase
    .from('tasks')
    .insert({ name });
  
  if (error) {
    throw new Error('Failed to add task');
  }
  
  return data;
}
```

## 5단계: RLS (Row Level Security) 정책 설정

Supabase에서 사용자별 데이터 접근을 제어하려면 RLS 정책을 설정해야 합니다.

### 예시: Tasks 테이블

```sql
-- 테이블 생성
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  user_id TEXT NOT NULL DEFAULT auth.jwt()->>'sub',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- RLS 활성화 (개발 중에는 비활성화 가능)
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- 사용자가 자신의 tasks만 조회 가능
CREATE POLICY "Users can view their own tasks"
ON tasks
FOR SELECT
TO authenticated
USING ((auth.jwt()->>'sub') = user_id);

-- 사용자가 자신의 tasks만 생성 가능
CREATE POLICY "Users can insert their own tasks"
ON tasks
FOR INSERT
TO authenticated
WITH CHECK ((auth.jwt()->>'sub') = user_id);
```

**참고**: 
- `auth.jwt()->>'sub'`는 Clerk 사용자 ID를 반환합니다.
- 개발 중에는 RLS를 비활성화할 수 있지만, 프로덕션에서는 반드시 활성화해야 합니다.

## 문제 해결

### "Unauthorized" 오류가 발생하는 경우

1. Clerk Dashboard에서 Supabase 통합이 활성화되어 있는지 확인
2. Supabase Dashboard에서 Clerk provider가 올바르게 설정되어 있는지 확인
3. Clerk domain이 정확히 입력되었는지 확인
4. 환경 변수가 올바르게 설정되어 있는지 확인

### 토큰이 전달되지 않는 경우

1. `useSession()` 또는 `auth()`가 올바르게 사용되고 있는지 확인
2. 사용자가 로그인되어 있는지 확인
3. 브라우저 콘솔에서 네트워크 요청을 확인하여 Authorization 헤더가 포함되어 있는지 확인

## 참고 자료

- [Clerk 공식 문서: Supabase 통합](https://clerk.com/docs/guides/development/integrations/databases/supabase)
- [Supabase 공식 문서: Third-Party Auth Providers](https://supabase.com/docs/guides/auth/third-party/overview)
- [Supabase 공식 문서: Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)

