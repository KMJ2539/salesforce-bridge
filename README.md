# Salesforce Bridge

> Salesforce 변경을 자동으로 Git에 기록합니다. 워크플로우 변경 없음. 권한 잠금 없음.
> *We add visibility, not friction.*

한국 Salesforce 팀이 같은 Dev Org에서 일하면서도 모든 변경 이력을 Git에 안전하게 보관할 수 있게 해주는 OSS 도구입니다. SFDX 학습 불필요, IDE 무관, 외부 SI 컨설턴트도 워크플로우 변경 없이 그대로 사용.

## 빠른 시작 (예정)

```bash
npx salesforce-bridge init
# .env 작성
npx salesforce-bridge start
```

30초 안에 첫 변경이 Git commit으로 잡힙니다.

## 동작 방식

```
SF Dev Org (source tracking enabled)
  ↓ SourceMember Tooling API 30s 폴링
  ↓ 변경 메타데이터 retrieve (sf CLI)
  ↓
Local Git repo (자동 commit, author = SF user)
  ↓
Slack 알림 (한국어/영어)
```

## 지원 메타데이터 (MVP)

ApexClass, ApexTrigger, CustomObject, CustomField, Flow, LightningComponentBundle, AuraDefinitionBundle, ValidationRule

## 전제

- Salesforce Developer / Developer Pro Sandbox + Source Tracking 활성화
- Node 20 이상

## 라이센스

MIT
