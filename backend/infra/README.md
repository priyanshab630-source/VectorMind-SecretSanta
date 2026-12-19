# Infrastructure (AWS SAM)

Creates Cognito, DynamoDB, the Lambda that runs FastAPI through Mangum, and an
HTTP API Gateway with a Cognito JWT authorizer.

```
infra/
├── template.yaml     # all resources + routes + IAM
├── samconfig.toml    # stack name, region, capabilities
└── README.md
```

## First deploy

```bash
cd backend
sam build                 # installs requirements.txt into .aws-sam/
sam deploy --guided       # stack name: secret-santa, region: ap-south-1
```

Answer the prompts:

| Prompt | Answer |
|---|---|
| Stack name | `secret-santa` |
| AWS region | `ap-south-1` |
| Parameter AllowedOrigin | your Amplify URL, or `*` while testing |
| Parameter SarvamApiKey | your Sarvam key (blank disables voice notes) |
| Allow SAM CLI IAM role creation | `Y` |
| Create/update `CognitoAuthorizer` | `Y` |

Afterwards `sam deploy` alone redeploys.

## What you get

| Output | Use |
|---|---|
| `ApiUrl` | `VITE_API_BASE_URL` in Amplify |
| `UserPoolId`, `UserPoolClientId` | only needed if you call Cognito from the browser directly |
| `TableName` | already wired into the Lambda's environment |

The API is deployed on the `$default` stage, so paths are `/groups`,
`/auth/login`, ... with no stage prefix — the Lambda runs with `API_PREFIX=""`.

## Routes and auth

`/auth/register`, `/auth/login` and `/health` are public. Everything else
requires `Authorization: Bearer <Cognito IdToken>`; API Gateway rejects missing
or invalid tokens before Lambda runs, and the app verifies the JWT again.

## Notes

- One DynamoDB table, on-demand billing, PITR and SSE on. Keys are documented in
  `app/database/dynamodb.py`.
- The Lambda role can only touch this table plus the four Cognito actions it needs.
- Voice notes call Sarvam over HTTPS at request time; keep the Lambda timeout at
  the 29 s API Gateway limit.
