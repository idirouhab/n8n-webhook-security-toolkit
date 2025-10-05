# Shared Components

This folder contains components that are shared between both solutions.

## Deactivation Workflow (`deactivate-workflow.json`)

This workflow is used by both Solution 1 and Solution 2 to validate and deactivate workflows with unauthenticated webhooks.

### Purpose
A secure n8n workflow that validates and deactivates workflows with unauthenticated webhooks.

### How It Works

```mermaid
graph LR
    A[POST /deactivate] --> B[Get Workflow by ID]
    B --> C[Split Nodes Array]
    C --> D{Is Webhook Node?}
    D -->|Yes| E{Has Authentication?}
    E -->|No Auth| F[Deactivate Workflow]

```

1. **Receives Request**: POST request with `workflowId` in the body
2. **Fetches Workflow**: Uses n8n API to get full workflow details
3. **Validates**: Checks if workflow actually has unauthenticated webhooks
4. **Deactivates**: Only deactivates if validation passes

### Security Feature

This workflow prevents malicious or accidental deactivation of secure workflows by validating that the workflow truly has unauthenticated webhooks before taking action.

### API Endpoint

**URL**: `POST https://your-n8n.com/webhook/deactivate`

**Request Body**:
```json
{
  "workflowId": "workflow-id-here",
  "workflowName": "Optional workflow name"
}
```

**Response**:
- Success: Workflow is deactivated (if validation passes)
- Failure: No action taken (workflow doesn't have unauthenticated webhooks)

### Setup

1. Import `deactivate-workflow.json` into your n8n instance
2. Configure n8n API credentials with permissions:
   - `workflow:read`
   - `workflow:update`
3. Activate the workflow
4. Note the webhook URL

### Usage Across Solutions

#### Solution 1: Workflow Dashboard
- The dashboard's "Deactivate" buttons call this endpoint
- Configure the endpoint URL in the CONFIG node
- Users click buttons to manually deactivate workflows

#### Solution 2: Backend Hooks
- The hook script sends activation events to this endpoint
- Configure `ALERT_WEBHOOK_URL` to point to this workflow
- Workflows are automatically deactivated upon activation if they have unauthenticated webhooks

### Customization

You can modify the workflow to:
- Send additional notifications (Slack, email, etc.)
- Log deactivation events to a database
- Add approval workflows before deactivation
- Check additional security conditions
- Tag workflows instead of deactivating them

### Required Permissions

The n8n API credentials must have:
- `workflow:read` - To fetch and inspect workflow details
- `workflow:update` - To deactivate workflows
